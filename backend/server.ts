import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import cookieParser from 'cookie-parser';
import { SEED_PROPERTIES } from '../frontend/src/data/properties.ts';
import { INDIA_LOCATIONS, getAllCities } from '../frontend/src/data/locations.ts';
import type {
  Property,
  PropertyEnquiry,
  VisitSchedule,
  WorkRequest,
  ListingStatus,
  WorkServiceType
} from '../frontend/src/types.ts';
import {
  AUTHORIZED_DEVELOPERS,
  initializeDeveloperCredentials,
  handleDeveloperLogin,
  handleDeveloperSessionCheck,
  handleDeveloperLogout,
  requireDeveloperAuth,
  getDeveloperSession,
  verifyAndCreateDeveloperSession,
  getDevCookieOptions,
  hashPasswordAsync,
  maskEmail,
  getSecurityAuditData,
  clearFailedLoginAlerts
} from './devAuth.ts';
import {
  createRateLimiter,
  securityHeadersAndCorsMiddleware,
  blockSensitivePathsMiddleware,
  websiteAccessBlockMiddleware,
  getWebsiteBlockStatus,
  recordLoginAttemptAndCheckBlock,
  ALLOWED_LISTING_STATUSES,
  ALLOWED_PROPERTY_TYPES,
  ALLOWED_FURNISHING_TYPES,
  ALLOWED_AVAILABILITY_STATUSES,
  ALLOWED_FACING_TYPES,
  ALLOWED_PARKING_TYPES,
  ALLOWED_PREFERRED_TENANTS,
  ALLOWED_VISIT_STATUSES,
  ALLOWED_WORK_STATUSES,
  ALLOWED_WORK_SERVICE_TYPES,
  cleanText,
  cleanMultilineText,
  cleanOptionalNumber,
  isValidEmailFormat,
  isValidPhoneFormat,
  isSafeHttpUrl,
  sanitizeStringArray,
  getTransportPublicKeyPem,
  decryptCredentialEnvelope
} from './security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const FRONTEND_DIR = path.resolve(ROOT_DIR, 'frontend');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize developer credentials from protected environment variables
initializeDeveloperCredentials();

// Proxy, fingerprinting, cookie parsing, path & global access block enforcement
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cookieParser());
app.use(blockSensitivePathsMiddleware);
app.use(securityHeadersAndCorsMiddleware);
app.use(websiteAccessBlockMiddleware);
app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: false, limit: '256kb' }));

// Rate limiters (high-capacity read bucket for 500+ concurrent NAT/multi-tab users; stricter write protection)
const apiReadLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 3000,
  message: 'Too many read requests. Please slow down and try again shortly.'
});

const apiWriteLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 240,
  message: 'Too many write requests. Please slow down and try again shortly.'
});

const publicSubmissionLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 60,
  message: 'Submission rate limit reached. Please wait a few minutes before submitting again.'
});

const mapsGroundingLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000,
  maxRequests: 60,
  message: 'Neighborhood insight limit reached. Please wait a moment before requesting again.'
});

app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return apiReadLimiter(req, res, next);
  }
  return apiWriteLimiter(req, res, next);
});

// Explicit SEO crawler endpoints (served in both dev and production)
app.get('/robots.txt', (_req: Request, res: Response) => {
  const robotsPath = path.resolve(FRONTEND_DIR, 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.sendFile(robotsPath);
  }
  return res.status(404).end();
});

app.get('/sitemap.xml', (_req: Request, res: Response) => {
  const sitemapPath = path.resolve(FRONTEND_DIR, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.sendFile(sitemapPath);
  }
  return res.status(404).end();
});

// Direct static serving of public assets
app.use('/assets', express.static(path.resolve(FRONTEND_DIR, 'public/assets'), {
  maxAge: '7d',
  immutable: true,
  dotfiles: 'deny'
}));
app.use(express.static(path.resolve(FRONTEND_DIR, 'public'), {
  maxAge: '1d',
  dotfiles: 'deny'
}));

// Excluded cities
const EXCLUDED_CITIES = ['jaipur', 'lucknow', 'hyderabad', 'pune', 'chennai', 'mumbai', 'indore', 'dehradun', 'dehradhun'];
const MAX_STORE_RECORDS = 1500;

// In-Memory Data Stores
let propertiesStore: Property[] = SEED_PROPERTIES.filter(
  (p) => !EXCLUDED_CITIES.includes((p.city || '').toLowerCase().trim())
);

let enquiriesStore: PropertyEnquiry[] = [
  {
    id: 'enq-1',
    propertyId: 'prop-1',
    propertyTitle: 'Modern 2 BHK Sunlit High-Rise Apartment',
    propertyLocation: 'Sector 62, Noida',
    userName: 'Arjun Kapoor',
    userEmail: 'arjun.kapoor@techcorp.in',
    userPhone: '+91 98110 99421',
    moveInDate: '2026-10-01',
    tenantsCount: 2,
    message: 'Hi Vikramaditya, my colleague and I are looking to move in this coming month. We would like an assisted tour.',
    status: 'new',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'enq-2',
    propertyId: 'prop-2',
    propertyTitle: 'The Haven — Premium Boutique PG with Meals',
    propertyLocation: 'Koramangala, Bangalore',
    userName: 'Tanvi Deshmukh',
    userEmail: 'tanvi.d@startup.io',
    userPhone: '+91 99201 88390',
    moveInDate: '2026-09-30',
    tenantsCount: 1,
    message: 'Looking for a private single occupancy room with meal plan. Is there dedicated high speed Wi-Fi for remote work?',
    status: 'contacted',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

let visitsStore: VisitSchedule[] = [
  {
    id: 'vis-1',
    propertyId: 'prop-2',
    propertyTitle: 'The Haven — Premium Boutique PG with Meals',
    propertyCity: 'Bangalore',
    propertyImage: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=400&q=80',
    userName: 'Rhea Sen',
    userEmail: 'rhea.sen@gmail.com',
    userPhone: '+91 97110 55420',
    preferredDate: '2026-09-29',
    preferredTimeSlot: '04:00 PM - 05:00 PM',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    id: 'vis-2',
    propertyId: 'prop-1',
    propertyTitle: 'Modern 2 BHK Sunlit High-Rise Apartment',
    propertyCity: 'Noida',
    propertyImage: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80',
    userName: 'Kartik Singhal',
    userEmail: 'kartik.s@gmail.com',
    userPhone: '+91 98101 22910',
    preferredDate: '2026-10-02',
    preferredTimeSlot: '11:00 AM - 12:00 PM',
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  }
];

let workRequestsStore: WorkRequest[] = [
  {
    id: 'wr-101',
    serviceType: 'physical_verification',
    serviceName: 'On-Ground 360° Property Verification & Audit',
    name: 'Harish Chandra Mathur',
    email: 'hc.mathur@gmail.com',
    phone: '+91 98188 33211',
    city: 'Noida',
    locality: 'Sector 50',
    userType: 'landlord',
    propertyAddressOrId: 'Tower B, Cloud 9 Towers, Sector 50, Noida',
    details: 'Need urgent verification for 3 BHK flat before listing on Luckprops.',
    status: 'completed',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  },
  {
    id: 'wr-102',
    serviceType: 'rental_agreement',
    serviceName: 'Legally Binding Digital Rental Agreement & E-Sign',
    name: 'Ananya Roy',
    email: 'ananya.roy@outlook.com',
    phone: '+91 99302 77412',
    city: 'Bangalore',
    locality: 'Indiranagar',
    userType: 'tenant',
    details: 'Moving in next Monday. Requesting stamp duty drafting and remote Aadhaar e-Sign for both parties.',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString()
  },
  {
    id: 'wr-103',
    serviceType: 'owner_property_management',
    serviceName: 'End-to-End Owner Property Management',
    name: 'Rajeshwer Dayal (NRI)',
    email: 'rajeshwer.dayal@singtel.sg',
    phone: '+65 9123 4567',
    city: 'Gurgaon',
    locality: 'Golf Course Road',
    userType: 'landlord',
    details: 'Residing in Singapore. Looking for automated monthly rent collection, tenant vetting, and quarterly inspection visits for 2 apartments in Gurgaon.',
    status: 'assigned',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

function trimStore<T>(arr: T[]) {
  if (arr.length > MAX_STORE_RECORDS) {
    arr.length = MAX_STORE_RECORDS;
  }
}

function trimPropertiesStore() {
  if (propertiesStore.length <= MAX_STORE_RECORDS) return;
  for (let i = propertiesStore.length - 1; i >= 0 && propertiesStore.length > MAX_STORE_RECORDS; i--) {
    const item = propertiesStore[i];
    if (item.status === 'pending' || item.status === 'rejected') {
      propertiesStore.splice(i, 1);
    }
  }
  if (propertiesStore.length > MAX_STORE_RECORDS) {
    propertiesStore.length = MAX_STORE_RECORDS;
  }
}

/**
 * Strip private owner phone/email from public property payloads unless authenticated as developer.
 */
function sanitizePropertyForCaller(prop: Property, isDev: boolean): Property {
  if (isDev) return prop;
  return {
    ...prop,
    owner: {
      ...prop.owner,
      phone: 'Protected (Contact Luckprops)',
      email: ''
    }
  };
}

// ==================== PUBLIC READ & SUBMISSION ENDPOINTS ====================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'Luckprops API',
    tagline: 'Apne Ghar Jesa Kuch Nahi',
    timestamp: new Date().toISOString(),
    version: '2.1.0'
  });
});

