import React from 'react';
import { useCompare } from '../../context/CompareContext';
import { Scale, X, ArrowRight, Trash2 } from 'lucide-react';

export const CompareFloatingBar: React.FC = () => {
  const { selectedProperties, openCompareModal, removeFromCompare, clearCompare } = useCompare();

  if (selectedProperties.length === 0) return null;

  return (
    <aside
      aria-label="Property comparison tray"
      className="fixed bottom-16 sm:bottom-4 inset-x-0 z-40 flex justify-center px-3 sm:px-4 pointer-events-none animate-in slide-in-from-bottom-5 duration-300"
    >
      <div className="pointer-events-auto bg-zinc-950/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-zinc-700/80 px-3.5 sm:px-4 py-2.5 sm:py-3 max-w-2xl w-full flex items-center justify-between gap-2.5 sm:gap-4">
        
        {/* Left Info & Items */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs sm:text-sm text-zinc-100">
                Compare Properties
              </span>
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-extrabold">
                {selectedProperties.length}/3
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden sm:block truncate">
              {selectedProperties.map(p => p.bhk).join(', ')} selected side-by-side
            </p>
          </div>
        </div>

        {/* Selected Thumbnails */}
        <div className="hidden md:flex items-center gap-2">
          {selectedProperties.map(prop => (
            <div 
              key={prop.id}
              className="relative group w-10 h-10 rounded-lg overflow-hidden border border-zinc-700 shrink-0"
              title={prop.title}
            >
              <img 
                src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=100&q=80'} 
                alt={prop.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromCompare(prop.id);
                }}
                className="absolute inset-0 bg-black/70 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                title="Remove from compare"
              >
                <X className="w-3.5 h-3.5 text-rose-400" />
              </button>
            </div>
          ))}
        </div>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="p-2 text-zinc-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
            title="Clear all"
            aria-label="Clear all compared properties"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            id="compare-tray-open-btn"
            type="button"
            onClick={openCompareModal}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Compare Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </aside>
  );
};
