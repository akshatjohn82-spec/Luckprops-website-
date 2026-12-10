import { Property, PropertyFilters, PropertyEnquiry, VisitSchedule, ListingStatus, AdminNotification } from '../types';
import { SEED_PROPERTIES } from './properties';

const PROPERTIES_KEY = 'luckprops_properties_v3';
const DELETED_IDS_KEY = 'luckprops_deleted_ids_v3';
const FAVORITES_KEY = 'luckprops_favorites_v3';
const ENQUIRIES_KEY = 'luckprops_enquiries_v3';
const VISITS_KEY = 'luckprops_visits_v3';
const ADMIN_NOTIFICATIONS_KEY = 'luckprops_admin_notifications_v1';

const EXCLUDED_CITIES = ['jaipur', 'lucknow', 'hyderabad', 'pune', 'chennai', 'mumbai', 'indore', 'dehradun', 'dehradhun'];

export const getDeletedPropertyIds = (): string[] => {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

// Initial loader
export const getStoredProperties = (): Property[] => {
  try {
    const deletedIds = getDeletedPropertyIds();
    const raw = localStorage.getItem(PROPERTIES_KEY);
    if (!raw) {
      const initial = SEED_PROPERTIES.filter(p => !deletedIds.includes(p.id) && !EXCLUDED_CITIES.includes((p.city || '').toLowerCase().trim()));
      localStorage.setItem(PROPERTIES_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Clean any previously cached excluded cities and deleted ids
      const sanitized = parsed.filter(p => 
        !deletedIds.includes(p.id) && 
        !EXCLUDED_CITIES.includes((p.city || '').toLowerCase().trim())
      );
      
      // Ensure Kolkata and latest non-deleted seeds are included
      const missingSeeds = SEED_PROPERTIES.filter(seed => 
        !deletedIds.includes(seed.id) &&
        !EXCLUDED_CITIES.includes((seed.city || '').toLowerCase().trim()) &&
        !sanitized.some(p => p.id === seed.id)
      );
      const merged = [...sanitized, ...missingSeeds];
      localStorage.setItem(PROPERTIES_KEY, JSON.stringify(merged));
      return merged;
    }
    return SEED_PROPERTIES.filter(p => !deletedIds.includes(p.id));
  } catch {
    return SEED_PROPERTIES;
  }
};

export const saveProperties = (properties: Property[]): void => {
  try {
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(properties));
  } catch (err) {
    console.error('Failed to save properties to localStorage', err);
  }
};

// Filter and search engine
export const queryProperties = (filters?: PropertyFilters, includePending: boolean = false): Property[] => {
  let all = getStoredProperties();

  if (!includePending) {
    all = all.filter(p => p.status === 'approved' || p.status === 'published');
  }

  if (!filters) return all;

  return all.filter(prop => {
    // City filter
    if (filters.city && filters.city !== 'all') {
      const targetCity = filters.city.toLowerCase().trim();
      const propCity = prop.city.toLowerCase();
      if (!propCity.includes(targetCity) && !targetCity.includes(propCity)) {
        return false;
      }
    }

    // Locality filter
    if (filters.locality && filters.locality !== 'all') {
      const targetLocality = filters.locality.toLowerCase().trim();
      if (!prop.locality.toLowerCase().includes(targetLocality)) {
        return false;
      }
    }

    // Property Type filter
    if (filters.propertyType && filters.propertyType !== 'All') {
      if (prop.propertyType !== filters.propertyType) {
        return false;
      }
    }

    // Rent min / max
    if (filters.minRent !== undefined && prop.monthlyRent < filters.minRent) {
      return false;
    }
    if (filters.maxRent !== undefined && prop.monthlyRent > filters.maxRent) {
      return false;
    }

    // BHK / Room configuration
    if (filters.bhk && filters.bhk.length > 0) {
      const match = filters.bhk.some(b => {
        if (b === '4+ BHK') {
          return prop.bhk.includes('4') || prop.bedrooms >= 4;
        }
        return prop.bhk.toLowerCase().includes(b.toLowerCase());
      });
      if (!match) return false;
    }

    // Furnishing
    if (filters.furnishing && filters.furnishing.length > 0) {
      if (!filters.furnishing.includes(prop.furnishing)) {
        return false;
      }
    }

    // Verified Only
    if (filters.verifiedOnly && !prop.verified) {
      return false;
    }

    // Amenities
    if (filters.amenities && filters.amenities.length > 0) {
      const hasAll = filters.amenities.every(a => prop.amenities.includes(a));
      if (!hasAll) return false;
    }

    // Availability
    if (filters.availability && filters.availability.length > 0) {
      if (!filters.availability.includes(prop.availabilityStatus)) {
        return false;
      }
    }

    // Text Search query
    if (filters.searchQuery && filters.searchQuery.trim().length > 0) {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchTitle = prop.title.toLowerCase().includes(q);
      const matchCity = prop.city.toLowerCase().includes(q);
      const matchLocality = prop.locality.toLowerCase().includes(q);
      const matchState = prop.state.toLowerCase().includes(q);
      const matchAddress = prop.address.toLowerCase().includes(q);
      const matchType = prop.propertyType.toLowerCase().includes(q);
      const matchBhk = prop.bhk.toLowerCase().includes(q);
      if (!matchTitle && !matchCity && !matchLocality && !matchState && !matchAddress && !matchType && !matchBhk) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    switch (filters.sortBy) {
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
        // Featured and verified first, then newest
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.verified !== b.verified) return a.verified ? -1 : 1;
        return b.viewsCount - a.viewsCount;
    }
  });
};

export const getPropertyBySlug = (slug: string): Property | undefined => {
  const all = getStoredProperties();
  return all.find(p => p.slug === slug || p.id === slug);
};

export const getPropertyById = (id: string): Property | undefined => {
  const all = getStoredProperties();
  return all.find(p => p.id === id);
};

// Increment view count
export const incrementPropertyView = (id: string): void => {
  const all = getStoredProperties();
  const updated = all.map(p => p.id === id ? { ...p, viewsCount: (p.viewsCount || 0) + 1 } : p);
  saveProperties(updated);
};

// Add new property from listing wizard
export const addProperty = (newProperty: Omit<Property, 'id' | 'slug' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'status'>): Property => {
  const all = getStoredProperties();
  const id = `prop-${Date.now()}`;
  const slug = `${newProperty.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${newProperty.locality.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${newProperty.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`.substring(0, 70);

  const fullProperty: Property = {
    ...newProperty,
    id,
    slug,
    status: 'pending', // Submissions require admin verification
    viewsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const updated = [fullProperty, ...all];
  saveProperties(updated);
  notifyAdminListingRequest(fullProperty);
  return fullProperty;
};

// Admin status updates
export const updatePropertyStatus = (id: string, status: ListingStatus): boolean => {
  const all = getStoredProperties();
  const index = all.findIndex(p => p.id === id);
  if (index === -1) return false;

  all[index] = { ...all[index], status, updatedAt: new Date().toISOString() };
  saveProperties(all);
  return true;
};

export const togglePropertyVerified = (id: string): boolean => {
  const all = getStoredProperties();
  const index = all.findIndex(p => p.id === id);
  if (index === -1) return false;

  all[index] = { ...all[index], verified: !all[index].verified, updatedAt: new Date().toISOString() };
  saveProperties(all);
  return true;
};

export const togglePropertyFeatured = (id: string): boolean => {
  const all = getStoredProperties();
  const index = all.findIndex(p => p.id === id);
  if (index === -1) return false;

  all[index] = { ...all[index], featured: !all[index].featured, updatedAt: new Date().toISOString() };
  saveProperties(all);
  return true;
};

export const deleteProperty = (id: string): boolean => {
  const deletedIds = getDeletedPropertyIds();
  if (!deletedIds.includes(id)) {
    deletedIds.push(id);
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(deletedIds));
  }
  const all = getStoredProperties();
  const filtered = all.filter(p => p.id !== id);
  saveProperties(filtered);
  
  // Call server delete endpoint if available
  fetch(`/api/properties/${id}`, { method: 'DELETE' }).catch(() => {});
  return true;
};

// Favorites
export const getFavoriteIds = (): string[] => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : ['prop-1', 'prop-2'];
  } catch {
    return ['prop-1', 'prop-2'];
  }
};