app.get('/api/stats', (_req: Request, res: Response) => {
  const approvedList = propertiesStore.filter((p) => p.status === 'approved' || p.status === 'published');
  const verifiedCount = approvedList.filter((p) => p.verified).length;
  const citiesCount = new Set(approvedList.map((p) => p.city)).size;

  res.json({
    totalProperties: approvedList.length,
    activeListings: approvedList.length,
    verifiedListings: verifiedCount,
    citiesServed: citiesCount,
    totalVisitsScheduled: visitsStore.length,
    totalEnquiries: enquiriesStore.length,
    totalWorkRequests: workRequestsStore.length,
    brokerageSavedRupees: 48500000,
    customerSatisfactionPercent: 98.6
  });
});

app.get('/api/locations', (_req: Request, res: Response) => {
  res.json({
    states: INDIA_LOCATIONS,
    cities: getAllCities()
  });
});

// Public Properties List (only approved/published unless authenticated developer)
app.get('/api/properties', (req: Request, res: Response) => {
  const isDev = Boolean(getDeveloperSession(req));
  let results = [...propertiesStore];

  const {
    city,
    locality,
    propertyType,
    minRent,
    maxRent,
    bhk,
    furnishing,
    verifiedOnly,
    amenities,
    searchQuery,
    sortBy,
    status
  } = req.query;

  if (isDev && status && status !== 'all') {
    const cleanStatus = cleanText(status, 20);
    results = results.filter((p) => p.status === cleanStatus);
  } else if (!isDev) {
    results = results.filter((p) => p.status === 'approved' || p.status === 'published');
  }

  if (city && city !== 'all') {
    const c = cleanText(city, 60).toLowerCase();
    if (c) {
      results = results.filter((p) => p.city.toLowerCase().includes(c) || c.includes(p.city.toLowerCase()));
    }
  }

  if (locality && locality !== 'all') {
    const loc = cleanText(locality, 80).toLowerCase();
    if (loc) {
      results = results.filter((p) => p.locality.toLowerCase().includes(loc));
    }
  }

  if (propertyType && propertyType !== 'All') {
    const typeVal = cleanText(propertyType, 30);
    results = results.filter((p) => p.propertyType === typeVal);
  }

  const min = cleanOptionalNumber(minRent, 0, 10000000);
  if (min !== undefined) {
    results = results.filter((p) => p.monthlyRent >= min);
  }

  const max = cleanOptionalNumber(maxRent, 0, 10000000);
  if (max !== undefined) {
    results = results.filter((p) => p.monthlyRent <= max);
  }

  if (bhk) {
    const bhkArray = (Array.isArray(bhk) ? bhk : [bhk]).slice(0, 10).map((b) => cleanText(b, 20)).filter(Boolean);
    if (bhkArray.length > 0) {
      results = results.filter((p) =>
        bhkArray.some((b) => {
          if (b === '4+ BHK') return p.bhk.includes('4') || p.bedrooms >= 4;
          return p.bhk.toLowerCase().includes(b.toLowerCase());
        })
      );
    }
  }

  if (furnishing) {
    const furnArray = (Array.isArray(furnishing) ? furnishing : [furnishing])
      .slice(0, 5)
      .map((f) => cleanText(f, 30))
      .filter(Boolean);
    if (furnArray.length > 0) {
      results = results.filter((p) => furnArray.includes(p.furnishing));
    }
  }

  if (verifiedOnly === 'true' || String(verifiedOnly) === 'true') {
    results = results.filter((p) => p.verified);
  }

  if (amenities) {
    const amArray = (Array.isArray(amenities) ? amenities : [amenities])
      .slice(0, 20)
      .map((a) => cleanText(a, 40))
      .filter(Boolean);
    if (amArray.length > 0) {
      results = results.filter((p) => amArray.every((a) => p.amenities.includes(a)));
    }
  }

  const q = cleanText(searchQuery, 120).toLowerCase();
  if (q) {
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.bhk.toLowerCase().includes(q) ||
        p.propertyType.toLowerCase().includes(q)
    );
  }

  const sortMode = cleanText(sortBy, 30);
  results.sort((a, b) => {
    switch (sortMode) {
      case 'price_asc':
        return a.monthlyRent - b.monthlyRent;
      case 'price_desc':
        return b.monthlyRent - a.monthlyRent;
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'area_desc':
        return b.areaSqFt - a.areaSqFt;
      case 'recommended':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.verified !== b.verified) return a.verified ? -1 : 1;
        return b.viewsCount - a.viewsCount;
    }
  });

  res.json({
    total: results.length,
    properties: results.map((p) => sanitizePropertyForCaller(p, isDev))
  });
});

// Single Property by ID or Slug
app.get('/api/properties/:idOrSlug', (req: Request, res: Response) => {
  const isDev = Boolean(getDeveloperSession(req));
  const idOrSlug = cleanText(req.params.idOrSlug, 120);
  const property = propertiesStore.find((p) => p.id === idOrSlug || p.slug === idOrSlug);

  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  if (!isDev && property.status !== 'approved' && property.status !== 'published') {
    return res.status(404).json({ error: 'Property not found' });
  }

  property.viewsCount = (property.viewsCount || 0) + 1;
  res.json(sanitizePropertyForCaller(property, isDev));
});

