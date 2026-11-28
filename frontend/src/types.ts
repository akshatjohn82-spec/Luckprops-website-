export type PropertyType = 'PG' | 'Flat' | 'Room' | 'Apartment' | 'Independent House' | 'Commercial';

export type FurnishingStatus = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';

export type AvailabilityStatus = 'Immediate' | 'Within 15 Days' | 'Within 30 Days' | 'After 30 Days';

export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'published';

export type UserRole = 'renter' | 'owner' | 'admin' | 'dev';

export interface LocationHierarchy {
  stateId: string;
  stateName: string;
  cities: {
    cityId: string;
    cityName: string;
    isPopular?: boolean;
    image?: string;
    localities: string[];
  }[];
}

export interface Amenity {
  id: string;
  name: string;
  icon: string;
  category: 'essential' | 'comfort' | 'lifestyle' | 'safety' | 'pg_special';
}

export interface PropertyImage {
  id: string;
  url: string;
  caption?: string;
  isCover: boolean;
}

export interface NearbyPlace {
  category: 'Metro' | 'Bus' | 'College' | 'Hospital' | 'Market' | 'Office' | 'Restaurant';
  name: string;
  distance: string; // e.g. "400m", "1.2 km"
  travelTime: string; // e.g. "5 mins walk", "8 mins drive"
}

export interface PropertyOwner {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'Owner' | 'Verified Agent' | 'Property Manager';
  verified: boolean;
  memberSince: string;
  responseTime: string;
  avatar?: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  bhk: string; // e.g., "1 BHK", "2 BHK", "3 BHK", "Private Room", "Double Sharing"
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  floor: number;
  totalFloors: number;
  furnishing: FurnishingStatus;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceCharges?: number;
  brokerage: number; // 0 for direct owner listing
  availableFrom: string; // e.g. "Immediate" or "2026-09-15"
  availabilityStatus: AvailabilityStatus;
  
  // Location
  country: string;
  state: string;
  city: string;
  locality: string;
  pincode: string;
  address: string;
  landmark?: string;
  coordinates: {
    lat: number;
    lng: number;
  };

  // Attributes
  propertyAgeYears?: number;
  facing?: 'North' | 'South' | 'East' | 'West' | 'North-East';
  parking: 'Covered' | 'Open' | 'None' | 'Bike Only';
  preferredTenants: 'All' | 'Family' | 'Bachelors' | 'Girls Only' | 'Boys Only' | 'Working Professionals';
  foodIncluded?: boolean; // relevant for PGs
  gateClosingTime?: string; // for PGs
  
  // Media & Badges
  images: PropertyImage[];
  amenities: string[]; // amenity IDs
  verified: boolean;
  featured: boolean;
  status: ListingStatus;
  viewsCount: number;
  
  // Nearby & Owner
  nearbyPlaces: NearbyPlace[];
  owner: PropertyOwner;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyFilters {
  searchQuery?: string;
  city?: string;
  locality?: string;
  propertyType?: PropertyType | 'All';
  minRent?: number;
  maxRent?: number;
  bhk?: string[];
  furnishing?: FurnishingStatus[];
  verifiedOnly?: boolean;
  amenities?: string[];
  availability?: AvailabilityStatus[];
  sortBy?: 'recommended' | 'price_asc' | 'price_desc' | 'newest' | 'area_desc';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  city?: string;
  savedPropertyIds: string[];
}

export interface PropertyEnquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  moveInDate?: string;
  tenantsCount?: number;
  message: string;
  status: 'new' | 'contacted' | 'scheduled' | 'closed';
  createdAt: string;
}

export interface VisitSchedule {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyCity: string;
  propertyImage: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  preferredDate: string;
  preferredTimeSlot: string; // e.g. "10:00 AM - 11:00 AM"
  status: 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export type WorkServiceType = 
  | 'physical_verification'
  | 'rental_agreement'
  | 'assisted_visit'
  | 'tenant_background_check'
  | 'owner_property_management'
  | 'deposit_escrow'
  | 'deep_cleaning_movers';

export interface WorkRequest {
  id: string;
  serviceType: WorkServiceType;
  serviceName: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  locality?: string;
  userType: 'tenant' | 'landlord' | 'corporate';
  preferredDate?: string;
  propertyAddressOrId?: string;
  details?: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface AdminNotification {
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
}

