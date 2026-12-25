import React, { useState, useEffect, useCallback } from 'react';
import { PropertyImage } from '../../types';
import { ChevronLeft, ChevronRight, Maximize2, X, Image as ImageIcon } from 'lucide-react';

interface PropertyGalleryProps {
  images: PropertyImage[];
  title: string;
}

export const PropertyGallery: React.FC<PropertyGalleryProps> = ({ images, title }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const safeImages = images && images.length > 0 ? images : [
    { id: 'placeholder', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', isCover: true, caption: 'Property Photo' }
  ];

  const handlePrev = useCallback(() => {
    setActiveIndex(prev => (prev === 0 ? safeImages.length - 1 : prev - 1));
  }, [safeImages.length]);

  const handleNext = useCallback(() => {
    setActiveIndex(prev => (prev === safeImages.length - 1 ? 0 : prev + 1));
  }, [safeImages.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, handlePrev, handleNext]);

  return (
    <div className="space-y-3">
      {/* Main Large Display Card */}
      <div className="relative aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.2/1] w-full rounded-2xl overflow-hidden bg-zinc-900 group shadow-xs">
        <img
          src={safeImages[activeIndex]?.url}
          alt={`${title} - ${safeImages[activeIndex]?.caption || 'Photo'}`}
          className="w-full h-full object-cover select-none"
          referrerPolicy="no-referrer"
        />

        {/* Top bar indicators */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
          <div className="bg-black/60 backdrop-blur-xs text-white text-xs px-3 py-1 rounded-full flex items-center gap-1.5 font-medium">
            <ImageIcon className="w-3.5 h-3.5 text-zinc-300" />
            <span>{activeIndex + 1} / {safeImages.length}</span>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            aria-label="Open fullscreen gallery"
            className="pointer-events-auto bg-black/60 hover:bg-black/80 backdrop-blur-xs text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View Fullscreen</span>
          </button>
        </div>

        {/* Previous / Next buttons */}
        {safeImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-zinc-800 shadow-md flex items-center justify-center transition-transform active:scale-90 opacity-90 group-hover:opacity-100 z-10 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-zinc-800 shadow-md flex items-center justify-center transition-transform active:scale-90 opacity-90 group-hover:opacity-100 z-10 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom caption bar */}
        {safeImages[activeIndex]?.caption && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white text-xs sm:text-sm font-medium">
            <p className="max-w-xl truncate">{safeImages[activeIndex]?.caption}</p>
          </div>
        )}
      </div>

      {/* Thumbnail Navigation Strip */}
      {safeImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          {safeImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative shrink-0 w-20 sm:w-24 aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                activeIndex === idx
                  ? 'border-[#0F3D2E] dark:border-emerald-400 ring-2 ring-[#0F3D2E]/20 dark:ring-emerald-400/30 scale-98'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img.url}
                alt={`Thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-white pb-2 border-b border-white/10">
            <div>
              <h4 className="font-semibold text-sm truncate max-w-md">{title}</h4>
              <p className="text-xs text-zinc-400">
                Photo {activeIndex + 1} of {safeImages.length}
                {safeImages[activeIndex]?.caption ? ` — ${safeImages[activeIndex]?.caption}` : ''}
              </p>
            </div>
            <button
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
              aria-label="Close fullscreen"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center py-4">
            <img
              src={safeImages[activeIndex]?.url}
              alt={title}
              className="max-h-[80vh] max-w-[90vw] object-contain rounded-lg"
              referrerPolicy="no-referrer"
            />

            {safeImages.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="flex justify-center gap-2 overflow-x-auto py-2">
            {safeImages.map((img, idx) => (
              <button
                key={img.id || idx}
                onClick={() => setActiveIndex(idx)}
                className={`w-14 h-10 rounded-md overflow-hidden border-2 ${
                  activeIndex === idx ? 'border-emerald-400 opacity-100' : 'border-transparent opacity-40 hover:opacity-80'
                }`}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