// Create New Property Listing (Wizard Submission - Strictly Whitelisted Fields)
app.post('/api/properties', publicSubmissionLimiter, (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const title = cleanText(body.title, 140);
    const city = cleanText(body.city, 60);
    const locality = cleanText(body.locality, 80) || 'City Center';
    const monthlyRent = cleanOptionalNumber(body.monthlyRent, 500, 2000000);

    if (!title || title.length < 3 || !city || monthlyRent === undefined) {
      return res.status(400).json({ error: 'Valid title, city, and monthly rent are required.' });
    }

    if (EXCLUDED_CITIES.includes(city.toLowerCase())) {
      return res.status(400).json({ error: 'Service is not currently accepting listings in the selected city.' });
    }

    const propertyTypeRaw = cleanText(body.propertyType, 30) as Property['propertyType'];
    const propertyType = (ALLOWED_PROPERTY_TYPES as readonly string[]).includes(propertyTypeRaw)
      ? propertyTypeRaw
      : 'Flat';

    const furnishingRaw = cleanText(body.furnishing, 30) as Property['furnishing'];
    const furnishing = (ALLOWED_FURNISHING_TYPES as readonly string[]).includes(furnishingRaw)
      ? furnishingRaw
      : 'Semi-Furnished';

    const availabilityRaw = cleanText(body.availabilityStatus, 30) as Property['availabilityStatus'];
    const availabilityStatus = (ALLOWED_AVAILABILITY_STATUSES as readonly string[]).includes(availabilityRaw)
      ? availabilityRaw
      : 'Immediate';

    const sanitizedImages = Array.isArray(body.images)
      ? body.images
          .slice(0, 20)
          .filter((img: unknown) => img && typeof img === 'object' && isSafeHttpUrl(String((img as { url?: unknown }).url || '')))
          .map((img: { id?: unknown; url: string; caption?: unknown; isCover?: unknown }, idx: number) => ({
            id: cleanText(img.id, 40) || `img-${Date.now()}-${idx}`,
            url: String(img.url).trim().slice(0, 500),
            caption: cleanText(img.caption, 80) || 'Property View',
            isCover: Boolean(img.isCover ?? idx === 0)
          }))
      : [];

    const images =
      sanitizedImages.length > 0
        ? sanitizedImages
        : [
            {
              id: `img-${Date.now()}-1`,
              url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
              caption: 'Property View',
              isCover: true
            }
          ];

    const ownerInput = body.owner && typeof body.owner === 'object' ? body.owner : {};
    const ownerName = cleanText(ownerInput.name, 80) || 'Property Owner';
    const ownerPhone = cleanText(ownerInput.phone, 24);
    const ownerEmail = cleanText(ownerInput.email, 254);

    if (ownerPhone && !isValidPhoneFormat(ownerPhone)) {
      return res.status(400).json({ error: 'Please provide a valid owner phone number.' });
    }
    if (ownerEmail && !isValidEmailFormat(ownerEmail)) {
      return res.status(400).json({ error: 'Please provide a valid owner email address.' });
    }

    const id = `prop-${Date.now()}`;
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${locality
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.substring(0, 70);

    const lat = cleanOptionalNumber(body.coordinates?.lat, -90, 90) ?? 28.6139;
    const lng = cleanOptionalNumber(body.coordinates?.lng, -180, 180) ?? 77.2090;

    const facingRaw = cleanText(body.facing, 24);
    const facing = (ALLOWED_FACING_TYPES as readonly string[]).includes(facingRaw)
      ? (facingRaw as Property['facing'])
      : 'East';

    const parkingRaw = cleanText(body.parking, 24);
    const parking = (ALLOWED_PARKING_TYPES as readonly string[]).includes(parkingRaw)
      ? (parkingRaw as Property['parking'])
      : 'Open';

    const preferredTenantsRaw = cleanText(body.preferredTenants, 40);
    const preferredTenants = (ALLOWED_PREFERRED_TENANTS as readonly string[]).includes(preferredTenantsRaw)
      ? (preferredTenantsRaw as Property['preferredTenants'])
      : 'All';

    const newProperty: Property = {
      id,
      slug,
      title,
      description: cleanMultilineText(body.description, 2500) || `Verified ${propertyType} rental in ${locality}, ${city}.`,
      propertyType,
      bhk: cleanText(body.bhk, 24) || '2 BHK',
      bedrooms: cleanOptionalNumber(body.bedrooms, 0, 20) ?? 2,
      bathrooms: cleanOptionalNumber(body.bathrooms, 0, 20) ?? 2,
      furnishing,
      areaSqFt: cleanOptionalNumber(body.areaSqFt, 50, 50000) ?? 900,
      floor: cleanOptionalNumber(body.floor, 0, 120) ?? 2,
      totalFloors: cleanOptionalNumber(body.totalFloors, 1, 120) ?? 5,
      facing,
      monthlyRent,
      securityDeposit: cleanOptionalNumber(body.securityDeposit, 0, 10000000) ?? monthlyRent * 2,
      maintenanceCharges: cleanOptionalNumber(body.maintenanceCharges, 0, 100000),
      brokerage: 0,
      availabilityStatus,
      availableFrom: cleanText(body.availableFrom, 30) || new Date().toISOString().split('T')[0],
      preferredTenants,
      parking,
      propertyAgeYears: cleanOptionalNumber(body.propertyAgeYears, 0, 100),
      country: 'India',
      address: cleanText(body.address, 200) || `${locality}, ${city}`,
      locality,
      city,
      state: cleanText(body.state, 60) || 'India',
      pincode: cleanText(body.pincode, 12) || '110001',
      coordinates: { lat, lng },
      images,
      amenities: sanitizeStringArray(body.amenities, 30, 40),
      nearbyPlaces: Array.isArray(body.nearbyPlaces)
        ? body.nearbyPlaces.slice(0, 15).map((np: Record<string, unknown>) => ({
            name: cleanText(np?.name, 80) || 'Nearby Landmark',
            category: (['Metro', 'Bus', 'Office', 'College', 'Hospital', 'Market', 'Restaurant'].includes(
              String(np?.category || '')
            )
              ? String(np?.category)
              : 'Market') as Property['nearbyPlaces'][number]['category'],
            distance: cleanText(np?.distance, 24) || '1 km',
            travelTime: cleanText(np?.travelTime, 24) || '5 mins'
          }))
        : [],
      owner: {
        id: `owner-${Date.now()}`,
        name: ownerName,
        phone: ownerPhone || '+91 99101 3875',
        email: ownerEmail || '',
        role: 'Owner',
        verified: false,
        memberSince: new Date().getFullYear().toString(),
        responseTime: 'Within 15 mins'
      },
      verified: false,
      featured: false,
      status: 'pending',
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      foodIncluded: typeof body.foodIncluded === 'boolean' ? body.foodIncluded : undefined,
      gateClosingTime: cleanText(body.gateClosingTime, 30) || undefined
    };

    propertiesStore.unshift(newProperty);
    trimPropertiesStore();
    res.status(201).json(sanitizePropertyForCaller(newProperty, false));
  } catch {
    res.status(500).json({ error: 'Unable to submit listing right now.' });
  }
});

