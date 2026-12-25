import React, { useState } from 'react';
import { Property } from '../../types';
import { toggleFavoriteId, isPropertyFavorite } from '../../utils/favoriteHelper';
import { useToast } from '../../context/ToastContext';
import { useCompare } from '../../context/CompareContext';
import { 
  Heart, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize2, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Layers,
  Scale
} from 'lucide-react';

interface PropertyCardProps {
  property: Property;
  onClick: () => void;
  onFavoriteChange?: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  onClick,
  onFavoriteChange 
}) => {
  const { showToast } = useToast();
  const { isInCompare, toggleCompare } = useCompare();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFav, setIsFav] = useState(() => isPropertyFavorite(property.id));
  const isCompared = isInCompare(property.id);

  const images = property.images && property.images.length > 0 ? property.images : [
    { id: 'fallback', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80', isCover: true }
  ];

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = toggleFavoriteId(property.id);
    setIsFav(newState);
    showToast(
      newState ? 'Saved to Favorites' : 'Removed from Favorites',
      property.title,
      'info'
    );
    if (onFavoriteChange) onFavoriteChange();
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleCompare(property);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <article
      id={`property-card-${property.id}`}
      onClick={onClick}
      className="group bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200/90 dark:border-zinc-800 hover:dark:border-emerald-700/60 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Top Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <img
          src={images[currentImageIndex]?.url || images[0]?.url}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
          referrerPolicy="no-referrer"
        />

        {/* Dark subtle gradient overlay at top for contrast */}
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/50 via-black/10 to-transparent pointer-events-none" />

        {/* Top Badges Left */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10 pointer-events-none">
          {property.verified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F3D2E] text-white text-[11px] font-semibold tracking-tight shadow-xs">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              Verified
            </span>
          )}
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[11px] font-medium">
            {property.propertyType}
          </span>
        </div>

        {/* Top Actions Right: Compare + Favorite */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCompareClick}
            aria-label={isCompared ? 'Remove from comparison' : 'Compare property'}
            className={`h-8 px-2 rounded-full backdrop-blur-xs text-[11px] font-bold shadow-sm flex items-center gap-1 transition-all active:scale-95 ${
              isCompared 
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-300' 
                : 'bg-white/90 hover:bg-white text-zinc-700 hover:text-[#0F3D2E]'
            }`}
            title={isCompared ? 'Comparing (Click to remove)' : 'Compare with other properties (up to 3)'}
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isCompared ? 'Comparing' : 'Compare'}</span>
          </button>

          <button
            onClick={handleFavoriteClick}
            aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-zinc-700 hover:text-rose-600 shadow-sm flex items-center justify-center transition-transform active:scale-90"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isFav ? 'fill-rose-500 text-rose-500' : 'text-zinc-700'
              }`}
            />
          </button>
        </div>

        {/* Carousel arrows (visible on group hover) */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrevImage}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextImage}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Bottom Image Indicators */}
        <div className="absolute bottom-2.5 right-3 z-10 flex items-center gap-1 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md text-[10px] text-white font-medium">
          <Layers className="w-3 h-3 text-zinc-300" />
          <span>{currentImageIndex + 1}/{images.length}</span>
        </div>

        {/* Availability chip */}
        <div className="absolute bottom-2.5 left-3 z-10">
          <span className="px-2 py-0.5 rounded-md bg-white/90 text-zinc-900 text-[10px] font-semibold shadow-2xs">
            {property.availableFrom === 'Immediate' ? 'Available Immediately' : `Available ${property.availableFrom}`}
          </span>
        </div>
      </div>

      {/* Property Details Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Price Header */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                ₹{property.monthlyRent.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">/month</span>
            </div>
            {property.securityDeposit > 0 && (
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                Deposit: ₹{(property.securityDeposit / 1000).toFixed(0)}k
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors">
            {property.title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 dark:text-emerald-400/80 shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </div>

          {/* Spec Badges: BHK, Bath, Area, Furnishing */}
          <div className="flex items-center gap-2 pt-1 text-[11px] text-zinc-600 dark:text-zinc-300 flex-wrap">
            <div className="flex items-center gap-1 bg-zinc-50 dark:bg-[#19231E] border border-zinc-200/70 dark:border-zinc-700/80 px-2 py-0.5 rounded-md">
              <Bed className="w-3 h-3 text-zinc-400 dark:text-zinc-400" />
              <span>{property.bhk}</span>
            </div>

            {property.bathrooms > 0 && (
              <div className="flex items-center gap-1 bg-zinc-50 dark:bg-[#19231E] border border-zinc-200/70 dark:border-zinc-700/80 px-2 py-0.5 rounded-md">
                <Bath className="w-3 h-3 text-zinc-400 dark:text-zinc-400" />
                <span>{property.bathrooms} Bath</span>
              </div>
            )}

            <div className="flex items-center gap-1 bg-zinc-50 dark:bg-[#19231E] border border-zinc-200/70 dark:border-zinc-700/80 px-2 py-0.5 rounded-md">
              <Maximize2 className="w-3 h-3 text-zinc-400 dark:text-zinc-400" />
              <span>{property.areaSqFt} sq.ft</span>
            </div>

            <div className="bg-zinc-50 dark:bg-[#19231E] border border-zinc-200/70 dark:border-zinc-700/80 px-2 py-0.5 rounded-md text-zinc-700 dark:text-zinc-200">
              {property.furnishing}
            </div>
          </div>
        </div>

        {/* Footer Meta: Direct Owner / Verified */}
        <div className="mt-3.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-1 text-emerald-800 dark:text-emerald-400 font-medium">
            <Sparkles className="w-3 h-3" />
            <span>{property.brokerage === 0 ? 'Direct Owner Listing' : 'Standard Listing'}</span>
          </div>
          <span className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:group-hover:text-emerald-300 font-medium group-hover:translate-x-0.5 transition-transform">
            View details →
          </span>
        </div>
      </div>
    </article>
  );
};
