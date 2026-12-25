import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { PropertyGallery } from '../components/property/PropertyGallery';
import { ContactOwnerModal } from '../components/modals/ContactOwnerModal';
import { ScheduleVisitModal } from '../components/modals/ScheduleVisitModal';
import { isPropertyFavorite, toggleFavoriteId } from '../utils/favoriteHelper';
import { useToast } from '../context/ToastContext';
import { getAmenityById } from '../data/amenities';
import { incrementPropertyView } from '../data/db';
import { useCompare } from '../context/CompareContext';
import { 
  ShieldCheck, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  Layers, 
  Calendar, 
  Car, 
  Compass, 
  Clock, 
  Heart, 
  Share2, 
  MessageSquare, 
  Phone, 
  ChevronRight, 
  Sparkles,
  Train,
  Building,
  GraduationCap,
  Store,
  Utensils,
  Eye,
  CheckCircle2,
  Check,
  Scale,
  ExternalLink,
  RefreshCw,
  Navigation
} from 'lucide-react';

interface PropertyDetailViewProps {
  property: Property;
  navigate: (path: string) => void;
  onSelectSimilarProperty?: (property: Property) => void;
}

export const PropertyDetailView: React.FC<PropertyDetailViewProps> = ({
  property,
  navigate
}) => {
  const { showToast } = useToast();
  const { isInCompare, toggleCompare } = useCompare();
  const [isFav, setIsFav] = useState(() => isPropertyFavorite(property.id));
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const isCompared = isInCompare(property.id);

  // Google Maps Grounding with Gemini 3.5 Flash
  const [groundingCategory, setGroundingCategory] = useState<'all' | 'transit' | 'groceries' | 'dining'>('all');
  const [groundingData, setGroundingData] = useState<{
    summary: string;
    places: Array<{
      title: string;
      uri: string;
      address?: string;
      reviewSnippets?: string[];
      category?: string;
      distance?: string;
    }>;
    model?: string;
  } | null>(null);
  const [isLoadingGrounding, setIsLoadingGrounding] = useState(false);

  const fetchMapsGrounding = async (cat: 'all' | 'transit' | 'groceries' | 'dining' = groundingCategory) => {
    setIsLoadingGrounding(true);
    setGroundingCategory(cat);
    try {
      const res = await fetch('/api/location/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          locality: property.locality,
          city: property.city,
          address: property.address,
          latitude: property.coordinates?.lat,
          longitude: property.coordinates?.lng,
          category: cat
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGroundingData({
          summary: data.summary,
          places: data.places || [],
          model: data.model || 'gemini-3.5-flash'
        });
      }
    } catch (err) {
      console.error('Failed to load grounded maps data:', err);
    } finally {
      setIsLoadingGrounding(false);
    }
  };

  useEffect(() => {
    incrementPropertyView(property.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchMapsGrounding('all');
  }, [property.id]);

  const handleFavoriteToggle = () => {
    const newState = toggleFavoriteId(property.id);
    setIsFav(newState);
    showToast(
      newState ? 'Saved to your shortlists' : 'Removed from saved properties',
      property.title,
      'info'
    );
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link copied to clipboard!', 'Share with friends or family', 'success');
    }
  };

  const LUCKPROPS_PHONE = '+91 99101 3875';
  const LUCKPROPS_PHONE_RAW = '91991013875';

  const handleDirectWhatsApp = () => {
    const text = encodeURIComponent(
      `Hi Luckprops Team, I'm inquiring about "${property.title}" (₹${property.monthlyRent}/month, ID: ${property.id}) listed on Luckprops. Please provide details or arrange a visit.`
    );
    window.open(`https://wa.me/${LUCKPROPS_PHONE_RAW}?text=${text}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-8 space-y-8">
      
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 overflow-x-auto whitespace-nowrap">
        <button onClick={() => navigate('/')} className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => navigate('/properties')} className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer">
          Properties
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => navigate(`/locations/${property.city.toLowerCase()}`)} className="hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer">
          {property.city}
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate max-w-xs">{property.locality}</span>
      </nav>

      {/* Top Header: Title, Location & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            {property.verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0F3D2E] dark:bg-emerald-950/90 dark:border dark:border-emerald-500/40 text-white dark:text-emerald-200 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Verified Listing
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#19231E] text-zinc-800 dark:text-zinc-200 text-xs font-medium">
              {property.propertyType}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#19231E] text-zinc-700 dark:text-zinc-300 text-xs font-medium">
              {property.furnishing}
            </span>
            <span className="text-xs text-zinc-400 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{property.viewsCount} views</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight leading-tight">
            {property.title}
          </h1>

          <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <MapPin className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400 shrink-0" />
            <span>{property.address}, {property.locality}, {property.city} — {property.pincode}</span>
          </div>
        </div>

        {/* Action Buttons: Compare, Share & Favorite */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            id="detail-compare-toggle-btn"
            type="button"
            onClick={() => toggleCompare(property)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              isCompared
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-[#0F3D2E] dark:hover:text-emerald-300'
            }`}
            title={isCompared ? 'In Comparison Matrix (Click to remove)' : 'Add to Compare (Up to 3 listings)'}
          >
            <Scale className="w-4 h-4" />
            <span>{isCompared ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            title="Share Property"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleFavoriteToggle}
            className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            title={isFav ? 'Remove from Saved' : 'Save Property'}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-zinc-700 dark:text-zinc-200'}`} />
          </button>
        </div>
      </div>

      {/* Large Image Gallery */}
      <PropertyGallery images={property.images} title={property.title} />

      {/* Main Content Layout with Sticky Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        
        {/* Left 2 Columns: Overview, Amenities, Description, Map, Nearby */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Property Overview Grid */}
          <section className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 p-6 shadow-2xs space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 font-serif">Property Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Bed className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Bedrooms</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.bhk}</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Bath className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Bathrooms</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.bathrooms} Ensuite</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Maximize2 className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Super Area</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.areaSqFt} sq.ft</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Layers className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Floor Level</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">Floor {property.floor} of {property.totalFloors}</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Car className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Parking</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.parking}</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Compass className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Facing</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.facing || 'East'}</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Clock className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Property Age</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.propertyAgeYears} Years</p>
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Calendar className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
                  <span>Availability</span>
                </div>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">{property.availabilityStatus}</p>
              </div>
            </div>
          </section>

          {/* Description */}
          <section className="space-y-3">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 font-serif">About this property</h3>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
            {property.landmark && (
              <div className="p-3 bg-zinc-50 dark:bg-[#121A16] rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Prominent Landmark:</span>
                <span>{property.landmark}</span>
              </div>
            )}
          </section>

          {/* Amenities Grid */}
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 font-serif">Amenities & Features</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities.map(id => {
                const item = getAmenityById(id);
                return (
                  <div
                    key={id}
                    className="flex items-center gap-3 p-3 bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </div>
                    <span>{item?.name || id.replace(/_/g, ' ')}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Location & Map Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 font-serif">Location & Connectivity</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{property.address || property.locality}, {property.locality}, {property.city}</p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.address || property.locality}, ${property.locality}, ${property.city}, India`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#0F3D2E] dark:text-emerald-300 hover:underline flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800"
              >
                <span>View Full Map</span>
                <Compass className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-zinc-100 dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden relative shadow-sm">
              <iframe
                title="Property Location Map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${property.address || property.locality}, ${property.locality}, ${property.city}, India`)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-72 border-0"
                loading="lazy"
              />
              <div className="p-3.5 bg-white dark:bg-[#121A16] border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{property.address || property.locality}</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{property.locality}, {property.city} • Verified GPS Location</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${property.locality}, ${property.city}, India`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 rounded-lg font-semibold dark:font-bold transition-colors flex items-center gap-1.5"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps Grounded Intelligence Section (Gemini 3.5 Flash with googleMaps tool) */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-emerald-50/60 via-white to-zinc-50 dark:from-emerald-950/30 dark:via-[#121A16] dark:to-[#111915] rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 font-serif">
                      Neighborhood Grounding & Commute Intelligence
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 text-[10px] font-extrabold flex items-center gap-1 border border-emerald-300 dark:border-emerald-700/60">
                      <Sparkles className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                      Google Maps Grounding
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Live transit hubs, daily essentials, and lifestyle points around {property.locality}, {property.city}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchMapsGrounding(groundingCategory)}
                    disabled={isLoadingGrounding}
                    className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    title="Refresh Maps Grounding"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGrounding ? 'animate-spin text-emerald-600 dark:text-emerald-400' : ''}`} />
                    <span>{isLoadingGrounding ? 'Grounding...' : 'Refresh'}</span>
                  </button>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                {(['all', 'transit', 'groceries', 'dining'] as const).map(cat => {
                  const labels = {
                    all: 'All Highlights',
                    transit: 'Metro & Transit',
                    groceries: 'Groceries & Markets',
                    dining: 'Cafes & Dining'
                  };
                  const active = groundingCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => fetchMapsGrounding(cat)}
                      className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 shadow-2xs font-semibold'
                          : 'bg-white dark:bg-[#17211C] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {labels[cat]}
                    </button>
                  );
                })}
              </div>

              {/* Grounded Summary text */}
              {groundingData?.summary && (
                <div className="p-3 bg-white/90 dark:bg-[#0B100E]/90 rounded-xl border border-emerald-100/90 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans shadow-2xs">
                  <p className="whitespace-pre-line">{groundingData.summary}</p>
                </div>
              )}

              {/* Grounded Place Links Grid */}
              {groundingData?.places && groundingData.places.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {groundingData.places.map((place, idx) => (
                    <a
                      key={idx}
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-3 bg-white dark:bg-[#17211C] hover:bg-emerald-50/40 dark:hover:bg-[#1C2A23] rounded-xl border border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-600/60 transition-all flex items-start justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 truncate">
                            {place.title}
                          </h5>
                        </div>
                        {place.address && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate pl-5">
                            {place.address}
                          </p>
                        )}
                        {place.reviewSnippets && place.reviewSnippets.length > 0 && (
                          <p className="text-[10px] text-zinc-600 dark:text-zinc-400 italic line-clamp-1 pl-5">
                            "{place.reviewSnippets[0]}"
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-800">
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </a>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
                <span>Model: {groundingData?.model || 'gemini-3.5-flash'} • Google Maps Tool</span>
                <span className="text-emerald-700 dark:text-emerald-300 font-medium">Click any point to open directly in Google Maps</span>
              </div>
            </div>
          </section>

          {/* Nearby Places Section */}
          {property.nearbyPlaces && property.nearbyPlaces.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 font-serif">What's Nearby</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.nearbyPlaces.map((place, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200/90 dark:border-zinc-800 flex items-center justify-between shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-[#19231E] text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                        {place.category === 'Metro' && <Train className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />}
                        {place.category === 'Office' && <Building className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />}
                        {place.category === 'College' && <GraduationCap className="w-4 h-4 text-amber-700 dark:text-amber-400" />}
                        {place.category === 'Market' && <Store className="w-4 h-4 text-rose-700 dark:text-rose-400" />}
                        {place.category === 'Restaurant' && <Utensils className="w-4 h-4 text-orange-700 dark:text-orange-400" />}
                        {place.category !== 'Metro' && place.category !== 'Office' && place.category !== 'College' && place.category !== 'Market' && place.category !== 'Restaurant' && (
                          <MapPin className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{place.name}</p>
                        <p className="text-[10px] text-zinc-400 capitalize">{place.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">{place.distance}</p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{place.travelTime}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

        {/* Right 1 Column: Sticky Price & Booking Card */}
        <aside className="lg:sticky lg:top-24 space-y-6">
          <div className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 p-6 shadow-md space-y-5">
            
            {/* Monthly Rent Display */}
            <div>
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Monthly Rent</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 font-serif tracking-tight">
                  ₹{property.monthlyRent.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">/ month</span>
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div className="p-3.5 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-200/70 dark:border-zinc-800 text-xs space-y-2">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                <span>Security Deposit</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {property.securityDeposit > 0 ? `₹${property.securityDeposit.toLocaleString('en-IN')}` : 'Nil'}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                <span>Maintenance Charges</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {property.maintenanceCharges ? `₹${property.maintenanceCharges.toLocaleString('en-IN')}/mo` : 'Included'}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                <span>Direct Listing Fee</span>
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                  {property.brokerage === 0 ? '₹0 (Free Direct Owner)' : `₹${property.brokerage}`}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5">
              <button
                id="cta-schedule-visit-btn"
                onClick={() => setIsScheduleModalOpen(true)}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule a Physical Visit (Free)</span>
              </button>

              <button
                id="cta-contact-us-btn"
                onClick={() => setIsContactModalOpen(true)}
                className="w-full py-3 rounded-xl border border-emerald-700/30 dark:border-emerald-500/40 hover:border-emerald-700/60 dark:hover:border-emerald-400/70 bg-emerald-50/50 dark:bg-emerald-950/50 text-[#0F3D2E] dark:text-emerald-300 text-xs font-bold hover:bg-emerald-50 dark:hover:bg-emerald-950/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-300" />
                <span>Contact Us: {LUCKPROPS_PHONE}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${LUCKPROPS_PHONE.replace(/[^0-9+]/g, '')}`}
                  className="py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors text-center"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Us</span>
                </a>

                <button
                  id="cta-whatsapp-btn"
                  onClick={handleDirectWhatsApp}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Us</span>
                </button>
              </div>
            </div>

            {/* Support Desk Trust Box */}
            <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#0F3D2E] text-white font-bold flex items-center justify-center">
                <Phone className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">Luckprops Concierge Desk</p>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-300 font-semibold">{LUCKPROPS_PHONE}</p>
                <p className="text-[10px] text-emerald-800 dark:text-emerald-300 font-medium">⚡ Responds in under 15 minutes</p>
              </div>
            </div>

          </div>
        </aside>

      </div>

      {/* Floating Mobile Sticky CTA Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-[#0E1411] border-t border-zinc-200 dark:border-zinc-800 p-3 z-40 flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] text-zinc-400 uppercase">Rent</span>
          <p className="text-base font-bold text-zinc-900 dark:text-zinc-50">₹{property.monthlyRent.toLocaleString('en-IN')}</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`tel:${LUCKPROPS_PHONE.replace(/[^0-9+]/g, '')}`}
            className="px-3 py-2 rounded-lg bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </a>
          <button
            onClick={() => setIsContactModalOpen(true)}
            className="px-3.5 py-2 rounded-lg border border-emerald-800 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/60 text-xs font-semibold text-[#0F3D2E] dark:text-emerald-300"
          >
            Contact Us
          </button>
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold shadow-xs"
          >
            Visit
          </button>
        </div>
      </div>

      {/* Modals */}
      <ContactOwnerModal
        property={property}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      <ScheduleVisitModal
        property={property}
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
      />
    </div>
  );
};