// ==================== ADMIN / DEVELOPER MODERATION ENDPOINTS (PROTECTED) ====================

app.patch('/api/properties/:id/status', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const status = cleanText(req.body?.status, 20) as ListingStatus;

  if (!(ALLOWED_LISTING_STATUSES as readonly string[]).includes(status)) {
    return res.status(400).json({ error: 'Invalid listing status.' });
  }

  const property = propertiesStore.find((p) => p.id === id);
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  property.status = status;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, property });
});

app.patch('/api/properties/:id/toggle-verified', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const property = propertiesStore.find((p) => p.id === id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  property.verified = !property.verified;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, verified: property.verified });
});

app.patch('/api/properties/:id/toggle-featured', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const property = propertiesStore.find((p) => p.id === id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  property.featured = !property.featured;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, featured: property.featured });
});

app.delete('/api/properties/:id', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const index = propertiesStore.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Property not found' });

  propertiesStore.splice(index, 1);
  res.json({ success: true, message: 'Property deleted' });
});

// ==================== ENQUIRIES API ====================

// Protected: contains tenant PII
app.get('/api/enquiries', requireDeveloperAuth, (_req: Request, res: Response) => {
  res.json(enquiriesStore);
});

app.post('/api/enquiries', publicSubmissionLimiter, (req: Request, res: Response) => {
  const body = req.body || {};
  const propertyId = cleanText(body.propertyId, 80);
  const userName = cleanText(body.userName, 80);
  const userPhone = cleanText(body.userPhone, 24);
  const userEmail = cleanText(body.userEmail, 254);

  if (!propertyId || !userName || !isValidPhoneFormat(userPhone)) {
    return res.status(400).json({ error: 'Valid property reference, name, and phone number are required.' });
  }
  if (userEmail && !isValidEmailFormat(userEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const newEnquiry: PropertyEnquiry = {
    id: `enq-${Date.now()}`,
    propertyId,
    propertyTitle: cleanText(body.propertyTitle, 140) || 'Property Enquiry',
    propertyLocation: cleanText(body.propertyLocation, 120),
    userName,
    userEmail,
    userPhone,
    moveInDate: cleanText(body.moveInDate, 30) || undefined,
    tenantsCount: cleanOptionalNumber(body.tenantsCount, 1, 20) ?? 1,
    message: cleanMultilineText(body.message, 1000) || 'I am interested in this property.',
    status: 'new',
    createdAt: new Date().toISOString()
  };

  enquiriesStore.unshift(newEnquiry);
  trimStore(enquiriesStore);
  res.status(201).json(newEnquiry);
});

// ==================== VISITS / PHYSICAL TOURS API ====================

// Protected: contains visitor PII
app.get('/api/visits', requireDeveloperAuth, (_req: Request, res: Response) => {
  res.json(visitsStore);
});

app.post('/api/visits', publicSubmissionLimiter, (req: Request, res: Response) => {
  const body = req.body || {};
  const propertyId = cleanText(body.propertyId, 80);
  const userName = cleanText(body.userName, 80);
  const userPhone = cleanText(body.userPhone, 24);
  const userEmail = cleanText(body.userEmail, 254);
  const preferredDate = cleanText(body.preferredDate, 30);

  if (!propertyId || !userName || !isValidPhoneFormat(userPhone) || !preferredDate) {
    return res.status(400).json({ error: 'Valid property, name, phone, and preferred date are required.' });
  }
  if (userEmail && !isValidEmailFormat(userEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const propImage = typeof body.propertyImage === 'string' && isSafeHttpUrl(body.propertyImage)
    ? body.propertyImage.trim().slice(0, 500)
    : '';

  const newVisit: VisitSchedule = {
    id: `vis-${Date.now()}`,
    propertyId,
    propertyTitle: cleanText(body.propertyTitle, 140) || 'Property Visit',
    propertyCity: cleanText(body.propertyCity, 60) || 'India',
    propertyImage: propImage,
    userName,
    userEmail,
    userPhone,
    preferredDate,
    preferredTimeSlot: cleanText(body.preferredTimeSlot, 40) || '11:00 AM - 12:00 PM',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  visitsStore.unshift(newVisit);
  trimStore(visitsStore);
  res.status(201).json(newVisit);
});

app.patch('/api/visits/:id/status', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const status = cleanText(req.body?.status, 20) as VisitSchedule['status'];

  if (!(ALLOWED_VISIT_STATUSES as readonly string[]).includes(status)) {
    return res.status(400).json({ error: 'Invalid visit status.' });
  }

  const visit = visitsStore.find((v) => v.id === id);
  if (!visit) return res.status(404).json({ error: 'Visit schedule not found' });

  visit.status = status;
  res.json({ success: true, visit });
});

// ==================== OPERATIONS / WORK REQUESTS API ====================

// Protected: contains client PII & property addresses
app.get('/api/work-requests', requireDeveloperAuth, (_req: Request, res: Response) => {
  res.json(workRequestsStore);
});

app.post('/api/work-requests', publicSubmissionLimiter, (req: Request, res: Response) => {
  const body = req.body || {};
  const name = cleanText(body.name, 80);
  const phone = cleanText(body.phone, 24);
  const email = cleanText(body.email, 254);
  const serviceType = cleanText(body.serviceType, 40) as WorkServiceType;

  if (!name || !isValidPhoneFormat(phone) || !(ALLOWED_WORK_SERVICE_TYPES as readonly string[]).includes(serviceType)) {
    return res.status(400).json({ error: 'Valid name, phone number, and service type are required.' });
  }
  if (email && !isValidEmailFormat(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const serviceNames: Record<WorkServiceType, string> = {
    physical_verification: 'On-Ground 360° Property Verification & Audit',
    rental_agreement: 'Legally Binding Digital Rental Agreement & E-Sign',
    assisted_visit: 'Accompanied Assisted Property Tour',
    tenant_background_check: 'Tenant Police & Employment Background Verification',
    owner_property_management: 'End-to-End Owner Property Management',
    deposit_escrow: 'Deposit Protection & Dispute Settlement Escrow',
    deep_cleaning_movers: 'Move-in Deep Cleaning & Packers Logistics'
  };

  const userType = body.userType === 'landlord' ? 'landlord' : 'tenant';

  const newRequest: WorkRequest = {
    id: `wr-${Date.now()}`,
    serviceType,
    serviceName: serviceNames[serviceType],
    name,
    email,
    phone,
    city: cleanText(body.city, 60) || 'Delhi NCR',
    locality: cleanText(body.locality, 80) || undefined,
    userType,
    preferredDate: cleanText(body.preferredDate, 30) || undefined,
    propertyAddressOrId: cleanText(body.propertyAddressOrId, 200) || undefined,
    details: cleanMultilineText(body.details, 1500),
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  workRequestsStore.unshift(newRequest);
  trimStore(workRequestsStore);
  res.status(201).json(newRequest);
});

app.patch('/api/work-requests/:id/status', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const status = cleanText(req.body?.status, 20) as WorkRequest['status'];

  if (!(ALLOWED_WORK_STATUSES as readonly string[]).includes(status)) {
    return res.status(400).json({ error: 'Invalid work request status.' });
  }

  const item = workRequestsStore.find((w) => w.id === id);
  if (!item) return res.status(404).json({ error: 'Work request not found' });

  item.status = status;
  res.json({ success: true, workRequest: item });
});

// ==================== ADMIN NOTIFICATIONS & MODERATION APIS ====================

interface AdminNotificationRecord {
  id: string;
  type: 'interest' | 'listing_request' | 'visit_request' | 'work_request';
  title: string;
  message: string;
  propertyId?: string;
  propertyTitle?: string;
  userName?: string;
  userPhone?: string;
  userEmail?: string;
  status: 'unread' | 'read';
  createdAt: string;
  notifiedAdmins: { name: string; email: string; phone?: string; deliveryStatus: string }[];
}

// Kept strictly private on the server; never echoed in public API responses
const ADMIN_RECIPIENTS = [
  {
    name: 'Admin 1 (Luckprops Support Desk)',
    email: process.env.ADMIN_PRIMARY_EMAIL || 'admin@luckprop.in',
    phone: process.env.ADMIN_DESK_PHONE || '+91 99101 3875'
  },
  {
    name: 'Admin 2 (Operations Lead)',
    email: process.env.ADMIN_SECONDARY_EMAIL || 'akshatjohn82@gmail.com',
    phone: process.env.ADMIN_DESK_PHONE || '+91 99101 3875'
  }
];

let adminNotificationsStore: AdminNotificationRecord[] = [
  {
    id: 'notif-1',
    type: 'interest',
    title: 'High Interest in Sector 62 Apartment',
    message: 'Arjun Kapoor (+91 98110 99421) is interested in Modern 2 BHK Sunlit High-Rise Apartment (Noida).',
    propertyId: 'prop-1',
    propertyTitle: 'Modern 2 BHK Sunlit High-Rise Apartment',
    userName: 'Arjun Kapoor',
    userPhone: '+91 98110 99421',
    userEmail: 'arjun.kapoor@techcorp.in',
    status: 'unread',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ name: a.name, email: maskEmail(a.email), phone: a.phone, deliveryStatus: 'delivered' }))
  },
  {
    id: 'notif-2',
    type: 'listing_request',
    title: 'New Property Listing Pending Approval',
    message: 'Owner Vikramaditya Sharma (+91 98101 44521) listed "Urban Oasis Studio" in Indirapuram. Needs admin approval or rejection.',
    propertyId: 'prop-4',
    propertyTitle: 'Urban Oasis Studio with Balcony & Kitchenette',
    userName: 'Vikramaditya Sharma',
    userPhone: '+91 98101 44521',
    status: 'unread',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ name: a.name, email: maskEmail(a.email), phone: a.phone, deliveryStatus: 'delivered' }))
  }
];

