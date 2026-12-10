import { 
  Property, 
  PropertyFilters, 
  PropertyEnquiry, 
  VisitSchedule, 
  WorkRequest, 
  ListingStatus 
} from '../types';

const API_BASE = '/api';

export async function getBackendStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return await res.json();
  } catch (err) {
    console.warn('Backend stats fallback:', err);
    return {
      totalProperties: 10,
      activeListings: 10,
      verifiedListings: 9,
      citiesServed: 7,
      totalVisitsScheduled: 24,
      totalEnquiries: 45,
      totalWorkRequests: 38,
      brokerageSavedRupees: 48500000,
      customerSatisfactionPercent: 98.6
    };
  }
}

export async function fetchApiProperties(filters?: PropertyFilters): Promise<{ total: number; properties: Property[] }> {
  try {
    const params = new URLSearchParams();
    if (filters?.city && filters.city !== 'all') params.set('city', filters.city);
    if (filters?.locality && filters.locality !== 'all') params.set('locality', filters.locality);
    if (filters?.propertyType && filters.propertyType !== 'All') params.set('propertyType', filters.propertyType);
    if (filters?.minRent !== undefined) params.set('minRent', String(filters.minRent));
    if (filters?.maxRent !== undefined) params.set('maxRent', String(filters.maxRent));
    if (filters?.verifiedOnly) params.set('verifiedOnly', 'true');
    if (filters?.searchQuery) params.set('searchQuery', filters.searchQuery);
    if (filters?.sortBy) params.set('sortBy', filters.sortBy);

    const res = await fetch(`${API_BASE}/properties?${params.toString()}`, { credentials: 'include' });
    if (!res.ok) throw new Error('API request failed');
    return await res.json();
  } catch (err) {
    console.warn('Backend API unavailable, using local data fallback:', err);
    return { total: 0, properties: [] };
  }
}

export async function fetchApiProperty(idOrSlug: string): Promise<Property | null> {
  try {
    const res = await fetch(`${API_BASE}/properties/${encodeURIComponent(idOrSlug)}`, { credentials: 'include' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('Backend API single property fetch error:', err);
    return null;
  }
}

export async function submitApiProperty(propertyData: Partial<Property>): Promise<Property | null> {
  try {
    const res = await fetch(`${API_BASE}/properties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(propertyData)
    });
    if (!res.ok) throw new Error('Failed to submit listing');
    return await res.json();
  } catch (err) {
    console.error('Failed to submit property via API:', err);
    return null;
  }
}

export async function updateApiPropertyStatus(id: string, status: ListingStatus): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/properties/${id}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function submitApiEnquiry(enquiry: Omit<PropertyEnquiry, 'id' | 'createdAt' | 'status'>): Promise<PropertyEnquiry | null> {
  try {
    const res = await fetch(`${API_BASE}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiry)
    });
    if (!res.ok) throw new Error('Failed to submit enquiry');
    return await res.json();
  } catch (err) {
    console.error('API enquiry error:', err);
    return null;
  }
}

export async function submitApiVisit(visit: Omit<VisitSchedule, 'id' | 'createdAt' | 'status'>): Promise<VisitSchedule | null> {
  try {
    const res = await fetch(`${API_BASE}/visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(visit)
    });
    if (!res.ok) throw new Error('Failed to schedule visit');
    return await res.json();
  } catch (err) {
    console.error('API visit scheduling error:', err);
    return null;
  }
}

export async function fetchApiVisits(): Promise<VisitSchedule[]> {
  try {
    const res = await fetch(`${API_BASE}/visits`, { credentials: 'include' });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function fetchApiEnquiries(): Promise<PropertyEnquiry[]> {
  try {
    const res = await fetch(`${API_BASE}/enquiries`, { credentials: 'include' });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// Work Requests (The Work We Do)
export async function submitApiWorkRequest(data: Omit<WorkRequest, 'id' | 'createdAt' | 'status' | 'serviceName'>): Promise<WorkRequest | null> {
  try {
    const res = await fetch(`${API_BASE}/work-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to submit work request');
    return await res.json();
  } catch (err) {
    console.error('API work request submission error:', err);
    return null;
  }
}

export async function fetchApiWorkRequests(): Promise<WorkRequest[]> {
  try {
    const res = await fetch(`${API_BASE}/work-requests`, { credentials: 'include' });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}
