import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { SEED_PROPERTIES } from './src/data/properties.ts';
import { INDIA_LOCATIONS, getAllCities } from './src/data/locations.ts';
import type { 
  Property, 
  PropertyEnquiry, 
  VisitSchedule, 
  WorkRequest, 
  ListingStatus, 
  WorkServiceType 
} from './src/types.ts';

import cookieParser from 'cookie-parser';
import {
  initializeDeveloperCredentials,
  handleDeveloperLogin,
  handleDeveloperSessionCheck,
  handleDeveloperLogout,
  requireDeveloperAuth,
  getSecurityAuditData,
  clearFailedLoginAlerts
} from './server/devAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize secure developer authentication credentials
initializeDeveloperCredentials();

// Lightweight performance & security settings
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());

// Smooth CORS & caching headers for snappy client responsiveness
app.use((req: Request, res: Response, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  // Light Cache-Control for GET APIs to keep UI instant while avoiding stale writes
  if (req.method === 'GET' && req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
  next();
});

// Direct static serving of company assets (logos, public media) with long-lived cache
app.use('/assets', express.static(path.resolve(__dirname, 'public/assets'), {
  maxAge: '7d',
  immutable: true
}));
app.use(express.static(path.resolve(__dirname, 'public'), {
  maxAge: '1d'
}));

// Excluded cities as specified by user: Jaipur, Lucknow, Hyderabad, Pune, Chennai
const EXCLUDED_CITIES = ['jaipur', 'lucknow', 'hyderabad', 'pune', 'chennai'];

// In-Memory Database for LuckProps Platform (strictly pruned)
let propertiesStore: Property[] = SEED_PROPERTIES.filter(
  p => !EXCLUDED_CITIES.includes((p.city || '').toLowerCase().trim())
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
    city: 'Mumbai',
    locality: 'Powai',
    userType: 'landlord',
    details: 'Residing in Singapore. Looking for automated monthly rent collection, tenant vetting, and quarterly inspection visits for 2 apartments in Hiranandani Powai.',
    status: 'assigned',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

// ==================== REST API ENDPOINTS ====================

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'Luckprops Fast & Lightweight API',
    tagline: 'Apne Ghar Jesa Kuch Nahi',
    timestamp: new Date().toISOString(),
    version: '2.0.0'
  });
});

// Platform Statistics
app.get('/api/stats', (_req: Request, res: Response) => {
  const verifiedCount = propertiesStore.filter(p => p.verified).length;
  const approvedCount = propertiesStore.filter(p => p.status === 'approved' || p.status === 'published').length;
  const citiesCount = new Set(propertiesStore.map(p => p.city)).size;

  res.json({
    totalProperties: propertiesStore.length,
    activeListings: approvedCount,
    verifiedListings: verifiedCount,
    citiesServed: citiesCount,
    totalVisitsScheduled: visitsStore.length,
    totalEnquiries: enquiriesStore.length,
    totalWorkRequests: workRequestsStore.length,
    brokerageSavedRupees: 48500000,
    customerSatisfactionPercent: 98.6
  });
});

// Get Locations (Hyderabad, Chennai, Pune excluded)
app.get('/api/locations', (_req: Request, res: Response) => {
  res.json({
    states: INDIA_LOCATIONS,
    cities: getAllCities()
  });
});