// Public interest relay (rate-limited, validated, zero internal email exposure)
app.post(['/api/admin/notify-interest', '/api/notify-admin/interest'], publicSubmissionLimiter, (req: Request, res: Response) => {
  const body = req.body || {};
  const userName = cleanText(body.userName, 80);
  const userPhone = cleanText(body.userPhone, 24);
  const userEmail = cleanText(body.userEmail, 254);
  const propertyId = cleanText(body.propertyId, 80);
  const propertyTitle = cleanText(body.propertyTitle, 140) || 'Luckprops Rental';
  const message = cleanMultilineText(body.message, 800);
  const type = body.type === 'visit' ? 'visit_request' : 'interest';

  if (!userName || !isValidPhoneFormat(userPhone)) {
    return res.status(400).json({ error: 'Valid name and phone number are required.' });
  }
  if (userEmail && !isValidEmailFormat(userEmail)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }

  const newNotif: AdminNotificationRecord = {
    id: `notif-${Date.now()}`,
    type,
    title: `Interested User: ${userName} for ${propertyTitle}`,
    message: `${userName} (${userPhone}${userEmail ? ', ' + userEmail : ''}) is interested in "${propertyTitle}". Message: "${message || 'Interested in visiting/booking.'}"`,
    propertyId,
    propertyTitle,
    userName,
    userPhone,
    userEmail,
    status: 'unread',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((admin) => ({
      name: admin.name,
      email: maskEmail(admin.email),
      phone: admin.phone,
      deliveryStatus: 'delivered_sms_and_email'
    }))
  };

  adminNotificationsStore.unshift(newNotif);
  trimStore(adminNotificationsStore);

  res.status(201).json({
    success: true,
    message: 'Your interest has been registered securely. Our team will contact you shortly.',
    referenceId: newNotif.id
  });
});

// Public listing request relay (rate-limited, validated, zero internal email exposure)
app.post(['/api/admin/notify-listing-request', '/api/notify-admin/listing-request'], publicSubmissionLimiter, (req: Request, res: Response) => {
  const body = req.body || {};
  const propertyId = cleanText(body.propertyId, 80);
  const title = cleanText(body.title, 140) || 'Property Listing';
  const city = cleanText(body.city, 60);
  const locality = cleanText(body.locality, 80);
  const rent = cleanOptionalNumber(body.rent, 0, 5000000) ?? 0;
  const ownerName = cleanText(body.ownerName, 80);
  const ownerPhone = cleanText(body.ownerPhone, 24);
  const ownerEmail = cleanText(body.ownerEmail, 254);

  if (!ownerName || !isValidPhoneFormat(ownerPhone)) {
    return res.status(400).json({ error: 'Valid owner name and phone number are required.' });
  }
  if (ownerEmail && !isValidEmailFormat(ownerEmail)) {
    return res.status(400).json({ error: 'Invalid owner email address.' });
  }

  const newNotif: AdminNotificationRecord = {
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `New Property Listing Submission: ${title}`,
    message: `Owner ${ownerName} (${ownerPhone}) submitted property "${title}" in ${locality}, ${city} (₹${rent}/mo). Review and Accept or Reject.`,
    propertyId,
    propertyTitle: title,
    userName: ownerName,
    userPhone: ownerPhone,
    userEmail: ownerEmail,
    status: 'unread',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((admin) => ({
      name: admin.name,
      email: maskEmail(admin.email),
      phone: admin.phone,
      deliveryStatus: 'delivered_portal_and_email'
    }))
  };

  adminNotificationsStore.unshift(newNotif);
  trimStore(adminNotificationsStore);

  res.status(201).json({
    success: true,
    message: 'Listing verification request queued securely.',
    referenceId: newNotif.id
  });
});

// Protected: Fetch pending/rejected submissions for moderation
app.get('/api/admin/listing-requests', requireDeveloperAuth, (_req: Request, res: Response) => {
  const pending = propertiesStore.filter((p) => p.status === 'pending');
  const allSubmissions = propertiesStore.filter((p) => p.status === 'pending' || p.status === 'rejected');
  res.json({
    pendingCount: pending.length,
    pending,
    allSubmissions
  });
});

