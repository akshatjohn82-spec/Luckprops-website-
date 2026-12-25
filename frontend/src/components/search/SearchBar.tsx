import React, { useState } from 'react';
import { PropertyType } from '../../types';
import { getAllCities } from '../../data/locations';
import { Search, MapPin, Home, IndianRupee, Layers, ChevronDown } from 'lucide-react';

interface SearchBarProps {
  onSearch: (params: {
    city?: string;
    propertyType?: PropertyType | 'All';
    budgetRange?: string;
    bhk?: string;
    searchQuery?: string;
  }) => void;
  initialValues?: {
    city?: string;
    propertyType?: PropertyType | 'All';
    budgetRange?: string;
    bhk?: string;
    searchQuery?: string;
  };
  compact?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  initialValues,
  compact = false 
}) => {
  const [city, setCity] = useState(initialValues?.city || '');
  const [propertyType, setPropertyType] = useState<PropertyType | 'All'>(initialValues?.propertyType || 'All');
  const [budgetRange, setBudgetRange] = useState(initialValues?.budgetRange || 'all');
  const [bhk, setBhk] = useState(initialValues?.bhk || 'all');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);

  const popularCities = getAllCities().slice(0, 10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      city: city === 'all' ? '' : city,
      propertyType,
      budgetRange,
      bhk: bhk === 'all' ? '' : bhk,
      searchQuery: city
    });
  };

  const handleCitySelect = (selectedCityName: string) => {
    setCity(selectedCityName);
    setIsCityDropdownOpen(false);
  };

  return (
    <div className="w-full">
      {/* Search Form Card */}
      <form
        onSubmit={handleSubmit}
        className={`bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-700/90 shadow-lg p-2 sm:p-3 transition-all ${
          compact ? 'max-w-4xl mx-auto' : 'max-w-5xl mx-auto'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-100 dark:divide-zinc-800">
          
          {/* Field 1: Location */}
          <div className="relative px-3 py-2 text-left">
            <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#0F3D2E] dark:text-emerald-400" />
              <span>Location</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setIsCityDropdownOpen(true);
                }}
                onFocus={() => setIsCityDropdownOpen(true)}
                placeholder="e.g. Bangalore, Noida, Koramangala..."
                className="w-full text-sm font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-hidden bg-transparent pr-6"
              />
              <button
                type="button"
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* City Autocomplete Dropdown */}
            {isCityDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsCityDropdownOpen(false)}
                />
                <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-[#131C18] rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 py-2 z-40 max-h-64 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                    Popular Indian Cities
                  </div>
                  {popularCities.map(c => (
                    <button
                      key={c.cityId}
                      type="button"
                      onClick={() => handleCitySelect(c.cityName)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50/70 hover:text-[#0F3D2E] dark:hover:bg-emerald-950/70 dark:hover:text-emerald-300 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-zinc-800 dark:text-zinc-100">{c.cityName}</span>
                      <span className="text-[10px] text-zinc-400">{c.stateName}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleCitySelect('')}
                    className="w-full text-left px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 italic border-t border-zinc-100 dark:border-zinc-800 mt-1 cursor-pointer"
                  >
                    Clear Location (All India)
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Field 2: Property Type */}
          <div className="px-3 py-2 text-left">
            <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Home className="w-3 h-3 text-[#0F3D2E] dark:text-emerald-400" />
              <span>Property Type</span>
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType | 'All')}
              className="w-full text-sm font-medium text-zinc-900 dark:text-zinc-100 bg-transparent dark:bg-[#121A16] focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Space Types</option>
              <option value="PG">PG & Co-Living</option>
              <option value="Flat">Flats & Apartments</option>
              <option value="Room">Private Studio Rooms</option>
              <option value="Independent House">Independent Houses & Villas</option>
              <option value="Commercial">Commercial Offices</option>
            </select>
          </div>

          {/* Field 3: Budget Range */}
          <div className="px-3 py-2 text-left">
            <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <IndianRupee className="w-3 h-3 text-[#0F3D2E] dark:text-emerald-400" />
              <span>Budget (Monthly)</span>
            </label>
            <select
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full text-sm font-medium text-zinc-900 dark:text-zinc-100 bg-transparent dark:bg-[#121A16] focus:outline-hidden cursor-pointer"
            >
              <option value="all">Any Monthly Budget</option>
              <option value="under-15000">Under ₹15,000</option>
              <option value="15000-30000">₹15,000 - ₹30,000</option>
              <option value="30000-60000">₹30,000 - ₹60,000</option>
              <option value="60000-100000">₹60,000 - ₹1,00,000</option>
              <option value="above-100000">₹1,00,000+ (Luxury)</option>
            </select>
          </div>

          {/* Field 4: BHK / Room & CTA Button */}
          <div className="px-3 py-2 flex items-center gap-2">
            <div className="flex-1 text-left">
              <label className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3 text-[#0F3D2E] dark:text-emerald-400" />
                <span>BHK / Room</span>
              </label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="w-full text-sm font-medium text-zinc-900 dark:text-zinc-100 bg-transparent dark:bg-[#121A16] focus:outline-hidden cursor-pointer"
              >
                <option value="all">Any BHK</option>
                <option value="1 RK">1 RK / Studio</option>
                <option value="1 BHK">1 BHK</option>
                <option value="2 BHK">2 BHK</option>
                <option value="3 BHK">3 BHK</option>
                <option value="4+ BHK">4+ BHK</option>
                <option value="Private Room">Private Room</option>
                <option value="Double Sharing">Sharing Room</option>
              </select>
            </div>

            {/* Primary Action Button (Tablet & Desktop) */}
            <button
              type="submit"
              id="hero-search-submit-btn"
              className="hidden sm:flex shrink-0 h-11 px-5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 font-semibold text-xs sm:text-sm items-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Search className="w-4 h-4 text-emerald-300 dark:text-zinc-950" />
              <span className="hidden lg:inline">Search</span>
            </button>
          </div>

        </div>

        {/* Mobile Full-Width Search CTA */}
        <div className="sm:hidden pt-2 px-1">
          <button
            type="submit"
            id="mobile-hero-search-submit-btn"
            className="w-full py-3 px-4 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
          >
            <Search className="w-4 h-4 text-emerald-300 dark:text-zinc-950" />
            <span>Search Verified Properties</span>
          </button>
        </div>
      </form>

      {/* Popular Locations Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-zinc-500 dark:text-zinc-400 font-medium">Popular:</span>
        {['Delhi', 'Noida', 'Gurgaon', 'Bangalore', 'Kolkata', 'Ahmedabad', 'Chandigarh'].map((pop) => (
          <button
            key={pop}
            type="button"
            onClick={() => {
              setCity(pop);
              onSearch({ city: pop, searchQuery: pop });
            }}
            className="px-2.5 py-1 rounded-full bg-white/80 hover:bg-white border border-zinc-200/90 text-zinc-700 hover:text-[#0F3D2E] dark:bg-[#121A16] dark:hover:bg-[#1A2620] dark:border-zinc-700 dark:text-zinc-200 dark:hover:text-emerald-300 dark:hover:border-emerald-500/60 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
          >
            {pop}
          </button>
        ))}
      </div>
    </div>
  );
};