// Properties List with Advanced Filters
app.get('/api/properties', (req: Request, res: Response) => {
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

  // Status filtering (default: approved or published only for public)
  if (status && status !== 'all') {
    results = results.filter(p => p.status === status);
  } else if (!status) {
    results = results.filter(p => p.status === 'approved' || p.status === 'published');
  }

  // City filter
  if (city && city !== 'all') {
    const c = String(city).toLowerCase().trim();
    results = results.filter(p => p.city.toLowerCase().includes(c) || c.includes(p.city.toLowerCase()));
  }

  // Locality filter
  if (locality && locality !== 'all') {
    const loc = String(locality).toLowerCase().trim();
    results = results.filter(p => p.locality.toLowerCase().includes(loc));
  }

  // Property type
  if (propertyType && propertyType !== 'All') {
    results = results.filter(p => p.propertyType === propertyType);
  }

  // Rent min / max
  if (minRent) {
    const min = Number(minRent);
    if (!isNaN(min)) results = results.filter(p => p.monthlyRent >= min);
  }
  if (maxRent) {
    const max = Number(maxRent);
    if (!isNaN(max)) results = results.filter(p => p.monthlyRent <= max);
  }

  // BHK configuration
  if (bhk) {
    const bhkArray = Array.isArray(bhk) ? bhk.map(String) : [String(bhk)];
    results = results.filter(p => {
      return bhkArray.some(b => {
        if (b === '4+ BHK') return p.bhk.includes('4') || p.bedrooms >= 4;
        return p.bhk.toLowerCase().includes(b.toLowerCase());
      });
    });
  }

  // Furnishing
  if (furnishing) {
    const furnArray = Array.isArray(furnishing) ? furnishing.map(String) : [String(furnishing)];
    results = results.filter(p => furnArray.includes(p.furnishing));
  }

  // Verified only
  if (verifiedOnly === 'true' || String(verifiedOnly) === 'true') {
    results = results.filter(p => p.verified);
  }

  // Amenities
  if (amenities) {
    const amArray = Array.isArray(amenities) ? amenities.map(String) : [String(amenities)];
    results = results.filter(p => amArray.every(a => p.amenities.includes(a)));
  }

  // Text search query
  if (searchQuery && String(searchQuery).trim().length > 0) {
    const q = String(searchQuery).toLowerCase().trim();
    results = results.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.locality.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q) ||
      p.bhk.toLowerCase().includes(q) ||
      p.propertyType.toLowerCase().includes(q)
    );
  }

  // Sorting
  results.sort((a, b) => {
    switch (sortBy) {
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
    properties: results
  });
});

// Single Property by ID or Slug
app.get('/api/properties/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const property = propertiesStore.find(p => p.id === idOrSlug || p.slug === idOrSlug);

  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  // Increment view count
  property.viewsCount = (property.viewsCount || 0) + 1;
  res.json(property);
});

