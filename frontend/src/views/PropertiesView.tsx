import React, { useState, useMemo } from 'react';
import { Property, PropertyFilters } from '../types';
import { FilterPanel } from '../components/search/FilterPanel';
import { PropertyGrid } from '../components/property/PropertyGrid';
import { queryProperties } from '../data/db';
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  MapPin, 
  X, 
  Map, 
  LayoutGrid,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface PropertiesViewProps {
  initialFilters?: PropertyFilters;
  onSelectProperty: (property: Property) => void;
  navigate: (path: string) => void;
}

export const PropertiesView: React.FC<PropertiesViewProps> = ({
  initialFilters = {},
  onSelectProperty,
  navigate
}) => {
  const [filters, setFilters] = useState<PropertyFilters>({
    sortBy: 'recommended',
    ...initialFilters
  });

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // Filtered properties
  const filteredProperties = useMemo(() => {
    return queryProperties(filters);
  }, [filters]);

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage) || 1;
  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProperties.slice(start, start + itemsPerPage);
  }, [filteredProperties, currentPage, itemsPerPage]);

  const handleResetFilters = () => {
    setFilters({ sortBy: 'recommended' });
    setCurrentPage(1);
  };

  const removeFilterTag = (key: keyof PropertyFilters, value?: string) => {
    if (key === 'bhk' && value && filters.bhk) {
      setFilters({ ...filters, bhk: filters.bhk.filter(b => b !== value) });
    } else if (key === 'amenities' && value && filters.amenities) {
      setFilters({ ...filters, amenities: filters.amenities.filter(a => a !== value) });
    } else {
      setFilters({ ...filters, [key]: undefined });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Search & Controls Bar */}
      <div className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Quick Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.searchQuery || ''}
              onChange={(e) => {
                setFilters({ ...filters, searchQuery: e.target.value });
                setCurrentPage(1);
              }}
              placeholder="Search by city, locality, landmark (e.g. Koramangala, Sector 62, Salt Lake)..."
              className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:bg-white dark:focus:bg-[#0B100E] focus:border-[#0F3D2E] dark:focus:border-emerald-500"
            />
            {filters.searchQuery && (
              <button
                onClick={() => setFilters({ ...filters, searchQuery: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Action Controls: Sort, View Toggle, Mobile Filter Trigger */}
          <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-2">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] text-xs font-semibold text-zinc-800 dark:text-zinc-100 flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800 shadow-2xs cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-400" />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-[#17211C] border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 rounded-xl">
              <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <select
                value={filters.sortBy || 'recommended'}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 bg-transparent dark:bg-[#17211C] focus:outline-hidden cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Largest Area (sq.ft)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-zinc-100 dark:bg-[#17211C] p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-emerald-500 text-zinc-900 dark:text-zinc-950 shadow-2xs font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === 'map'
                    ? 'bg-white dark:bg-emerald-500 text-zinc-900 dark:text-zinc-950 shadow-2xs font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100'
                }`}
                title="Map / Split View"
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Tags */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          <span className="text-zinc-400 text-[11px] uppercase tracking-wider font-semibold">
            Showing {filteredProperties.length} properties:
          </span>

          {filters.city && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-[#0F3D2E] dark:text-emerald-300 text-xs font-medium">
              <MapPin className="w-3 h-3" />
              <span>{filters.city}</span>
              <button onClick={() => removeFilterTag('city')} className="hover:text-rose-600 dark:hover:text-rose-400">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.propertyType && filters.propertyType !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#19231E] text-zinc-800 dark:text-zinc-200 text-xs font-medium">
              <span>{filters.propertyType}</span>
              <button onClick={() => removeFilterTag('propertyType')} className="hover:text-rose-600 dark:hover:text-rose-400">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {filters.bhk?.map(b => (
            <span key={b} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-[#19231E] text-zinc-800 dark:text-zinc-200 text-xs font-medium">
              <span>{b}</span>
              <button onClick={() => removeFilterTag('bhk', b)} className="hover:text-rose-600 dark:hover:text-rose-400">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.verifiedOnly && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-medium dark:font-bold">
              <span>Verified Only</span>
              <button onClick={() => removeFilterTag('verifiedOnly')} className="hover:text-emerald-200 dark:hover:text-zinc-800">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {(filters.city || (filters.propertyType && filters.propertyType !== 'All') || (filters.bhk && filters.bhk.length > 0) || filters.verifiedOnly || filters.searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-semibold underline underline-offset-2 ml-1 cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Column: Filter Sidebar */}
        <FilterPanel
          filters={filters}
          onChange={(newFilters) => {
            setFilters(newFilters);
            setCurrentPage(1);
          }}
          onReset={handleResetFilters}
          isMobileDrawerOpen={isMobileFilterOpen}
          onCloseMobileDrawer={() => setIsMobileFilterOpen(false)}
          totalResultsCount={filteredProperties.length}
        />

        {/* Right Column: Listings Catalog */}
        <main className="flex-1 w-full space-y-6">
          {viewMode === 'map' ? (
            /* Interactive Map + Split Layout */
            <div className="space-y-6">
              <div className="bg-zinc-100 dark:bg-[#111915] border border-zinc-200 dark:border-zinc-800 rounded-2xl h-80 overflow-hidden relative shadow-inner flex items-center justify-center">
                {/* Visual Map Representation */}
                <div className="absolute inset-0 bg-[#E5E3DF] dark:bg-[#0E1612] opacity-90">
                  <div className="w-full h-full bg-[radial-gradient(#C5C2BA_1px,transparent_1px)] dark:bg-[radial-gradient(#24352C_1px,transparent_1px)] [background-size:16px_16px]" />
                </div>
                <div className="relative z-10 flex flex-col items-center p-6 bg-white/95 dark:bg-[#121A16]/95 backdrop-blur-xs rounded-2xl border border-zinc-300 dark:border-zinc-700 shadow-md max-w-sm text-center">
                  <MapPin className="w-8 h-8 text-[#0F3D2E] dark:text-emerald-400 mb-2" />
                  <p className="font-bold text-zinc-900 dark:text-zinc-50 text-sm">Interactive India Geolocation View</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Showing {filteredProperties.length} mapped clusters across {filters.city || 'India'}.
                  </p>
                  <button
                    onClick={() => setViewMode('grid')}
                    className="mt-3 px-3.5 py-1.5 rounded-lg bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold"
                  >
                    Switch back to Grid
                  </button>
                </div>
              </div>

              <PropertyGrid
                properties={paginatedProperties}
                onPropertyClick={onSelectProperty}
                onResetFilters={handleResetFilters}
              />
            </div>
          ) : (
            <PropertyGrid
              properties={paginatedProperties}
              onPropertyClick={onSelectProperty}
              onResetFilters={handleResetFilters}
            />
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Page {currentPage} of {totalPages} ({filteredProperties.length} total spaces)
              </p>
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] text-xs font-semibold text-zinc-700 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                      currentPage === i + 1
                        ? 'bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950'
                        : 'border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#17211C] text-xs font-semibold text-zinc-700 dark:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
