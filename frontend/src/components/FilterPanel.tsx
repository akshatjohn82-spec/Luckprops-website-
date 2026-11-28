import React from 'react';
import { PropertyFilters, PropertyType, FurnishingStatus, AvailabilityStatus } from '../types';
import { MASTER_AMENITIES } from '../data/amenities';
import { getAllCities } from '../data/locations';
import { 
  SlidersHorizontal, 
  RotateCcw, 
  Check, 
  ShieldCheck, 
  X 
} from 'lucide-react';

interface FilterPanelProps {
  filters: PropertyFilters;
  onChange: (newFilters: PropertyFilters) => void;
  onReset: () => void;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
  totalResultsCount?: number;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onChange,
  onReset,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer,
  totalResultsCount
}) => {
  const cities = getAllCities();

  const handleCityChange = (city: string) => {
    onChange({ ...filters, city: city === 'all' ? undefined : city });
  };

  const handleTypeChange = (type: PropertyType | 'All') => {
    onChange({ ...filters, propertyType: type });
  };

  const handleBhkToggle = (val: string) => {
    const current = filters.bhk || [];
    const next = current.includes(val)
      ? current.filter(b => b !== val)
      : [...current, val];
    onChange({ ...filters, bhk: next });
  };

  const handleFurnishingToggle = (val: FurnishingStatus) => {
    const current = filters.furnishing || [];
    const next = current.includes(val)
      ? current.filter(f => f !== val)
      : [...current, val];
    onChange({ ...filters, furnishing: next });
  };

  const handleAvailabilityToggle = (val: AvailabilityStatus) => {
    const current = filters.availability || [];
    const next = current.includes(val)
      ? current.filter(a => a !== val)
      : [...current, val];
    onChange({ ...filters, availability: next });
  };

  const handleAmenityToggle = (id: string) => {
    const current = filters.amenities || [];
    const next = current.includes(id)
      ? current.filter(a => a !== id)
      : [...current, id];
    onChange({ ...filters, amenities: next });
  };

  const panelContent = (
    <div className="space-y-6 text-sm text-zinc-800">
      {/* Header with Results Count & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0F3D2E]" />
          <span className="font-bold text-zinc-900 text-base">Filters</span>
          {totalResultsCount !== undefined && (
            <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-medium">
              {totalResultsCount} spaces
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          className="text-xs text-zinc-500 hover:text-rose-600 font-medium flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Verified Only Toggle */}
      <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-800" />
          <div>
            <p className="text-xs font-bold text-emerald-950">Verified Properties Only</p>
            <p className="text-[10px] text-emerald-700">Inspected by LuckProp agents</p>
          </div>
        </div>
        <input
          type="checkbox"
          checked={!!filters.verifiedOnly}
          onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
          className="w-4 h-4 text-[#0F3D2E] rounded-sm focus:ring-emerald-500 cursor-pointer accent-[#0F3D2E]"
        />
      </div>

      {/* City / Location */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          City / Hub
        </label>
        <select
          value={filters.city || 'all'}
          onChange={(e) => handleCityChange(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] focus:ring-1 focus:ring-[#0F3D2E] cursor-pointer"
        >
          <option value="all">All India (Any City)</option>
          {cities.map(c => (
            <option key={c.cityId} value={c.cityName}>
              {c.cityName} ({c.stateName})
            </option>
          ))}
        </select>
      </div>

      {/* Property Type Radio / Chips */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          Property Type
        </label>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'PG', 'Flat', 'Room', 'Apartment', 'Independent House', 'Commercial'] as const).map(t => {
            const isSelected = (filters.propertyType || 'All') === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F3D2E] text-white shadow-2xs'
                    : 'bg-white text-zinc-700 border border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Monthly Budget Slider / Range */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-zinc-600">
          <span>Max Monthly Rent</span>
          <span className="text-[#0F3D2E] font-bold">
            {filters.maxRent ? `₹${filters.maxRent.toLocaleString('en-IN')}` : 'No Limit'}
          </span>
        </div>
        <input
          type="range"
          min="8000"
          max="150000"
          step="2000"
          value={filters.maxRent || 150000}
          onChange={(e) => onChange({ ...filters, maxRent: Number(e.target.value) })}
          className="w-full accent-[#0F3D2E] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-zinc-600">
          <span>₹8k</span>
          <span>₹35k</span>
          <span>₹75k</span>
          <span>₹1.5L+</span>
        </div>
      </div>

      {/* BHK / Room Type */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          Configuration (BHK / Room)
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {['1 RK', '1 BHK', '2 BHK', '3 BHK', '4+ BHK', 'Private Room', 'Double Sharing'].map(b => {
            const isSelected = filters.bhk?.includes(b);
            return (
              <button
                key={b}
                type="button"
                onClick={() => handleBhkToggle(b)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50/90 border-[#0F3D2E] text-[#0F3D2E] font-semibold'
                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <span>{b}</span>
                {isSelected && <Check className="w-3 h-3 text-[#0F3D2E]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Furnishing Status */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          Furnishing
        </label>
        <div className="space-y-1">
          {(['Furnished', 'Semi-Furnished', 'Unfurnished'] as FurnishingStatus[]).map(f => {
            const isSelected = filters.furnishing?.includes(f);
            return (
              <label
                key={f}
                className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-950 py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleFurnishingToggle(f)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E]"
                />
                <span>{f}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability Status */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          Availability
        </label>
        <div className="space-y-1">
          {(['Immediate', 'Within 15 Days', 'Within 30 Days'] as AvailabilityStatus[]).map(a => {
            const isSelected = filters.availability?.includes(a);
            return (
              <label
                key={a}
                className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-950 py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleAvailabilityToggle(a)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E]"
                />
                <span>{a}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Key Amenities */}
      <div className="space-y-2 pt-2 border-t border-zinc-200">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
          Key Amenities
        </label>
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
          {MASTER_AMENITIES.map(amenity => {
            const isSelected = filters.amenities?.includes(amenity.id);
            return (
              <label
                key={amenity.id}
                className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer hover:text-zinc-950 py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleAmenityToggle(amenity.id)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E]"
                />
                <span>{amenity.name}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-2xs sticky top-24">
          {panelContent}
        </div>
      </aside>

      {/* Mobile Drawer / Bottom Sheet */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobileDrawer}
          />
          <div className="relative bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 shadow-2xl z-50 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-100">
              <span className="font-bold text-base text-zinc-900">Filter Properties</span>
              <button
                onClick={onCloseMobileDrawer}
                className="p-1 rounded-full text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {panelContent}
            <div className="pt-5 mt-4 border-t border-zinc-100 sticky bottom-0 bg-white">
              <button
                onClick={onCloseMobileDrawer}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] text-white font-semibold text-sm hover:bg-[#164E3B] transition-colors"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