export const toggleFavoriteId = (id: string): boolean => {
  const current = getFavoriteIds();
  let updated: string[];
  let isNowFavorite = false;
  if (current.includes(id)) {
    updated = current.filter(x => x !== id);
    isNowFavorite = false;
  } else {
    updated = [...current, id];
    isNowFavorite = true;
  }
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return isNowFavorite;
};

// Enquiries
export const getStoredEnquiries = (): PropertyEnquiry[] => {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    if (!raw) {
      const demo: PropertyEnquiry[] = [
        {
          id: 'enq-1',
          propertyId: 'prop-1',
          propertyTitle: 'Modern 2 BHK Sunlit High-Rise Apartment',
          propertyLocation: 'Sector 62, Noida',
          userName: 'Arjun Kapoor',
          userEmail: 'arjun.kapoor@techcorp.in',
          userPhone: '+91 98110 99421',
          moveInDate: '2026-09-18',
          tenantsCount: 2,
          message: 'Hi, I am looking to move in with my colleague next week. Can we do a physical walk-through this Saturday?',
          status: 'new',
          createdAt: '2026-09-08T11:20:00Z'
        }
      ];
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(demo));
      return demo;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const submitPropertyEnquiry = (enquiry: Omit<PropertyEnquiry, 'id' | 'createdAt' | 'status'>): PropertyEnquiry => {
  const all = getStoredEnquiries();
  const created: PropertyEnquiry = {
    ...enquiry,
    id: `enq-${Date.now()}`,
    status: 'new',
    createdAt: new Date().toISOString()
  };
  const updated = [created, ...all];
  localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(updated));
  notifyAdminInterest({
    propertyId: enquiry.propertyId,
    propertyTitle: enquiry.propertyTitle,
    userName: enquiry.userName,
    userPhone: enquiry.userPhone,
    userEmail: enquiry.userEmail,
    message: enquiry.message,
    type: 'inquiry'
  });
  return created;
};

