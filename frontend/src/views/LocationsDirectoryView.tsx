import React, { useState } from 'react';
import { INDIA_LOCATIONS } from '../data/locations';
import { MapPin, Search, ArrowRight, Building } from 'lucide-react';

interface LocationsDirectoryViewProps {
  onSelectCity: (cityName: string) => void;
  navigate: (path: string) => void;
}

export const LocationsDirectoryView: React.FC<LocationsDirectoryViewProps> = ({
  onSelectCity,
  navigate
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStates = INDIA_LOCATIONS.map(state => {
    const matchingCities = state.cities.filter(c =>
      c.cityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      state.stateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.localities.some(l => l.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    return {
      ...state,
      cities: matchingCities
    };
  }).filter(state => state.cities.length > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
          Pan-India Real Estate Network
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
          Find Rental Properties Across India
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          From metropolitan tech corridors to historic university towns, discover verified rental homes in every major Indian city.
        </p>

        {/* Quick Search */}
        <div className="relative max-w-md mx-auto pt-2">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search state, city, or locality (e.g. Bangalore, Noida, Kolkata)..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#0B100E] border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 shadow-2xs"
          />
        </div>
      </div>

      {/* Directory Grid */}
      <div className="space-y-10">
        {filteredStates.map(state => (
          <div key={state.stateId} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F3D2E] dark:bg-emerald-400" />
              <h2 className="text-lg font-bold font-serif text-zinc-950 dark:text-zinc-50">
                {state.stateName}
              </h2>
              <span className="text-xs text-zinc-400">({state.cities.length} Active Hubs)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.cities.map(city => (
                <div
                  key={city.cityId}
                  onClick={() => onSelectCity(city.cityName)}
                  className="p-4 bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-[#0F3D2E] dark:hover:border-emerald-500/60 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
                        <span>{city.cityName}</span>
                      </h3>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      Popular Localities: {city.localities.slice(0, 4).join(', ')}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-400">
                    <span>Verified Listings</span>
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">Browse Properties →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filteredStates.length === 0 && (
          <div className="py-16 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <Building className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-zinc-800 dark:text-zinc-100">No matching cities found for "{searchQuery}"</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Try clearing your search keyword.</p>
          </div>
        )}
      </div>

    </div>
  );
};