// Protected: Accept listing request
app.post(['/api/admin/listing-requests/:id/accept', '/api/properties/:id/accept'], requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const prop = propertiesStore.find((p) => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }

  prop.status = 'published';
  prop.verified = true;
  prop.updatedAt = new Date().toISOString();

  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `Listing Accepted & Published: ${prop.title}`,
    message: `Admin approved "${prop.title}" in ${prop.locality}, ${prop.city}. It is now live on the Luckprops platform.`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: 'read',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ name: a.name, email: maskEmail(a.email), phone: a.phone, deliveryStatus: 'system_logged' }))
  });
  trimStore(adminNotificationsStore);

  res.json({
    success: true,
    message: `Property "${prop.title}" has been accepted and is now published.`,
    property: prop
  });
});

// Protected: Reject listing request
app.post(['/api/admin/listing-requests/:id/reject', '/api/properties/:id/reject'], requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const reason = cleanText(req.body?.reason, 300) || 'Not meeting listing criteria';
  const prop = propertiesStore.find((p) => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }

  prop.status = 'rejected';
  prop.updatedAt = new Date().toISOString();

  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `Listing Rejected: ${prop.title}`,
    message: `Admin rejected listing "${prop.title}". Reason: ${reason}`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: 'read',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map((a) => ({ name: a.name, email: maskEmail(a.email), phone: a.phone, deliveryStatus: 'system_logged' }))
  });
  trimStore(adminNotificationsStore);

  res.json({
    success: true,
    message: `Property "${prop.title}" has been rejected.`,
    property: prop,
    reason
  });
});

// Protected: Admin notifications stream
app.get('/api/admin/notifications', requireDeveloperAuth, (_req: Request, res: Response) => {
  const unreadCount = adminNotificationsStore.filter((n) => n.status === 'unread').length;
  res.json({
    total: adminNotificationsStore.length,
    unreadCount,
    notifications: adminNotificationsStore
  });
});

app.patch('/api/admin/notifications/:id/read', requireDeveloperAuth, (req: Request, res: Response) => {
  const id = cleanText(req.params.id, 80);
  const notif = adminNotificationsStore.find((n) => n.id === id);
  if (!notif) return res.status(404).json({ error: 'Notification not found' });

  notif.status = 'read';
  res.json({ success: true, notification: notif });
});

// ==================== LOCATION & MAPS GROUNDING ====================

const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  noida: { lat: 28.5355, lng: 77.3910 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  chandigarh: { lat: 30.7333, lng: 76.7794 }
};

app.get('/api/properties/:idOrSlug/location', (req: Request, res: Response) => {
  const isDev = Boolean(getDeveloperSession(req));
  const idOrSlug = cleanText(req.params.idOrSlug, 120);
  const property = propertiesStore.find((p) => p.id === idOrSlug || p.slug === idOrSlug);

  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }
  if (!isDev && property.status !== 'approved' && property.status !== 'published') {
    return res.status(404).json({ error: 'Property not found' });
  }

  const cityKey = (property.city || '').toLowerCase().trim();
  const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 28.6139, lng: 77.2090 };
  const lat = property.coordinates?.lat || defaultCoords.lat;
  const lng = property.coordinates?.lng || defaultCoords.lng;

  const searchQuery = `${property.address || property.locality}, ${property.locality}, ${property.city}, India`;
  const encodedQuery = encodeURIComponent(searchQuery);

  res.json({
    propertyId: property.id,
    title: property.title,
    locality: property.locality,
    city: property.city,
    state: property.state,
    address: property.address,
    pincode: property.pincode,
    coordinates: { lat, lng },
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`,
    embedMapUrl: `https://maps.google.com/maps?q=${encodedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
    openStreetMapUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`,
    appleMapsUrl: `https://maps.apple.com/?q=${encodedQuery}&ll=${lat},${lng}`,
    nearbyPlaces: property.nearbyPlaces || [],
    nearbyTransit: [
      { name: `${property.city} Central / Metro`, distance: '900m', type: 'Public Transit' },
      { name: 'Local Market & Groceries', distance: '300m', type: 'Convenience' }
    ]
  });
});

app.get('/api/location/map-data', (req: Request, res: Response) => {
  const address = cleanText(req.query.address, 120);
  const locality = cleanText(req.query.locality, 80);
  const city = cleanText(req.query.city, 60);
  const queryStr = [address, locality, city, 'India'].filter(Boolean).join(', ');
  const cityKey = city.toLowerCase();
  const coords = CITY_COORDINATES[cityKey] || { lat: 28.6139, lng: 77.2090 };
  const encoded = encodeURIComponent(queryStr || 'India');

  res.json({
    query: queryStr,
    coordinates: coords,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    embedMapUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=14&ie=UTF8&iwloc=&output=embed`
  });
});

// Bounded cache for Maps Grounding
const mapsGroundingCache = new Map<string, { data: unknown; timestamp: number }>();
const MAX_GROUNDING_CACHE = 500;
const ALLOWED_GROUNDING_CATEGORIES = ['all', 'transit', 'groceries', 'dining'] as const;

function buildFallbackPlaces(locality: string, city: string) {
  return [
    {
      title: `${locality} Metro Station / Transit Stop`,
      uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${locality} Metro Station ${city}`)}`,
      address: `${locality}, ${city}`,
      category: 'transit',
      distance: '800m'
    },
    {
      title: 'City Centre Shopping & Fresh Mart',
      uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Supermarket near ${locality} ${city}`)}`,
      address: `Main Market, ${locality}, ${city}`,
      category: 'groceries',
      distance: '450m'
    },
    {
      title: 'Multi-Speciality Hospital & Care Clinic',
      uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hospital near ${locality} ${city}`)}`,
      address: `Healthcare Zone, ${locality}, ${city}`,
      category: 'hospital',
      distance: '1.2 km'
    },
    {
      title: 'Popular Eateries & Cafes Hub',
      uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Restaurants near ${locality} ${city}`)}`,
      address: `Commercial Plaza, ${locality}, ${city}`,
      category: 'dining',
      distance: '600m'
    }
  ];
}

app.post('/api/location/maps-grounding', mapsGroundingLimiter, async (req: Request, res: Response) => {
  const body = req.body || {};
  const locality = cleanText(body.locality, 80) || 'Sector 62';
  const city = cleanText(body.city, 60) || 'Noida';
  const address = cleanText(body.address, 120);
  const rawCat = cleanText(body.category, 20);
  const category = (ALLOWED_GROUNDING_CATEGORIES as readonly string[]).includes(rawCat) ? rawCat : 'all';

  const cityKey = city.toLowerCase();
  const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 28.5355, lng: 77.3910 };
  const lat = cleanOptionalNumber(body.latitude, -90, 90) ?? defaultCoords.lat;
  const lng = cleanOptionalNumber(body.longitude, -180, 180) ?? defaultCoords.lng;

  try {
    const cacheKey = `${lat.toFixed(4)}_${lng.toFixed(4)}_${category}`;
    const cached = mapsGroundingCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 1000 * 60 * 30) {
      return res.json(cached.data);
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        success: true,
        source: 'curated_grounded_fallback',
        model: 'gemini-3.5-flash',
        locality,
        city,
        coordinates: { lat, lng },
        summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Key metro connectivity, essential daily grocery markets, hospitals, and dining spots are situated within a 1-2 km radius.`,
        places: buildFallbackPlaces(locality, city)
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    let prompt = `You are a real estate location expert for Luckprops India. Provide a concise, highly factual guide to key transit hubs (Metro, Bus terminus, Railway), supermarkets/groceries, hospitals, parks, and dining options near ${address || locality}, ${locality}, ${city}, India. Give practical commute walking/driving times and highlights for renters.`;

    if (category === 'transit') {
      prompt = `List the closest operational metro stations, bus stops, railway stations, and arterial roads near ${locality}, ${city}, India with walking or driving estimates.`;
    } else if (category === 'groceries') {
      prompt = `List the closest supermarkets, daily grocery markets, convenience stores, and pharmacies near ${locality}, ${city}, India.`;
    } else if (category === 'dining') {
      prompt = `List top recommended cafes, breakfast spots, quick-bite joints, and family restaurants near ${locality}, ${city}, India.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      }
    });

    const summary = response.text || '';
    const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as Array<Record<string, unknown>>) || [];

    const places: Array<{
      title: string;
      uri: string;
      address?: string;
      reviewSnippets?: string[];
    }> = [];

    if (Array.isArray(groundingChunks)) {
      for (const chunk of groundingChunks) {
        const mapsObj = chunk?.maps as Record<string, unknown> | undefined;
        const uri = typeof mapsObj?.uri === 'string' ? mapsObj.uri : '';
        if (uri && isSafeHttpUrl(uri)) {
          const answerSources = mapsObj?.placeAnswerSources as { reviewSnippets?: Array<{ snippet?: string }> } | undefined;
          places.push({
            title: cleanText(mapsObj?.title, 120) || 'View Location on Google Maps',
            uri,
            address: cleanText(mapsObj?.address, 160) || `${locality}, ${city}`,
            reviewSnippets: answerSources?.reviewSnippets?.map((r) => cleanText(r?.snippet, 200)).filter(Boolean) || []
          });
        }
      }
    }

    const result = {
      success: true,
      source: 'gemini-3.5-flash-maps-grounding',
      model: 'gemini-3.5-flash',
      locality,
      city,
      coordinates: { lat, lng },
      summary,
      places,
      groundingChunksCount: groundingChunks.length
    };

    if (mapsGroundingCache.size >= MAX_GROUNDING_CACHE) {
      const oldestKey = mapsGroundingCache.keys().next().value;
      if (oldestKey) mapsGroundingCache.delete(oldestKey);
    }
    mapsGroundingCache.set(cacheKey, { data: result, timestamp: Date.now() });
    res.json(result);
  } catch {
    res.json({
      success: false,
      fallback: true,
      summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Metro connectivity, daily grocery markets, hospitals, and dining spots are situated within convenient reach.`,
      places: buildFallbackPlaces(locality, city)
    });
  }
});

