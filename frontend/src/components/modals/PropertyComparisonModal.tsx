import React from 'react';
import { Property } from '../../types';
import { useCompare } from '../../context/CompareContext';
import { MASTER_AMENITIES } from '../../data/amenities';
import { CONTACT_PHONE, CONTACT_PHONE_RAW } from './ContactOwnerModal';
import { 
  X, 
  Trash2, 
  Check, 
  Minus, 
  MapPin, 
  Phone, 
  MessageSquare, 
  ExternalLink, 
  Sparkles, 
  Plus, 
  ShieldCheck,
  Scale
} from 'lucide-react';

interface PropertyComparisonModalProps {
  onSelectProperty: (property: Property) => void;
  navigate: (path: string) => void;
}

export const PropertyComparisonModal: React.FC<PropertyComparisonModalProps> = ({
  onSelectProperty,
  navigate
}) => {
  const { 
    selectedProperties, 
    removeFromCompare, 
    clearCompare, 
    isCompareModalOpen, 
    closeCompareModal 
  } = useCompare();

  if (!isCompareModalOpen) return null;

  // Key amenities to compare
  const amenityKeys = [
    { id: 'wifi', label: 'High-Speed Wi-Fi' },
    { id: 'ac', label: 'Air Conditioner' },
    { id: 'power_backup', label: 'Power Backup' },
    { id: 'lift', label: 'Lift / Elevator' },
    { id: 'security', label: '24/7 Security & CCTV' },
    { id: 'parking', label: 'Reserved Parking' },
    { id: 'balcony', label: 'Private Balcony' },
    { id: 'modular_kitchen', label: 'Modular Kitchen' },
    { id: 'gym', label: 'Gym / Fitness' },
    { id: 'swimming_pool', label: 'Swimming Pool' },
    { id: 'geyser', label: 'Water Geyser' },
    { id: 'washing_machine', label: 'Washing Machine' }
  ];

  // Find lowest rent for badge
  const minRent = selectedProperties.length > 1 
    ? Math.min(...selectedProperties.map(p => p.monthlyRent))
    : null;

  const handleOpenDetails = (prop: Property) => {
    closeCompareModal();
    onSelectProperty(prop);
  };

  const handleWhatsApp = (prop: Property) => {
    const text = encodeURIComponent(
      `Hi Luckprops Team, I am comparing listings and interested in "${prop.title}" (₹${prop.monthlyRent}/mo, ID: ${prop.id}) in ${prop.locality}, ${prop.city}. Please connect with me.`
    );
    window.open(`https://wa.me/${CONTACT_PHONE_RAW}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#111915] w-full max-w-6xl max-h-[92vh] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] dark:bg-[#15201B] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center shadow-2xs">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 font-serif">
                  Property Comparison Matrix
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 text-[11px] font-bold">
                  {selectedProperties.length} / 3 Properties Selected
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Side-by-side rent, configuration, area, and amenity breakdown
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedProperties.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="px-3 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
            )}

            <button
              type="button"
              onClick={closeCompareModal}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Table / Grid Body */}
        <div className="flex-1 overflow-y-auto overflow-x-auto p-4 sm:p-6 space-y-6">
          
          {selectedProperties.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <Scale className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto" />
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-100">No properties selected for comparison</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                Click the "Compare" checkbox on any listing card to select up to 3 properties and compare them side-by-side.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCompareModal();
                  navigate('/properties');
                }}
                className="px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-xl hover:bg-[#164E3B] dark:hover:bg-emerald-400 cursor-pointer"
              >
                Browse Properties
              </button>
            </div>
          ) : (
            <>
              {/* Mobile swipe helper tip */}
              <div className="md:hidden flex items-center justify-between px-3 py-2 bg-emerald-50/80 dark:bg-emerald-950/60 rounded-xl border border-emerald-200 dark:border-emerald-800 text-[11px] text-[#0F3D2E] dark:text-emerald-300 font-medium shrink-0">
                <span>👉 Swipe horizontally to view all property columns</span>
                <span className="font-bold">{selectedProperties.length} Selected</span>
              </div>

              <div className="min-w-[680px]">
              
              {/* Properties Top Row Cards */}
              <div className="grid grid-cols-4 gap-4 items-stretch pb-6 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex flex-col justify-end p-3">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Parameters</span>
                  <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 font-serif">Selected Listings</span>
                </div>

                {selectedProperties.map(prop => (
                  <div 
                    key={prop.id}
                    className="relative bg-zinc-50/80 dark:bg-[#17211C] rounded-xl border border-zinc-200/90 dark:border-zinc-800 p-3.5 flex flex-col justify-between space-y-3 shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => removeFromCompare(prop.id)}
                      className="absolute top-2 right-2 p-1 rounded-full bg-white/90 dark:bg-zinc-900/90 hover:bg-rose-100 dark:hover:bg-rose-950 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shadow-2xs z-10 cursor-pointer"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div className="space-y-2">
                      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-800 relative">
                        <img 
                          src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'} 
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                        {prop.verified && (
                          <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#0F3D2E] text-white text-[9px] font-bold flex items-center gap-0.5">
                            <ShieldCheck className="w-2.5 h-2.5 text-emerald-300" />
                            <span>Verified</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase">{prop.bhk} • {prop.propertyType}</span>
                        </div>
                        <h4 
                          onClick={() => handleOpenDetails(prop)}
                          className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 hover:text-[#0F3D2E] dark:hover:text-emerald-300 cursor-pointer mt-0.5"
                        >
                          {prop.title}
                        </h4>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-1 truncate">
                          <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                          <span>{prop.locality}, {prop.city}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-700/70 flex items-center justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-[#0F3D2E] dark:text-emerald-300">
                          ₹{prop.monthlyRent.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400"> /mo</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(prop)}
                        className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Empty slots up to 3 */}
                {Array.from({ length: 3 - selectedProperties.length }).map((_, idx) => (
                  <div 
                    key={`empty-${idx}`}
                    onClick={() => {
                      closeCompareModal();
                      navigate('/properties');
                    }}
                    className="border-2 border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-2 hover:border-emerald-500/60 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/30 transition-all cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                      <Plus className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Add Property</p>
                    <p className="text-[10px] text-zinc-400">Select another from listings</p>
                  </div>
                ))}
              </div>

              {/* METRIC ROWS */}
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                
                {/* 1. Monthly Rent & Value */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Monthly Rent</span>
                  </div>
                  {selectedProperties.map(p => {
                    const isLowest = minRent !== null && p.monthlyRent === minRent;
                    return (
                      <div key={p.id} className="pl-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-extrabold text-zinc-900 dark:text-zinc-50">
                            ₹{p.monthlyRent.toLocaleString('en-IN')}
                          </span>
                          {isLowest && selectedProperties.length > 1 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 text-[10px] font-bold flex items-center gap-0.5">
                              <Sparkles className="w-2.5 h-2.5" />
                              Best Value
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 2. Security Deposit */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Security Deposit</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 font-medium text-zinc-800 dark:text-zinc-200">
                      {p.securityDeposit > 0 ? `₹${p.securityDeposit.toLocaleString('en-IN')}` : 'Zero Deposit'}
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 3. BHK & Area */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>BHK & Area</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 font-medium text-zinc-800 dark:text-zinc-200">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{p.bhk}</span>
                      <span className="text-zinc-500 dark:text-zinc-400 block text-[11px]">{p.areaSqFt} sq.ft (~₹{(p.monthlyRent / p.areaSqFt).toFixed(0)}/sq.ft)</span>
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 4. Furnishing Status */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Furnishing Status</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 font-medium text-zinc-800 dark:text-zinc-200">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#19231E] text-zinc-800 dark:text-zinc-200 font-semibold text-[11px]">
                        {p.furnishing}
                      </span>
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 5. Bathrooms & Balconies */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Bathrooms / Floor</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 text-zinc-800 dark:text-zinc-200">
                      <span>{p.bathrooms} Bathrooms</span>
                      <span className="text-zinc-500 dark:text-zinc-400 text-[11px] block">Floor {p.floor} of {p.totalFloors}</span>
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 6. Preferred Tenants */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Preferred Tenants</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 text-zinc-800 dark:text-zinc-200 font-medium">
                      {p.preferredTenants || 'All Welcome'}
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 7. Available From */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span>Availability</span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 text-zinc-800 dark:text-zinc-200">
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300">{p.availableFrom}</span>
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* 8. Google Maps Grounded Location & Transit */}
                <div className="grid grid-cols-4 py-3.5 items-center hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors bg-emerald-50/20 dark:bg-emerald-950/20">
                  <div className="font-semibold text-zinc-700 dark:text-zinc-300 pl-2">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Google Maps Link</span>
                    </span>
                  </div>
                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 space-y-1">
                      <span className="text-zinc-800 dark:text-zinc-200 font-medium block truncate">{p.locality}, {p.city}</span>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.address || p.locality}, ${p.locality}, ${p.city}, India`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 hover:underline"
                      >
                        <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>View on Maps</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  ))}
                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

                {/* AMENITIES SECTION HEADER */}
                <div className="py-3 bg-zinc-100/70 dark:bg-[#17211C] px-2 font-bold text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-wider">
                  Amenities Breakdown
                </div>

                {/* Amenity rows */}
                {amenityKeys.map(amenity => (
                  <div key={amenity.id} className="grid grid-cols-4 py-2.5 items-center hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors">
                    <div className="text-zinc-600 dark:text-zinc-300 pl-2 font-medium">
                      {amenity.label}
                    </div>

                    {selectedProperties.map(p => {
                      const hasAmenity = (p.amenities || []).some(
                        a => a.toLowerCase() === amenity.id.toLowerCase() || a.toLowerCase().includes(amenity.id.replace('_', ''))
                      );

                      return (
                        <div key={p.id} className="pl-3.5">
                          {hasAmenity ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Available</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-400 dark:text-zinc-500 text-[11px]">
                              <Minus className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600" />
                              <span>Not listed</span>
                            </span>
                          )}
                        </div>
                      );
                    })}

                    {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                      <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                    ))}
                  </div>
                ))}

                {/* Direct Action Buttons Footer Row */}
                <div className="grid grid-cols-4 py-5 items-center bg-zinc-50/50 dark:bg-[#15201B]">
                  <div className="pl-2 font-bold text-zinc-700 dark:text-zinc-200">
                    <span>Contact Us</span>
                  </div>

                  {selectedProperties.map(p => (
                    <div key={p.id} className="pl-3.5 space-y-2 pr-2">
                      <a
                        href={`tel:${CONTACT_PHONE.replace(/[^0-9+]/g, '')}`}
                        className="w-full py-2 bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-lg shadow-2xs flex items-center justify-center gap-1.5 transition-colors text-center"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Us</span>
                      </a>
                      
                      <button
                        type="button"
                        onClick={() => handleWhatsApp(p)}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  ))}

                  {Array.from({ length: 3 - selectedProperties.length }).map((_, i) => (
                    <div key={i} className="pl-3.5 text-zinc-300 dark:text-zinc-600">—</div>
                  ))}
                </div>

              </div>
            </div>
            </>
          )}

        </div>

        {/* Footer Note */}
        <div className="p-3.5 bg-zinc-50 dark:bg-[#15201B] border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 gap-2 shrink-0">
          <p>
            Direct verified listings • Contact Desk: <strong className="text-zinc-800 dark:text-zinc-100">{CONTACT_PHONE}</strong>
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeCompareModal}
              className="px-4 py-1.5 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