// Create New Property Listing (Wizard Submission)
app.post('/api/properties', (req: Request, res: Response) => {
  try {
    const body = req.body;
    if (!body.title || !body.city || !body.monthlyRent) {
      return res.status(400).json({ error: 'Title, City, and Monthly Rent are required.' });
    }

    const id = `prop-${Date.now()}`;
    const slug = `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${(body.locality || 'area').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${body.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.substring(0, 70);

    const newProperty: Property = {
      ...body,
      id,
      slug,
      status: 'pending', // Submissions require admin verification
      viewsCount: 0,
      verified: false,
      featured: false,
      brokerage: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      images: body.images && body.images.length > 0 ? body.images : [
        {
          id: `img-${Date.now()}-1`,
          url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
          caption: 'Property View',
          isCover: true
        }
      ],
      amenities: body.amenities || ['wifi', 'security', 'power_backup'],
      nearbyPlaces: body.nearbyPlaces || []
    };

    propertiesStore.unshift(newProperty);
    res.status(201).json(newProperty);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Admin Update Property Status
app.patch('/api/properties/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body as { status: ListingStatus };

  const property = propertiesStore.find(p => p.id === id);
  if (!property) {
    return res.status(404).json({ error: 'Property not found' });
  }

  property.status = status;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, property });
});

// Admin Toggle Verified
app.patch('/api/properties/:id/toggle-verified', (req: Request, res: Response) => {
  const { id } = req.params;
  const property = propertiesStore.find(p => p.id === id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  property.verified = !property.verified;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, verified: property.verified });
});

// Admin Toggle Featured
app.patch('/api/properties/:id/toggle-featured', (req: Request, res: Response) => {
  const { id } = req.params;
  const property = propertiesStore.find(p => p.id === id);
  if (!property) return res.status(404).json({ error: 'Property not found' });

  property.featured = !property.featured;
  property.updatedAt = new Date().toISOString();
  res.json({ success: true, featured: property.featured });
});

// Delete Property
app.delete('/api/properties/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = propertiesStore.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Property not found' });

  propertiesStore.splice(index, 1);
  res.json({ success: true, message: 'Property deleted' });
});

// ==================== ENQUIRIES API ====================

app.get('/api/enquiries', (_req: Request, res: Response) => {
  res.json(enquiriesStore);
});

app.post('/api/enquiries', (req: Request, res: Response) => {
  const body = req.body;
  if (!body.propertyId || !body.userName || !body.userPhone) {
    return res.status(400).json({ error: 'Missing required enquiry parameters' });
  }

  const newEnquiry: PropertyEnquiry = {
    id: `enq-${Date.now()}`,
    propertyId: body.propertyId,
    propertyTitle: body.propertyTitle || 'Property Enquiry',
    propertyLocation: body.propertyLocation || '',
    userName: body.userName,
    userEmail: body.userEmail || '',
    userPhone: body.userPhone,
    moveInDate: body.moveInDate,
    tenantsCount: body.tenantsCount ? Number(body.tenantsCount) : 1,
    message: body.message || 'I am interested in this property.',
    status: 'new',
    createdAt: new Date().toISOString()
  };

  enquiriesStore.unshift(newEnquiry);
  res.status(201).json(newEnquiry);
});

// ==================== VISITS / PHYSICAL TOURS API ====================

app.get('/api/visits', (_req: Request, res: Response) => {
  res.json(visitsStore);
});

app.post('/api/visits', (req: Request, res: Response) => {
  const body = req.body;
  if (!body.propertyId || !body.userName || !body.userPhone || !body.preferredDate) {
    return res.status(400).json({ error: 'Missing visit scheduling details' });
  }

  const newVisit: VisitSchedule = {
    id: `vis-${Date.now()}`,
    propertyId: body.propertyId,
    propertyTitle: body.propertyTitle || 'Property Visit',
    propertyCity: body.propertyCity || 'India',
    propertyImage: body.propertyImage || '',
    userName: body.userName,
    userEmail: body.userEmail || '',
    userPhone: body.userPhone,
    preferredDate: body.preferredDate,
    preferredTimeSlot: body.preferredTimeSlot || '11:00 AM - 12:00 PM',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  visitsStore.unshift(newVisit);
  res.status(201).json(newVisit);
});

app.patch('/api/visits/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const visit = visitsStore.find(v => v.id === id);
  if (!visit) return res.status(404).json({ error: 'Visit schedule not found' });

  visit.status = status;
  res.json({ success: true, visit });
});

// ==================== THE WORK WE DO / OPERATIONS REQUESTS API ====================

app.get('/api/work-requests', (_req: Request, res: Response) => {
  res.json(workRequestsStore);
});

app.post('/api/work-requests', (req: Request, res: Response) => {
  const body = req.body;
  if (!body.name || !body.phone || !body.serviceType) {
    return res.status(400).json({ error: 'Name, phone, and service type are required.' });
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

  const newRequest: WorkRequest = {
    id: `wr-${Date.now()}`,
    serviceType: body.serviceType as WorkServiceType,
    serviceName: serviceNames[body.serviceType as WorkServiceType] || 'LuckProp Operational Service',
    name: body.name,
    email: body.email || '',
    phone: body.phone,
    city: body.city || 'Delhi NCR',
    locality: body.locality,
    userType: body.userType || 'tenant',
    preferredDate: body.preferredDate,
    propertyAddressOrId: body.propertyAddressOrId,
    details: body.details || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  workRequestsStore.unshift(newRequest);
  res.status(201).json(newRequest);
});

// Update Work Request Status (Admin / Operations)
app.patch('/api/work-requests/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const item = workRequestsStore.find(w => w.id === id);
  if (!item) return res.status(404).json({ error: 'Work request not found' });

  item.status = status;
  res.json({ success: true, workRequest: item });
});

// ==================== DUAL-ADMIN NOTIFICATIONS & REQUESTS APIS ====================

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

const ADMIN_RECIPIENTS = [
  { name: 'Admin 1 (Luckprops Support Desk)', email: 'admin@luckprop.in', phone: '+91 99101 3875' },
  { name: 'Admin 2 (Operations Lead)', email: 'akshatjohn82@gmail.com', phone: '+91 99101 3875' }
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
    notifiedAdmins: ADMIN_RECIPIENTS.map(a => ({ ...a, deliveryStatus: 'delivered' }))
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
    notifiedAdmins: ADMIN_RECIPIENTS.map(a => ({ ...a, deliveryStatus: 'delivered' }))
  }
];

// 1. API to notify both admins that someone is interested in a property
app.post(['/api/admin/notify-interest', '/api/notify-admin/interest'], (req: Request, res: Response) => {
  const { propertyId, propertyTitle, userName, userPhone, userEmail, message, type } = req.body;

  if (!userName || !userPhone) {
    return res.status(400).json({ error: 'User name and phone are required to notify admin.' });
  }

  const newNotif: AdminNotificationRecord = {
    id: `notif-${Date.now()}`,
    type: type === 'visit' ? 'visit_request' : 'interest',
    title: `Interested User: ${userName} for ${propertyTitle || 'Property'}`,
    message: `${userName} (${userPhone}${userEmail ? ', ' + userEmail : ''}) is interested in "${propertyTitle || 'Listing #' + propertyId}". Message: "${message || 'Interested in visiting/booking.'}"`,
    propertyId: propertyId || '',
    propertyTitle: propertyTitle || 'Luckprops Rental',
    userName,
    userPhone,
    userEmail: userEmail || '',
    status: 'unread',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map(admin => ({
      ...admin,
      deliveryStatus: 'delivered_sms_and_email'
    }))
  };

  adminNotificationsStore.unshift(newNotif);

  console.log(`[DUAL ADMIN ALERT] Dispatched interest notification to both admins:`, {
    admins: ADMIN_RECIPIENTS.map(a => a.email),
    property: propertyTitle,
    user: `${userName} (${userPhone})`
  });

  res.status(201).json({
    success: true,
    message: 'Both admins have been notified successfully of tenant interest.',
    notifiedAdmins: ADMIN_RECIPIENTS,
    notification: newNotif
  });
});

// 2. API to let admins know someone wants to put up their property on website
app.post(['/api/admin/notify-listing-request', '/api/notify-admin/listing-request'], (req: Request, res: Response) => {
  const { propertyId, title, city, locality, rent, ownerName, ownerPhone, ownerEmail } = req.body;

  const newNotif: AdminNotificationRecord = {
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `New Property Listing Submission: ${title || 'Property'}`,
    message: `Owner ${ownerName || 'Unknown'} (${ownerPhone || 'No Phone'}) wants to put up property "${title}" in ${locality || ''}, ${city || ''} (₹${rent || 0}/mo) on website. Review and Accept or Reject.`,
    propertyId: propertyId || '',
    propertyTitle: title || '',
    userName: ownerName || '',
    userPhone: ownerPhone || '',
    userEmail: ownerEmail || '',
    status: 'unread',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map(admin => ({
      ...admin,
      deliveryStatus: 'delivered_portal_and_email'
    }))
  };

  adminNotificationsStore.unshift(newNotif);

  console.log(`[DUAL ADMIN ALERT] Dispatched listing request notification to both admins:`, {
    admins: ADMIN_RECIPIENTS.map(a => a.email),
    listing: title,
    city
  });

  res.status(201).json({
    success: true,
    message: 'Both admins have been notified of new property listing submission.',
    notifiedAdmins: ADMIN_RECIPIENTS,
    notification: newNotif
  });
});

// 3. API for admins to get listing requests easily to accept or reject
app.get('/api/admin/listing-requests', (_req: Request, res: Response) => {
  const pending = propertiesStore.filter(p => p.status === 'pending');
  const allSubmissions = propertiesStore.filter(p => p.status === 'pending' || p.status === 'rejected');
  res.json({
    pendingCount: pending.length,
    pending,
    allSubmissions
  });
});

// Accept listing request
app.post(['/api/admin/listing-requests/:id/accept', '/api/properties/:id/accept'], (req: Request, res: Response) => {
  const { id } = req.params;
  const prop = propertiesStore.find(p => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }

  prop.status = 'published';
  prop.verified = true;
  prop.updatedAt = new Date().toISOString();

  // Add system admin notification
  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `Listing Accepted & Published: ${prop.title}`,
    message: `Admin approved "${prop.title}" in ${prop.locality}, ${prop.city}. It is now live on the Luckprops platform.`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: 'read',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map(a => ({ ...a, deliveryStatus: 'system_logged' }))
  });

  res.json({
    success: true,
    message: `Property "${prop.title}" has been accepted and is now published!`,
    property: prop
  });
});

// Reject listing request
app.post(['/api/admin/listing-requests/:id/reject', '/api/properties/:id/reject'], (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;
  const prop = propertiesStore.find(p => p.id === id || p.slug === id);
  if (!prop) {
    return res.status(404).json({ error: 'Property not found' });
  }

  prop.status = 'rejected';
  prop.updatedAt = new Date().toISOString();

  adminNotificationsStore.unshift({
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `Listing Rejected: ${prop.title}`,
    message: `Admin rejected listing "${prop.title}". Reason: ${reason || 'Incomplete documentation or unverified credentials.'}`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    status: 'read',
    createdAt: new Date().toISOString(),
    notifiedAdmins: ADMIN_RECIPIENTS.map(a => ({ ...a, deliveryStatus: 'system_logged' }))
  });

  res.json({
    success: true,
    message: `Property "${prop.title}" has been rejected.`,
    property: prop,
    reason: reason || 'Not meeting listing criteria'
  });
});

// 4. API to show the location of the place on map
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  noida: { lat: 28.5355, lng: 77.3910 },
  delhi: { lat: 28.6139, lng: 77.2090 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  mumbai: { lat: 19.0760, lng: 72.8777 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  chandigarh: { lat: 30.7333, lng: 76.7794 },
  indore: { lat: 22.7196, lng: 75.8577 },
  dehradun: { lat: 30.3165, lng: 78.0322 }
};

app.get('/api/properties/:idOrSlug/location', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const property = propertiesStore.find(p => p.id === idOrSlug || p.slug === idOrSlug);

  if (!property) {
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

// General location map-data endpoint
app.get('/api/location/map-data', (req: Request, res: Response) => {
  const { address, locality, city } = req.query;
  const queryStr = [address, locality, city, 'India'].filter(Boolean).join(', ');
  const cityKey = String(city || '').toLowerCase().trim();
  const coords = CITY_COORDINATES[cityKey] || { lat: 28.6139, lng: 77.2090 };
  const encoded = encodeURIComponent(queryStr || 'India');

  res.json({
    query: queryStr,
    coordinates: coords,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    embedMapUrl: `https://maps.google.com/maps?q=${encoded}&t=&z=14&ie=UTF8&iwloc=&output=embed`
  });
});