// ==================== PUBLIC & STAFF AUTHENTICATION API ====================

interface StoredUserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'renter' | 'owner';
  salt: string;
  hash: string;
  createdAt: string;
}

interface UserSessionRecord {
  token: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'renter' | 'owner';
  expiresAt: number;
}

const USER_COOKIE_NAME = '__luckprops_user_session';
const USER_SESSION_MS = 24 * 60 * 60 * 1000;
const userAccountsStore = new Map<string, StoredUserAccount>();
const activeUserSessions = new Map<string, UserSessionRecord>();

const registerRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 250,
  message: 'Too many registration attempts. Please wait a few minutes and try again.'
});

setInterval(() => {
  const now = Date.now();
  for (const [k, s] of activeUserSessions.entries()) {
    if (s.expiresAt <= now) activeUserSessions.delete(k);
  }
}, 30 * 1000).unref();

function formatClientEmail(email: string): string {
  const lower = email.trim().toLowerCase();
  if (lower.endsWith('@gmail.com')) {
    return maskEmail(lower);
  }
  return lower;
}

function getActiveUserSession(req: Request): UserSessionRecord | null {
  const now = Date.now();
  const token = req.cookies?.[USER_COOKIE_NAME];
  if (typeof token !== 'string' || token.length < 32) return null;
  const session = activeUserSessions.get(token);
  if (!session || session.expiresAt <= now) {
    activeUserSessions.delete(token);
    return null;
  }
  return session;
}

app.get('/api/auth/transport-key', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    algorithm: 'RSA-OAEP',
    hash: 'SHA-256',
    publicKeyPem: getTransportPublicKeyPem()
  });
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const existingBlock = getWebsiteBlockStatus(req);
  if (existingBlock.blocked) {
    res.setHeader('Retry-After', String(existingBlock.retryAfterSeconds));
    return res.status(403).json({
      blocked: true,
      error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
      retryAfterSeconds: existingBlock.retryAfterSeconds,
      blockedUntil: new Date(existingBlock.blockedUntil).toISOString()
    });
  }

  const unwrapped = decryptCredentialEnvelope(req.body);
  const emailRaw = cleanText(unwrapped?.email, 254).toLowerCase();
  const password = typeof unwrapped?.password === 'string' ? unwrapped.password : '';
  const requestedRole = req.body?.role === 'owner' ? 'owner' : 'renter';

  const sendBlockedResponse = (blockInfo: { blockedUntil: number; retryAfterSeconds: number }) => {
    res.setHeader('Retry-After', String(blockInfo.retryAfterSeconds));
    return res.status(403).json({
      blocked: true,
      error: 'Too many repeated login attempts. Your access to this website is blocked for 30 minutes.',
      retryAfterSeconds: blockInfo.retryAfterSeconds,
      blockedUntil: new Date(blockInfo.blockedUntil).toISOString()
    });
  };

  if (!emailRaw || !isValidEmailFormat(emailRaw) || !password || password.length > 256) {
    const attemptState = recordLoginAttemptAndCheckBlock(req, res, false);
    if (attemptState.blocked) {
      return sendBlockedResponse(attemptState);
    }
    return res.status(400).json({ error: 'Valid email address and password are required.' });
  }

  // Authorized developer accounts verify strictly against server scrypt digests
  if ((AUTHORIZED_DEVELOPERS as readonly string[]).includes(emailRaw)) {
    const devResult = await verifyAndCreateDeveloperSession(emailRaw, password, req, res);
    if ('error' in devResult) {
      if (devResult.blocked && devResult.retryAfterSeconds) {
        res.setHeader('Retry-After', String(devResult.retryAfterSeconds));
      }
      return res.status(devResult.status).json({
        error: devResult.error,
        ...(devResult.blocked
          ? {
              blocked: true,
              retryAfterSeconds: devResult.retryAfterSeconds,
              blockedUntil: devResult.blockedUntil
            }
          : {})
      });
    }
    return res.json({
      authenticated: true,
      user: {
        id: `usr-dev-${devResult.session.createdAt}`,
        name: devResult.profile.name,
        email: maskEmail(emailRaw),
        phone: '+91 99101 3875',
        role: 'dev',
        city: 'Delhi NCR',
        savedPropertyIds: ['prop-1', 'prop-2']
      }
    });
  }

  const account = userAccountsStore.get(emailRaw);
  if (!account) {
    const attemptState = recordLoginAttemptAndCheckBlock(req, res, false);
    if (attemptState.blocked) {
      return sendBlockedResponse(attemptState);
    }
    return res.status(401).json({
      error: 'Invalid email or password. Please verify your credentials or create an account.'
    });
  }

  const testHash = await hashPasswordAsync(password, account.salt);
  let valid = false;
  try {
    valid = crypto.timingSafeEqual(Buffer.from(testHash, 'hex'), Buffer.from(account.hash, 'hex'));
  } catch {
    valid = false;
  }

  if (!valid) {
    const attemptState = recordLoginAttemptAndCheckBlock(req, res, false);
    if (attemptState.blocked) {
      return sendBlockedResponse(attemptState);
    }
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Track repeated logins even on success across all roles
  const attemptState = recordLoginAttemptAndCheckBlock(req, res, true);
  if (attemptState.blocked) {
    return sendBlockedResponse(attemptState);
  }

  // Prevent session fixation
  const priorToken = req.cookies?.[USER_COOKIE_NAME];
  if (typeof priorToken === 'string' && priorToken.length > 0) {
    activeUserSessions.delete(priorToken);
  }

  const activeRole = requestedRole === 'owner' || account.role === 'owner' ? requestedRole : 'renter';
  account.role = activeRole;

  if (activeUserSessions.size >= MAX_STORE_RECORDS) {
    const oldest = activeUserSessions.keys().next().value;
    if (oldest) activeUserSessions.delete(oldest);
  }

  const token = crypto.randomBytes(32).toString('hex');
  const session: UserSessionRecord = {
    token,
    userId: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: activeRole,
    expiresAt: Date.now() + USER_SESSION_MS
  };
  activeUserSessions.set(token, session);
  res.cookie(USER_COOKIE_NAME, token, { ...getDevCookieOptions(req, true), maxAge: USER_SESSION_MS });

  return res.json({
    authenticated: true,
    user: {
      id: account.id,
      name: account.name,
      email: formatClientEmail(account.email),
      phone: account.phone,
      role: activeRole,
      savedPropertyIds: []
    }
  });
});

