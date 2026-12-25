import React from 'react';
import { Property } from '../../types';
import { PropertyCard } from './PropertyCard';
import { Home, RefreshCw } from 'lucide-react';

interface PropertyGridProps {
  properties: Property[];
  isLoading?: boolean;
  onPropertyClick: (property: Property) => void;
  onFavoriteChange?: () => void;
  onResetFilters?: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
  properties,
  isLoading = false,
  onPropertyClick,
  onFavoriteChange,
  onResetFilters,
  emptyTitle = 'No properties found',
  emptySubtitle = 'Try changing your location, budget range, or property type filters.'
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div
            key={i}
            className="bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden animate-pulse flex flex-col"
          >
            <div className="aspect-[16/10] bg-zinc-200 dark:bg-zinc-800" />
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between items-center">
                <div className="h-6 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
                <div className="h-4 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              </div>
              <div className="h-5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              <div className="h-4 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              <div className="flex gap-2 pt-2">
                <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
                <div className="h-6 w-16 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
                <div className="h-6 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="py-16 px-6 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/80 dark:border-zinc-800 my-4 flex flex-col items-center justify-center max-w-xl mx-auto shadow-2xs">
        <div className="w-14 h-14 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-4">
          <Home className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-1 tracking-tight">
          {emptyTitle}
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mb-6 leading-relaxed">
          {emptySubtitle}
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold hover:bg-[#164E3B] dark:hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map(prop => (
        <PropertyCard
          key={prop.id}
          property={prop}
          onClick={() => onPropertyClick(prop)}
          onFavoriteChange={onFavoriteChange}
        />
      ))}
    </div>
  );
};