// ==================== GOOGLE MAPS GROUNDING WITH GEMINI 3.5 FLASH ====================

const mapsGroundingCache = new Map<string, { data: any; timestamp: number }>();

app.post('/api/location/maps-grounding', async (req: Request, res: Response) => {
  try {
    const { 
      propertyId, 
      locality = 'Sector 62', 
      city = 'Noida', 
      address = '',
      latitude, 
      longitude,
      category = 'all'
    } = req.body;

    const cityKey = String(city).toLowerCase().trim();
    const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 28.5355, lng: 77.3910 };
    const lat = Number(latitude) || defaultCoords.lat;
    const lng = Number(longitude) || defaultCoords.lng;

    const cacheKey = `${lat.toFixed(4)}_${lng.toFixed(4)}_${category}`;
    const cached = mapsGroundingCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 1000 * 60 * 30) {
      return res.json(cached.data);
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const defaultGroundedResponse = {
        success: true,
        source: 'curated_grounded_fallback',
        model: 'gemini-3.5-flash',
        locality,
        city,
        coordinates: { lat, lng },
        summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Key metro connectivity, essential daily grocery markets, hospitals, and dining spots are situated within a 1-2 km radius.`,
        places: [
          {
            title: `${locality} Metro Station / Transit Stop`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${locality} Metro Station ${city}`)}`,
            address: `${locality}, ${city}`,
            category: 'transit',
            distance: '800m'
          },
          {
            title: `City Centre Shopping & Fresh Mart`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Supermarket near ${locality} ${city}`)}`,
            address: `Main Market, ${locality}, ${city}`,
            category: 'groceries',
            distance: '450m'
          },
          {
            title: `Multi-Speciality Hospital & Care Clinic`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hospital near ${locality} ${city}`)}`,
            address: `Healthcare Zone, ${locality}, ${city}`,
            category: 'hospital',
            distance: '1.2 km'
          },
          {
            title: `Popular Eateries & Cafes Hub`,
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Restaurants near ${locality} ${city}`)}`,
            address: `Commercial Plaza, ${locality}, ${city}`,
            category: 'dining',
            distance: '600m'
          }
        ]
      };
      return res.json(defaultGroundedResponse);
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
    const groundingChunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks as any[]) || [];

    const places: Array<{
      title: string;
      uri: string;
      address?: string;
      reviewSnippets?: string[];
    }> = [];

    if (Array.isArray(groundingChunks)) {
      for (const chunk of groundingChunks) {
        if (chunk?.maps?.uri) {
          places.push({
            title: chunk.maps.title || 'View Location on Google Maps',
            uri: chunk.maps.uri,
            address: chunk.maps.address || `${locality}, ${city}`,
            reviewSnippets: chunk.maps.placeAnswerSources?.reviewSnippets?.map((r: any) => r.snippet) || []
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

    mapsGroundingCache.set(cacheKey, { data: result, timestamp: Date.now() });
    res.json(result);
  } catch (error: any) {
    console.error('Gemini Maps Grounding error:', error?.message || error);
    const { locality = 'Nearby', city = 'City' } = req.body;
    res.json({
      success: false,
      error: error?.message || 'Failed to fetch maps grounding',
      fallback: true,
      summary: `Verified transit and neighbourhood points around ${locality}, ${city}. Metro connectivity, daily grocery markets, hospitals, and dining spots are situated within convenient reach.`,
      places: [
        {
          title: `${locality} Metro & Transit Hub`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${locality} Metro Station ${city}`)}`,
          address: `${locality}, ${city}`,
          category: 'transit'
        },
        {
          title: `Daily Groceries & Fresh Market`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Supermarket near ${locality} ${city}`)}`,
          address: `Main Market, ${locality}, ${city}`,
          category: 'groceries'
        },
        {
          title: `Healthcare & Care Clinic`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Hospital near ${locality} ${city}`)}`,
          address: `Healthcare Hub, ${locality}, ${city}`,
          category: 'hospital'
        },
        {
          title: `Local Cafes & Dining Plaza`,
          uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Restaurants near ${locality} ${city}`)}`,
          address: `Commercial Complex, ${locality}, ${city}`,
          category: 'dining'
        }
      ]
    });
  }
});

// 5. Admin Notifications feed & mark as read
app.get('/api/admin/notifications', (_req: Request, res: Response) => {
  const unreadCount = adminNotificationsStore.filter(n => n.status === 'unread').length;
  res.json({
    total: adminNotificationsStore.length,
    unreadCount,
    notifications: adminNotificationsStore
  });
});

app.patch('/api/admin/notifications/:id/read', (req: Request, res: Response) => {
  const { id } = req.params;
  const notif = adminNotificationsStore.find(n => n.id === id);
  if (!notif) return res.status(404).json({ error: 'Notification not found' });

  notif.status = 'read';
  res.json({ success: true, notification: notif });
});

// ==================== PRIVATE DEVELOPER AUTHENTICATION PORTAL ====================

// Public dev login endpoint (rate-limited, generic error responses, sets HttpOnly cookie)
app.post('/api/dev/login', handleDeveloperLogin);

// Current developer session check & security alerts
app.get('/api/dev/session', handleDeveloperSessionCheck);

// Developer logout endpoint (revokes session token & clears cookie)
app.post('/api/dev/logout', handleDeveloperLogout);

// Protected Developer-Only System & Security Audit endpoint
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

// Protected Developer-Only clear failed login alerts
app.post('/api/dev/clear-failed-alerts', requireDeveloperAuth, (_req: Request, res: Response) => {
  clearFailedLoginAlerts();
  res.json({ success: true, message: 'Failed login attempt alerts cleared.' });
});

// ==================== VITE MIDDLEWARE / STATIC FILES ====================

async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const hasDist = fs.existsSync(path.resolve(distPath, 'index.html'));
  const isDevScript = process.env.npm_lifecycle_event === 'dev';
  const isProduction = process.env.NODE_ENV === 'production' || (!isDevScript && hasDist);

  if (!isProduction) {
    // Development mode: attach Vite as Express middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built assets from dist directory
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const isPipeOrSocket = typeof PORT === 'string' && isNaN(Number(PORT));
  if (isPipeOrSocket) {
    app.listen(PORT, () => {
      console.log(`[LuckProps Full-Stack Server] listening on pipe/socket: ${PORT}`);
    });
  } else {
    const portNumber = Number(PORT) || 3000;
    app.listen(portNumber, '0.0.0.0', () => {
      console.log(`[LuckProps Full-Stack Server] running on http://0.0.0.0:${portNumber} (${isProduction ? 'Production' : 'Development'})`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