// Scheduled Visits
export const getStoredVisits = (): VisitSchedule[] => {
  try {
    const raw = localStorage.getItem(VISITS_KEY);
    if (!raw) {
      const demo: VisitSchedule[] = [
        {
          id: 'vis-1',
          propertyId: 'prop-2',
          propertyTitle: 'The Haven — Premium Boutique PG with Meals',
          propertyCity: 'Bangalore',
          propertyImage: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=400&q=80',
          userName: 'Rhea Sen',
          userEmail: 'rhea.sen@gmail.com',
          userPhone: '+91 97110 55420',
          preferredDate: '2026-09-15',
          preferredTimeSlot: '04:00 PM - 05:00 PM',
          status: 'confirmed',
          createdAt: '2026-09-07T14:30:00Z'
        }
      ];
      localStorage.setItem(VISITS_KEY, JSON.stringify(demo));
      return demo;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const createVisitSchedule = (visit: Omit<VisitSchedule, 'id' | 'createdAt' | 'status'>): VisitSchedule => {
  const all = getStoredVisits();
  const created: VisitSchedule = {
    ...visit,
    id: `vis-${Date.now()}`,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  const updated = [created, ...all];
  localStorage.setItem(VISITS_KEY, JSON.stringify(updated));
  notifyAdminInterest({
    propertyId: visit.propertyId,
    propertyTitle: visit.propertyTitle,
    userName: visit.userName,
    userPhone: visit.userPhone,
    userEmail: visit.userEmail,
    message: `Physical tour booked for ${visit.preferredDate} (${visit.preferredTimeSlot})`,
    type: 'visit'
  });
  return created;
};

export const updateVisitStatus = (id: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled'): boolean => {
  const all = getStoredVisits();
  const index = all.findIndex(v => v.id === id);
  if (index === -1) return false;
  all[index] = { ...all[index], status };
  localStorage.setItem(VISITS_KEY, JSON.stringify(all));
  return true;
};

// Admin Notifications
export const getAdminNotifications = (): AdminNotification[] => {
  try {
    const raw = localStorage.getItem(ADMIN_NOTIFICATIONS_KEY);
    if (!raw) {
      const initial: AdminNotification[] = [
        {
          id: 'notif-1',
          type: 'interest',
          title: 'New Property Inquiry Received',
          message: 'Arjun Kapoor is interested in "Modern 2 BHK Sunlit High-Rise Apartment" (Noida).',
          propertyId: 'prop-1',
          propertyTitle: 'Modern 2 BHK Sunlit High-Rise Apartment',
          userName: 'Arjun Kapoor',
          userPhone: '+91 98110 99421',
          userEmail: 'arjun.kapoor@techcorp.in',
          status: 'unread',
          createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
        },
        {
          id: 'notif-2',
          type: 'listing_request',
          title: 'New Property Listing Submission',
          message: 'Owner submitted listing for verification. Needs Admin approval or rejection.',
          propertyId: 'prop-4',
          propertyTitle: 'Urban Oasis Studio with Balcony & Kitchenette',
          userName: 'Suresh Menon',
          userPhone: '+91 98201 11234',
          status: 'unread',
          createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
        }
      ];
      localStorage.setItem(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const markAdminNotificationRead = (id: string): void => {
  const notifs = getAdminNotifications();
  const updated = notifs.map(n => n.id === id ? { ...n, status: 'read' as const } : n);
  localStorage.setItem(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(updated));
};

export const notifyAdminInterest = (data: {
  propertyId: string;
  propertyTitle: string;
  userName: string;
  userPhone: string;
  userEmail?: string;
  message?: string;
  type?: 'inquiry' | 'visit' | 'call';
}): AdminNotification => {
  const notifs = getAdminNotifications();
  const newNotif: AdminNotification = {
    id: `notif-${Date.now()}`,
    type: data.type === 'visit' ? 'visit_request' : 'interest',
    title: `Interested User: ${data.userName}`,
    message: `${data.userName} (${data.userPhone}) showed interest in "${data.propertyTitle}". Message: ${data.message || 'Direct inquiry'}`,
    propertyId: data.propertyId,
    propertyTitle: data.propertyTitle,
    userName: data.userName,
    userPhone: data.userPhone,
    userEmail: data.userEmail,
    status: 'unread',
    createdAt: new Date().toISOString()
  };
  const updated = [newNotif, ...notifs];
  localStorage.setItem(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(updated));

  // Sync to server dual-admin notification API
  fetch('/api/admin/notify-interest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).catch(() => {});

  return newNotif;
};

export const notifyAdminListingRequest = (property: Property): AdminNotification => {
  const notifs = getAdminNotifications();
  const newNotif: AdminNotification = {
    id: `notif-${Date.now()}`,
    type: 'listing_request',
    title: `Listing Submission: ${property.title}`,
    message: `Owner ${property.owner.name} (${property.owner.phone}) submitted a new property in ${property.locality}, ${property.city} for ₹${property.monthlyRent}/mo. Action: Review & Accept/Reject.`,
    propertyId: property.id,
    propertyTitle: property.title,
    userName: property.owner.name,
    userPhone: property.owner.phone,
    userEmail: property.owner.email,
    status: 'unread',
    createdAt: new Date().toISOString()
  };
  const updated = [newNotif, ...notifs];
  localStorage.setItem(ADMIN_NOTIFICATIONS_KEY, JSON.stringify(updated));

  // Sync to server listing notification API
  fetch('/api/admin/notify-listing-request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      propertyId: property.id,
      title: property.title,
      city: property.city,
      locality: property.locality,
      rent: property.monthlyRent,
      ownerName: property.owner.name,
      ownerPhone: property.owner.phone
    })
  }).catch(() => {});

  return newNotif;
};

// Aliases and query helpers
export const getAllProperties = (): Property[] => getStoredProperties();
export const getAllEnquiries = (): PropertyEnquiry[] => getStoredEnquiries();
export const getAllVisitSchedules = (): VisitSchedule[] => getStoredVisits();

export const getFavoriteProperties = (): Property[] => {
  const favIds = getFavoriteIds();
  const all = getStoredProperties();
  return all.filter(p => favIds.includes(p.id));
};