app.post('/api/auth/register', registerRateLimiter, async (req: Request, res: Response) => {
  const unwrapped = decryptCredentialEnvelope(req.body);
  const name = cleanText(req.body?.name, 80);
  const emailRaw = cleanText(unwrapped?.email, 254).toLowerCase();
  const phone = cleanText(req.body?.phone, 24);
  const password = typeof unwrapped?.password === 'string' ? unwrapped.password : '';
  const role: 'renter' | 'owner' = req.body?.role === 'owner' ? 'owner' : 'renter';

  if (!name || name.length < 2 || !isValidEmailFormat(emailRaw) || !isValidPhoneFormat(phone)) {
    return res.status(400).json({ error: 'Valid full name, email address, and mobile number are required.' });
  }
  if (!password || password.length < 8 || password.length > 256) {
    return res.status(400).json({ error: 'Please create a password with at least 8 characters.' });
  }
  if ((AUTHORIZED_DEVELOPERS as readonly string[]).includes(emailRaw) || userAccountsStore.has(emailRaw)) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  const salt = crypto.randomBytes(32).toString('hex');
  const hash = await hashPasswordAsync(password, salt);
  const account: StoredUserAccount = {
    id: `usr-${Date.now()}`,
    name,
    email: emailRaw,
    phone,
    role,
    salt,
    hash,
    createdAt: new Date().toISOString()
  };

  if (userAccountsStore.size >= MAX_STORE_RECORDS) {
    const oldest = userAccountsStore.keys().next().value;
    if (oldest) userAccountsStore.delete(oldest);
  }
  userAccountsStore.set(emailRaw, account);

  const token = crypto.randomBytes(32).toString('hex');
  activeUserSessions.set(token, {
    token,
    userId: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: account.role,
    expiresAt: Date.now() + USER_SESSION_MS
  });
  res.cookie(USER_COOKIE_NAME, token, { ...getDevCookieOptions(req, true), maxAge: USER_SESSION_MS });

  return res.status(201).json({
    authenticated: true,
    user: {
      id: account.id,
      name: account.name,
      email: formatClientEmail(account.email),
      phone: account.phone,
      role: account.role,
      savedPropertyIds: []
    }
  });
});

app.get('/api/auth/session', (req: Request, res: Response) => {
  const devSession = getDeveloperSession(req);
  if (devSession) {
    return res.json({
      authenticated: true,
      user: {
        id: `usr-dev-${devSession.createdAt}`,
        name: devSession.name,
        email: maskEmail(devSession.email),
        phone: '+91 99101 3875',
        role: 'dev',
        city: 'Delhi NCR',
        savedPropertyIds: ['prop-1', 'prop-2']
      }
    });
  }

  const userSession = getActiveUserSession(req);
  if (userSession) {
    return res.json({
      authenticated: true,
      user: {
        id: userSession.userId,
        name: userSession.name,
        email: formatClientEmail(userSession.email),
        phone: userSession.phone,
        role: userSession.role,
        savedPropertyIds: []
      }
    });
  }

  return res.json({ authenticated: false, user: null });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const userToken = req.cookies?.[USER_COOKIE_NAME];
  if (typeof userToken === 'string' && userToken.length > 0) {
    activeUserSessions.delete(userToken);
  }
  res.clearCookie(USER_COOKIE_NAME, getDevCookieOptions(req, false));
  return handleDeveloperLogout(req, res);
});

// ==================== PRIVATE DEVELOPER AUTHENTICATION PORTAL ====================

app.post('/api/dev/login', handleDeveloperLogin);
app.get('/api/dev/session', handleDeveloperSessionCheck);
app.post('/api/dev/logout', handleDeveloperLogout);

app.get('/api/dev/security-audit', requireDeveloperAuth, (_req: Request, res: Response) => {
  res.json({
    success: true,
    audit: getSecurityAuditData(),
    serverMetrics: {
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      propertiesCount: propertiesStore.length,
      enquiriesCount: enquiriesStore.length,
      visitsCount: visitsStore.length,
      workRequestsCount: workRequestsStore.length,
      adminNotificationsCount: adminNotificationsStore.length
    }
  });
});

app.post('/api/dev/clear-failed-alerts', requireDeveloperAuth, (_req: Request, res: Response) => {
  clearFailedLoginAlerts();
  res.json({ success: true, message: 'Failed login attempt alerts cleared.' });
});

// Reject any unknown /api/* route with JSON 404 (never fall through to SPA HTML)
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Safe malformed JSON / Express error handler (prevents stack trace leakage)
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON request body.' });
  }
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// ==================== VITE MIDDLEWARE / STATIC FILES ====================

async function startServer() {
  const distPath = path.resolve(ROOT_DIR, 'dist');
  const hasDist = fs.existsSync(path.resolve(distPath, 'index.html'));
  const isDevScript = process.env.npm_lifecycle_event === 'dev';
  const isProduction = process.env.NODE_ENV === 'production' || (!isDevScript && hasDist);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(ROOT_DIR, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath, { dotfiles: 'deny' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const isPipeOrSocket = typeof PORT === 'string' && isNaN(Number(PORT));
  if (isPipeOrSocket) {
    app.listen(PORT, () => {
      console.log(`[LuckProps Server] listening on pipe/socket`);
    });
  } else {
    const portNumber = Number(PORT) || 3000;
    app.listen(portNumber, '0.0.0.0', () => {
      console.log(`[LuckProps Server] running on http://0.0.0.0:${portNumber} (${isProduction ? 'Production' : 'Development'})`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown startup error');
  process.exit(1);
});
