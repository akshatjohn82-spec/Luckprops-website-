import React from 'react';
import { PropertyFilters, PropertyType, FurnishingStatus, AvailabilityStatus } from '../../types';
import { MASTER_AMENITIES } from '../../data/amenities';
import { getAllCities } from '../../data/locations';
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
    <div className="space-y-6 text-sm text-zinc-800 dark:text-zinc-200">
      {/* Header with Results Count & Reset */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
          <span className="font-bold text-zinc-900 dark:text-zinc-100 text-base">Filters</span>
          {totalResultsCount !== undefined && (
            <span className="text-xs bg-zinc-100 dark:bg-[#19231E] text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-full font-medium">
              {totalResultsCount} spaces
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Verified Only Toggle */}
      <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-800 dark:text-emerald-300" />
          <div>
            <p className="text-xs font-bold text-emerald-950 dark:text-emerald-200">Verified Properties Only</p>
            <p className="text-[10px] text-emerald-700 dark:text-emerald-400">Inspected by LuckProp agents</p>
          </div>
        </div>
        <input
          type="checkbox"
          checked={!!filters.verifiedOnly}
          onChange={(e) => onChange({ ...filters, verifiedOnly: e.target.checked })}
          className="w-4 h-4 text-[#0F3D2E] rounded-sm focus:ring-emerald-500 cursor-pointer accent-[#0F3D2E] dark:accent-emerald-500"
        />
      </div>

      {/* City / Location */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          City / Hub
        </label>
        <select
          value={filters.city || 'all'}
          onChange={(e) => handleCityChange(e.target.value)}
          className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:ring-1 focus:ring-[#0F3D2E] dark:focus:ring-emerald-500 cursor-pointer"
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
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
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
                    ? 'bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 dark:font-bold shadow-2xs'
                    : 'bg-white dark:bg-[#17211C] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600'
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
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          <span>Max Monthly Rent</span>
          <span className="text-[#0F3D2E] dark:text-emerald-300 font-bold">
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
          className="w-full accent-[#0F3D2E] dark:accent-emerald-400 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-zinc-600 dark:text-zinc-400">
          <span>₹8k</span>
          <span>₹35k</span>
          <span>₹75k</span>
          <span>₹1.5L+</span>
        </div>
      </div>

      {/* BHK / Room Type */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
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
                    ? 'bg-emerald-50/90 dark:bg-emerald-950/70 border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300 font-semibold'
                    : 'bg-white dark:bg-[#17211C] border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600'
                }`}
              >
                <span>{b}</span>
                {isSelected && <Check className="w-3 h-3 text-[#0F3D2E] dark:text-emerald-300" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Furnishing Status */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          Furnishing
        </label>
        <div className="space-y-1">
          {(['Furnished', 'Semi-Furnished', 'Unfurnished'] as FurnishingStatus[]).map(f => {
            const isSelected = filters.furnishing?.includes(f);
            return (
              <label
                key={f}
                className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer hover:text-zinc-950 dark:hover:text-white py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleFurnishingToggle(f)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E] dark:accent-emerald-500"
                />
                <span>{f}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Availability Status */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          Availability
        </label>
        <div className="space-y-1">
          {(['Immediate', 'Within 15 Days', 'Within 30 Days'] as AvailabilityStatus[]).map(a => {
            const isSelected = filters.availability?.includes(a);
            return (
              <label
                key={a}
                className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer hover:text-zinc-950 dark:hover:text-white py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleAvailabilityToggle(a)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E] dark:accent-emerald-500"
                />
                <span>{a}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Key Amenities */}
      <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          Key Amenities
        </label>
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
          {MASTER_AMENITIES.map(amenity => {
            const isSelected = filters.amenities?.includes(amenity.id);
            return (
              <label
                key={amenity.id}
                className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer hover:text-zinc-950 dark:hover:text-white py-0.5"
              >
                <input
                  type="checkbox"
                  checked={!!isSelected}
                  onChange={() => handleAmenityToggle(amenity.id)}
                  className="w-3.5 h-3.5 rounded-sm accent-[#0F3D2E] dark:accent-emerald-500"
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
        <div className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 p-5 shadow-2xs sticky top-24">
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
          <div className="relative bg-white dark:bg-[#121A16] rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 shadow-2xl z-50 border-t border-zinc-200 dark:border-zinc-800 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <span className="font-bold text-base text-zinc-900 dark:text-zinc-50">Filter Properties</span>
              <button
                onClick={onCloseMobileDrawer}
                className="p-1 rounded-full text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {panelContent}
            <div className="pt-5 mt-4 border-t border-zinc-100 dark:border-zinc-800 sticky bottom-0 bg-white dark:bg-[#121A16]">
              <button
                onClick={onCloseMobileDrawer}
                className="w-full py-3 rounded-xl bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 font-semibold dark:font-bold text-sm hover:bg-[#164E3B] dark:hover:bg-emerald-400 transition-colors"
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
