import React, { useState } from 'react';
import { Property, PropertyType, FurnishingStatus, AvailabilityStatus, PropertyImage } from '../types';
import { addProperty } from '../data/db';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MASTER_AMENITIES } from '../data/amenities';
import { getAllCities, getLocalitiesForCity } from '../data/locations';
import { PropertyCard } from '../components/property/PropertyCard';
import { 
  Building2, 
  MapPin, 
  FileText, 
  IndianRupee, 
  Sparkles, 
  Image as ImageIcon, 
  UserCheck, 
  Eye, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Upload, 
  Plus, 
  Trash2, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface ListPropertyViewProps {
  navigate: (path: string) => void;
  onSubmittedSuccess: (property: Property) => void;
}

export const ListPropertyView: React.FC<ListPropertyViewProps> = ({
  navigate,
  onSubmittedSuccess
}) => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 8;

  // Form State
  const [propertyType, setPropertyType] = useState<PropertyType>('Flat');
  const [bhk, setBhk] = useState('2 BHK');
  
  // Location
  const [country] = useState('India');
  const [city, setCity] = useState('Noida');
  const [state, setState] = useState('Delhi NCR');
  const [locality, setLocality] = useState('Sector 62');
  const [pincode, setPincode] = useState('201309');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');

  // Property Details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [areaSqFt, setAreaSqFt] = useState(1100);
  const [floor, setFloor] = useState(4);
  const [totalFloors, setTotalFloors] = useState(14);
  const [furnishing, setFurnishing] = useState<FurnishingStatus>('Semi-Furnished');
  const [propertyAgeYears, setPropertyAgeYears] = useState(2);
  const [parking, setParking] = useState<'Covered' | 'Open' | 'None' | 'Bike Only'>('Covered');
  const [facing, setFacing] = useState<'North' | 'South' | 'East' | 'West' | 'North-East'>('East');
  const [preferredTenants, setPreferredTenants] = useState<'All' | 'Family' | 'Bachelors' | 'Girls Only' | 'Boys Only' | 'Working Professionals'>('All');

  // Pricing
  const [monthlyRent, setMonthlyRent] = useState(22000);
  const [securityDeposit, setSecurityDeposit] = useState(44000);
  const [maintenanceCharges, setMaintenanceCharges] = useState(2000);
  const [brokerage, setBrokerage] = useState(0);
  const [availableFrom, setAvailableFrom] = useState('Immediate');
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>('Immediate');

  // Amenities
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'wifi', 'ac', 'power_backup', 'lift', 'security', 'parking', 'balcony', 'modular_kitchen'
  ]);

  // Images
  const [images, setImages] = useState<PropertyImage[]>([
    {
      id: 'img-new-1',
      url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      caption: 'Main Living Room',
      isCover: true
    },
    {
      id: 'img-new-2',
      url: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
      caption: 'Master Bedroom',
      isCover: false
    }
  ]);
  const [customImageUrl, setCustomImageUrl] = useState('');

  // Owner Info
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [ownerPhone, setOwnerPhone] = useState(user?.phone || '+91 ');
  const [ownerEmail, setOwnerEmail] = useState(user?.email || '');
  const [ownerRole, setOwnerRole] = useState<'Owner' | 'Verified Agent' | 'Property Manager'>('Owner');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedProperty, setSubmittedProperty] = useState<Property | null>(null);

  const cities = getAllCities();
  const availableLocalities = getLocalitiesForCity(city);

  const toggleAmenity = (id: string) => {
    setSelectedAmenities(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleAddImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl) return;
    const newImg: PropertyImage = {
      id: `img-${Date.now()}`,
      url: customImageUrl,
      caption: 'Property Photo',
      isCover: images.length === 0
    };
    setImages(prev => [...prev, newImg]);
    setCustomImageUrl('');
  };

  const setCoverImage = (index: number) => {
    setImages(prev => prev.map((img, i) => ({ ...img, isCover: i === index })));
  };

  const removeImage = (index: number) => {
    if (images.length <= 1) {
      showToast('At least one image is required', '', 'warning');
      return;
    }
    setImages(prev => {
      const filtered = prev.filter((_, i) => i !== index);
      if (!filtered.some(img => img.isCover) && filtered[0]) {
        filtered[0].isCover = true;
      }
      return filtered;
    });
  };

  // Construct preview property object
  const previewProperty: Property = {
    id: 'preview-temp-id',
    slug: 'preview-property',
    title: title || `${bhk} ${propertyType} in ${locality}, ${city}`,
    description: description || 'Spacious, well ventilated rental space situated in a prime Indian locality with immediate access to transport and utilities.',
    propertyType,
    bhk,
    bedrooms: Number(bedrooms),
    bathrooms: Number(bathrooms),
    areaSqFt: Number(areaSqFt),
    floor: Number(floor),
    totalFloors: Number(totalFloors),
    furnishing,
    monthlyRent: Number(monthlyRent),
    securityDeposit: Number(securityDeposit),
    maintenanceCharges: Number(maintenanceCharges),
    brokerage: Number(brokerage),
    availableFrom,
    availabilityStatus,
    country,
    state,
    city,
    locality,
    pincode,
    address: address || `${locality}, ${city}`,
    landmark,
    coordinates: { lat: 28.5355, lng: 77.3910 },
    propertyAgeYears: Number(propertyAgeYears),
    facing,
    parking,
    preferredTenants,
    images,
    amenities: selectedAmenities,
    verified: false,
    featured: false,
    status: 'pending',
    viewsCount: 0,
    nearbyPlaces: [
      { category: 'Metro', name: `${city} Central Metro Station`, distance: '800m', travelTime: '8 mins walk' },
      { category: 'Market', name: `${locality} Local Market`, distance: '300m', travelTime: '3 mins walk' }
    ],
    owner: {
      id: user?.id || 'own-custom',
      name: ownerName || 'Property Host',
      phone: ownerPhone || '+91 98000 00000',
      email: ownerEmail || 'owner@luckprop.in',
      role: ownerRole,
      verified: true,
      memberSince: 'Today',
      responseTime: 'Under 15 mins'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const handleFinalSubmit = () => {
    setIsSubmitting(true);
    try {
      const created = addProperty({
        title: previewProperty.title,
        description: previewProperty.description,
        propertyType,
        bhk,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        areaSqFt: Number(areaSqFt),
        floor: Number(floor),
        totalFloors: Number(totalFloors),
        furnishing,
        monthlyRent: Number(monthlyRent),
        securityDeposit: Number(securityDeposit),
        maintenanceCharges: Number(maintenanceCharges),
        brokerage: Number(brokerage),
        availableFrom,
        availabilityStatus,
        country,
        state,
        city,
        locality,
        pincode,
        address: address || `${locality}, ${city}`,
        landmark,
        coordinates: { lat: 28.5355, lng: 77.3910 },
        propertyAgeYears: Number(propertyAgeYears),
        facing,
        parking,
        preferredTenants,
        images,
        amenities: selectedAmenities,
        verified: false,
        featured: false,
        nearbyPlaces: previewProperty.nearbyPlaces,
        owner: previewProperty.owner
      });

      setSubmittedProperty(created);
      onSubmittedSuccess(created);
      showToast(
        'Property Submitted For Approval!',
        'LuckProp verification team will audit and activate your listing within 24 hours.',
        'success'
      );
    } catch (err) {
      showToast('Error submitting listing', 'Please try again', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sign In Required Gate for Unauthenticated Users
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6 animate-in fade-in duration-200">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-[#0F3D2E] dark:bg-emerald-950/70 dark:text-emerald-300 dark:border dark:border-emerald-800/60 flex items-center justify-center mx-auto shadow-sm">
          <Building2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-[#0F3D2E] dark:bg-emerald-950/70 dark:text-emerald-300 dark:border dark:border-emerald-800/60 text-xs font-bold uppercase tracking-wider">
            Owner & Landlord Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50">
            Sign In to List Your Property on Luckprops
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto">
            Join thousands of genuine homeowners and property managers across India. Enjoy direct verified tenant leads, transparent listing, and rapid admin review.
          </p>
        </div>

        {/* 3 Value Points */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <div className="p-4 rounded-xl bg-white border border-zinc-200 dark:bg-[#111915] dark:border-zinc-800 space-y-1 shadow-2xs">
            <div className="text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Direct Listing</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Keep 100% of your rent with direct verified tenants.</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-zinc-200 dark:bg-[#111915] dark:border-zinc-800 space-y-1 shadow-2xs">
            <div className="text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Direct Lead Alerts</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Instant notifications whenever a tenant inquires.</p>
          </div>
          <div className="p-4 rounded-xl bg-white border border-zinc-200 dark:bg-[#111915] dark:border-zinc-800 space-y-1 shadow-2xs">
            <div className="text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Support Desk</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Call +91 99101 3875 for priority verification assistance.</p>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuthModal('owner')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            <span>Sign In / Create Account to List</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-[#17211C] text-xs font-semibold transition-colors cursor-pointer"
          >
            Explore Rental Properties
          </button>
        </div>
      </div>
    );
  }

  if (submittedProperty) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border dark:border-emerald-800/60 rounded-full flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/70 dark:border-emerald-800/60">
            Pending Admin Verification
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50">
            Your Property Has Been Submitted!
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
            Thank you, <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ownerName}</span>. Your listing for <span className="font-semibold text-zinc-900 dark:text-zinc-100">{submittedProperty.title}</span> has entered the moderation queue.
          </p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-zinc-200 dark:bg-[#111915] dark:border-zinc-800 text-left max-w-md mx-auto shadow-2xs space-y-2 text-xs">
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400">Listing ID</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">{submittedProperty.id}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400">Location</span>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{submittedProperty.locality}, {submittedProperty.city}</span>
          </div>
          <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <span className="text-zinc-500 dark:text-zinc-400">Monthly Rent</span>
            <span className="font-bold text-emerald-900 dark:text-emerald-300">₹{submittedProperty.monthlyRent.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 dark:text-zinc-400">Approval Workflow</span>
            <span className="font-semibold text-amber-700 dark:text-amber-300">Pending Review</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            onClick={() => navigate('/admin')}
            className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 text-xs font-semibold shadow-xs cursor-pointer"
          >
            Review In Admin Dashboard
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 dark:border-zinc-700 dark:bg-[#17211C] dark:hover:bg-[#1D2A24] dark:text-zinc-200 text-xs font-semibold cursor-pointer"
          >
            Go to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
          Owner & Agent Hub
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
          List Your Property on LuckProp
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto">
          Connect with lakhs of verified tenants across India with transparent, direct owner listing.
        </p>
      </div>

      {/* Wizard Progress Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 dark:bg-[#111915] dark:border-zinc-800 p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-2">
          <span>Step {currentStep} of {totalSteps}: {
            currentStep === 1 ? 'Property Type' :
            currentStep === 2 ? 'Location' :
            currentStep === 3 ? 'Property Details' :
            currentStep === 4 ? 'Pricing' :
            currentStep === 5 ? 'Amenities' :
            currentStep === 6 ? 'Images' :
            currentStep === 7 ? 'Owner Info' : 'Live Preview'
          }</span>
          <span className="text-[#0F3D2E] dark:text-emerald-400">{Math.round((currentStep / totalSteps) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F3D2E] dark:bg-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Form Container */}
      <div className="bg-white rounded-2xl border border-zinc-200/90 dark:bg-[#111915] dark:border-zinc-800 p-6 sm:p-8 shadow-sm">
        
        {/* STEP 1: PROPERTY TYPE */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">What kind of property are you listing?</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Select the primary category that describes this rental space.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(['PG', 'Flat', 'Apartment', 'Room', 'Independent House', 'Commercial'] as PropertyType[]).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPropertyType(t)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    propertyType === t
                      ? 'border-[#0F3D2E] bg-emerald-50/60 ring-1 ring-[#0F3D2E] text-zinc-950 font-bold dark:border-emerald-500 dark:bg-emerald-950/60 dark:ring-emerald-500 dark:text-zinc-50'
                      : 'border-zinc-200 hover:border-zinc-300 text-zinc-700 dark:border-zinc-800 dark:bg-[#17211C]/70 dark:hover:border-zinc-600 dark:text-zinc-200'
                  }`}
                >
                  <Building2 className={`w-5 h-5 mb-2 ${propertyType === t ? 'text-[#0F3D2E] dark:text-emerald-400' : 'text-zinc-400 dark:text-zinc-500'}`} />
                  <p className="text-sm font-semibold">{t}</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-normal mt-0.5">
                    {t === 'PG' ? 'Co-living or paying guest' :
                     t === 'Flat' ? 'Independent flat or floor' :
                     t === 'Apartment' ? 'Gated society high-rise' :
                     t === 'Room' ? 'Private single room' :
                     t === 'Independent House' ? 'Bungalow or Villa' : 'Office or Retail'}
                  </p>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Room / BHK Configuration
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['1 RK', '1 BHK', '2 BHK', '3 BHK', '4+ BHK', 'Private Room', 'Double Sharing', 'Commercial'].map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBhk(b)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      bhk === b
                        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] dark:bg-emerald-500 dark:text-zinc-950 dark:border-emerald-500'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:bg-[#17211C] dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-[#1D2A24]'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: LOCATION */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Where is your property located?</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Accurate pin-code and locality helps verified tenants reach you.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">State / Region</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="e.g. Karnataka, Delhi NCR, Gujarat"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 cursor-pointer"
                >
                  {cities.map(c => (
                    <option key={c.cityId} value={c.cityName}>{c.cityName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Locality / Sector *</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="e.g. Sector 62, Koramangala 4th Block, Salt Lake"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Pincode *</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="e.g. 201309"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Complete Building Address *</label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500 resize-none"
                placeholder="Tower 3, Flat 904, Stellar Greens Society, Near Electronic City Metro"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Landmark (Optional)</label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                placeholder="Opposite Fortis Hospital or Behind Starbucks"
              />
            </div>
          </div>
        )}

        {/* STEP 3: PROPERTY DETAILS */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Property Details & Specifications</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Key physical specifications for prospective tenants.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Listing Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                placeholder="e.g. Modern Sunlit 2 BHK Flat with Balcony in Sector 62"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Property Description *</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500 resize-none"
                placeholder="Describe the lifestyle, sunlight, modular kitchen, society amenities, and nearby metro station..."
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Bedrooms</label>
                <input
                  type="number"
                  min="0"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Bathrooms</label>
                <input
                  type="number"
                  min="1"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Area (sq.ft)</label>
                <input
                  type="number"
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Property Age (Yrs)</label>
                <input
                  type="number"
                  min="0"
                  value={propertyAgeYears}
                  onChange={(e) => setPropertyAgeYears(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Furnishing Status</label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value as FurnishingStatus)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 cursor-pointer"
                >
                  <option value="Furnished">Fully Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Floor Level</label>
                <input
                  type="number"
                  value={floor}
                  onChange={(e) => setFloor(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Total Floors in Block</label>
                <input
                  type="number"
                  value={totalFloors}
                  onChange={(e) => setTotalFloors(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PRICING */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Pricing & Financial Terms</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Clear financial expectations in Indian Rupees (₹).</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Monthly Rent (₹) *</label>
                <input
                  type="number"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Security Deposit (₹) *</label>
                <input
                  type="number"
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Monthly Maintenance (₹)</label>
                <input
                  type="number"
                  value={maintenanceCharges}
                  onChange={(e) => setMaintenanceCharges(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Commission / Fee (₹, 0 for Direct Owner)</label>
                <input
                  type="number"
                  value={brokerage}
                  onChange={(e) => setBrokerage(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Available From</label>
              <select
                value={availabilityStatus}
                onChange={(e) => {
                  setAvailabilityStatus(e.target.value as AvailabilityStatus);
                  setAvailableFrom(e.target.value);
                }}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 cursor-pointer"
              >
                <option value="Immediate">Immediately Available</option>
                <option value="Within 15 Days">Within 15 Days</option>
                <option value="Within 30 Days">Within 30 Days</option>
                <option value="After 30 Days">After 30 Days</option>
              </select>
            </div>
          </div>
        )}

        {/* STEP 5: AMENITIES */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Select All Available Amenities</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">High-impact features that make your listing stand out.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {MASTER_AMENITIES.map(amenity => {
                const isSelected = selectedAmenities.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity.id)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0F3D2E] bg-emerald-50/70 text-[#0F3D2E] font-semibold dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'border-zinc-200 text-zinc-700 hover:border-zinc-300 bg-zinc-50/50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 dark:bg-[#17211C]/60'
                    }`}
                  >
                    <span className="text-xs">{amenity.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 6: IMAGES */}
        {currentStep === 6 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Upload & Reorder Property Photos</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Add clear photos of the living room, bedrooms, kitchen, and washroom.</p>
            </div>

            {/* Existing Images Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className={`relative rounded-xl overflow-hidden aspect-[16/10] border-2 bg-zinc-100 dark:bg-zinc-900 group ${
                    img.isCover ? 'border-[#0F3D2E] ring-2 ring-[#0F3D2E]/20 dark:border-emerald-400 dark:ring-emerald-400/20' : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {img.isCover && (
                    <span className="absolute top-2 left-2 bg-[#0F3D2E] text-white dark:bg-emerald-500 dark:text-zinc-950 text-[10px] font-bold px-2 py-0.5 rounded-md">
                      Cover Photo
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    {!img.isCover && (
                      <button
                        type="button"
                        onClick={() => setCoverImage(idx)}
                        className="px-2 py-1 bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 dark:border dark:border-zinc-700 text-[10px] font-semibold rounded-md shadow-xs"
                      >
                        Set as Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="p-1 bg-rose-600 text-white rounded-md hover:bg-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Image URL / Drag & Drop simulator */}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Add Image by URL or High-Res Photo link
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="px-4 py-2 bg-[#0F3D2E] text-white text-xs font-semibold rounded-lg hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 cursor-pointer"
                >
                  Add Photo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: OWNER INFO */}
        {currentStep === 7 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Owner / Contact Information</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">How prospective tenants will reach out to you.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="e.g. Vikramaditya Sharma"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">WhatsApp / Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="+91 98101 44521"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 dark:placeholder-zinc-500"
                  placeholder="owner@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Listing As</label>
                <select
                  value={ownerRole}
                  onChange={(e) => setOwnerRole(e.target.value as any)}
                  className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 dark:bg-[#0B100E] dark:border-zinc-700 dark:text-zinc-100 cursor-pointer"
                >
                  <option value="Owner">Property Owner</option>
                  <option value="Verified Agent">Verified Agent</option>
                  <option value="Property Manager">Property Manager</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: PREVIEW */}
        {currentStep === 8 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">Review Your Listing Preview</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">This is exactly how tenants will view your property on Luckprops.</p>
            </div>

            <div className="max-w-md mx-auto">
              <PropertyCard
                property={previewProperty}
                onClick={() => {}}
              />
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/50 dark:border-emerald-800/60 rounded-xl text-xs text-emerald-950 dark:text-emerald-100 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Next step: Verification Audit</p>
                <p className="text-emerald-800 dark:text-emerald-300 leading-relaxed mt-0.5">
                  Upon clicking submit, your property is queued for Luckprops agent moderation to verify authenticity. You will be able to review and approve it from the Admin Panel.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Controls Bar */}
        <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            className="px-4 py-2 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-[#17211C] flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={() => {
                if (currentStep === 1 && !propertyType) {
                  showToast('Please select property type', '', 'warning');
                  return;
                }
                if (currentStep === 2 && (!city || !locality)) {
                  showToast('Please specify city and locality', '', 'warning');
                  return;
                }
                setCurrentStep(prev => Math.min(totalSteps, prev + 1));
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next Step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinalSubmit}
              className="px-6 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-zinc-950 text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Property for Approval'}</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
