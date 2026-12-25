import React from 'react';
import { Property, PropertyType } from '../types';
import { SearchBar } from '../components/search/SearchBar';
import { PropertyGrid } from '../components/property/PropertyGrid';
import { getAllCities } from '../data/locations';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
  ArrowRight, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  Key, 
  Clock, 
  Users, 
  Building2,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';

interface HomeViewProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
  navigate: (path: string) => void;
  onSearch: (params: {
    city?: string;
    propertyType?: PropertyType | 'All';
    budgetRange?: string;
    bhk?: string;
    searchQuery?: string;
  }) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  properties,
  onSelectProperty,
  navigate,
  onSearch
}) => {
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const featuredProperties = properties.filter(p => p.featured).slice(0, 6);
  const popularCities = getAllCities().slice(0, 8);

  const handleListProperty = () => {
    if (!user) {
      showToast('Sign In Required', 'Please sign in or create an account to list your property.', 'info');
      openAuthModal('owner');
      return;
    }
    navigate('/list-property');
  };

  const categories: {
    title: string;
    type: PropertyType;
    description: string;
    count: string;
    image: string;
  }[] = [
    {
      title: 'PGs & Co-Living',
      type: 'PG',
      description: 'Fully serviced spaces with daily meals, housekeeping & Wi-Fi',
      count: '3,400+ rooms',
      image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Flats & Apartments',
      type: 'Flat',
      description: 'Gated high-rises and residential floors for families & friends',
      count: '8,200+ flats',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Private Rooms',
      type: 'Room',
      description: 'Autonomous air-conditioned studios with ergonomic workspaces',
      count: '1,800+ rooms',
      image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Independent Houses',
      type: 'Independent House',
      description: 'Spacious villas, private compounds, and terrace garden bungalows',
      count: '950+ villas',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Commercial Spaces',
      type: 'Commercial',
      description: 'Grade-A tech hubs, plug-and-play offices & corporate suites',
      count: '620+ spaces',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
    },
    {
      title: 'Luxury Residences',
      type: 'Apartment',
      description: 'Sea-facing and golf-view penthouses with concierge services',
      count: '480+ penthouses',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
        {/* Subtle architectural backdrop */}
        <div className="absolute inset-0 -z-10 opacity-30 dark:opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(#0F3D2E_1px,transparent_1px)] dark:bg-[radial-gradient(#34D399_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0F3D2E] dark:bg-emerald-950/90 dark:border-emerald-700/60 dark:text-emerald-300 text-xs font-semibold tracking-wide shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Luckprops — Apne Ghar Jesa Kuch Nahi</span>
            <span className="w-1 h-1 rounded-full bg-emerald-400" />
            <span className="text-zinc-600 dark:text-zinc-300 font-normal">Zero Spam • Direct Owners</span>
          </div>

          {/* Editorial Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif tracking-tight text-zinc-950 dark:text-zinc-50 max-w-4xl mx-auto leading-[1.12]">
            <span className="sr-only">Luckprops: </span>
            Apne ghar jesa <br className="hidden sm:inline" />
            kuch <span className="italic font-serif text-[#0F3D2E] dark:text-emerald-400">nahi.</span>
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed font-normal">
            Discover verified PGs, flats, rooms, and rental properties across India’s premier tech corridors and residential neighborhoods.
          </p>

          {/* Primary Search Component */}
          <div className="pt-4 max-w-5xl mx-auto">
            <SearchBar onSearch={onSearch} />
          </div>

          {/* Quick Metrics Strip */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto border-t border-zinc-200/70 dark:border-zinc-800 text-left">
            <div className="px-3">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">100%</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Physically Verified</p>
            </div>
            <div className="px-3">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">₹0</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Direct From Owners</p>
            </div>
            <div className="px-3">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">&lt; 15 Mins</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Average Response Time</p>
            </div>
            <div className="px-3">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-50">12+ Cities</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Pan-India Network</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROPERTIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Handpicked & Inspected</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-zinc-950 dark:text-zinc-50 tracking-tight">
              Featured Properties
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Top-rated spaces with instant physical visit booking and clear pricing.
            </p>
          </div>

          <button
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-300 hover:border-zinc-400 bg-white text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:bg-[#131C18] dark:border-zinc-700 dark:hover:border-emerald-500/60 dark:text-zinc-100 dark:hover:bg-[#192620] transition-all shadow-2xs self-start sm:self-auto cursor-pointer"
          >
            <span>View All Properties</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <PropertyGrid
          properties={featuredProperties}
          onPropertyClick={onSelectProperty}
        />
      </section>

      {/* 3. EXPLORE BY PROPERTY TYPE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
            Curated Categories
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-zinc-950 dark:text-zinc-50 tracking-tight">
            Find the right space for your lifestyle
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Whether you are a solo student, a high-growth founder, or relocating your entire family.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(cat => (
            <div
              key={cat.title}
              onClick={() => onSearch({ propertyType: cat.type })}
              className="group relative rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80 cursor-pointer shadow-xs hover:shadow-md transition-all"
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out opacity-85"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />

              <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                    {cat.count}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white group-hover:bg-[#0F3D2E] transition-colors">
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
                <h3 className="text-xl font-bold tracking-tight text-white mb-1 font-serif">
                  {cat.title}
                </h3>
                <p className="text-xs text-zinc-300 line-clamp-2 font-normal leading-relaxed">
                  {cat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. POPULAR LOCATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
              Pan-India Hubs
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-zinc-950 dark:text-zinc-50 tracking-tight mt-1">
              Explore properties by location
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Deep locality coverage across Tier 1 metros and emerging high-growth tech cities.
            </p>
          </div>

          <button
            onClick={() => navigate('/locations')}
            className="text-xs font-bold text-[#0F3D2E] hover:text-[#164E3B] dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Explore All 28 States & UTs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {popularCities.map(city => (
            <div
              key={city.cityId}
              onClick={() => onSearch({ city: city.cityName, searchQuery: city.cityName })}
              className="group relative rounded-xl overflow-hidden aspect-[4/3] bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 cursor-pointer shadow-2xs hover:shadow-md transition-all"
            >
              <img
                src={city.image}
                alt={city.cityName}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-sm font-bold tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                  {city.cityName}
                </p>
                <p className="text-[11px] text-zinc-300">
                  {city.stateName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. HOW LUCKPROPS WORKS (OPERATIONAL SERVICES PREVIEW) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-[#111915] rounded-3xl border border-zinc-200/90 dark:border-zinc-800 p-6 sm:p-10 lg:p-12 shadow-sm space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
                Full-Service Operations
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight mt-1">
                How Luckprops Works
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-xl">
                We handle the heavy lifting on the ground so Indian tenants and landlords never face broker extortion, fake photos, or legal uncertainties.
              </p>
            </div>

            <button
              onClick={() => navigate('/how-it-works')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold shadow-2xs transition-all self-start sm:self-auto cursor-pointer"
            >
              <span>Explore How It Works</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-300 dark:text-zinc-950" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div 
              onClick={() => navigate('/how-it-works')}
              className="p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#17211C] border border-zinc-200/80 dark:border-zinc-700/80 hover:border-[#0F3D2E] dark:hover:border-emerald-500/70 hover:shadow-xs transition-all cursor-pointer space-y-2 group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100/70 dark:bg-emerald-950 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors">
                Physical On-Site Audits
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Laser measurement, water/electricity check, and unfiltered 4K photos by Luckprops inspectors.
              </p>
            </div>

            <div 
              onClick={() => navigate('/how-it-works')}
              className="p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#17211C] border border-zinc-200/80 dark:border-zinc-700/80 hover:border-[#0F3D2E] dark:hover:border-emerald-500/70 hover:shadow-xs transition-all cursor-pointer space-y-2 group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100/70 dark:bg-emerald-950 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center font-bold">
                <Award className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors">
                Direct Owner Connect
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Direct verified contact with authenticated title-holders, saving up to ₹1.5L in middleman fees.
              </p>
            </div>

            <div 
              onClick={() => navigate('/how-it-works')}
              className="p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#17211C] border border-zinc-200/80 dark:border-zinc-700/80 hover:border-[#0F3D2E] dark:hover:border-emerald-500/70 hover:shadow-xs transition-all cursor-pointer space-y-2 group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100/70 dark:bg-emerald-950 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center font-bold">
                <Key className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors">
                Assisted Property Tours
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Dedicated local Relationship Managers coordinate gates and accompany you on in-person tours.
              </p>
            </div>

            <div 
              onClick={() => navigate('/how-it-works')}
              className="p-5 rounded-2xl bg-[#FAF9F6] dark:bg-[#17211C] border border-zinc-200/80 dark:border-zinc-700/80 hover:border-[#0F3D2E] dark:hover:border-emerald-500/70 hover:shadow-xs transition-all cursor-pointer space-y-2 group"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100/70 dark:bg-emerald-950 text-[#0F3D2E] dark:text-emerald-300 flex items-center justify-center font-bold">
                <Clock className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              </div>
              <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-[#0F3D2E] dark:group-hover:text-emerald-300 transition-colors">
                E-Stamped Agreements
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Lawyer-vetted tenancy agreements with official state stamp duty and remote Aadhaar e-Sign in 24 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. THE LUCKPROP VERIFICATION STANDARD (TRUST PILLAR) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#18231E] dark:bg-[#121D18] rounded-3xl p-8 sm:p-12 text-white border border-emerald-900/40 dark:border-emerald-700/50 relative overflow-hidden shadow-xl">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />
          
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/50 border border-emerald-700/60 text-emerald-300 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>The Luckprops Promise</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-tight">
              Real spaces. Real owners. Zero surprises.
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              We built Luckprops because finding a home in India shouldn't feel like navigating an obstacle course of fake photos, unverified brokers, and hidden charges.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-emerald-800/40">
              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-800/60 flex items-center justify-center text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-white">In-Person Audit</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Every property undergoes geo-tagged verification and photography.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-800/60 flex items-center justify-center text-emerald-300">
                  <Key className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-white">Direct Owner Access</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Connect instantly via phone or WhatsApp with authentic property owners.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-800/60 flex items-center justify-center text-emerald-300">
                  <Clock className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-sm text-white">1-Click Visit Booking</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Reserve convenient time slots for in-person walk-throughs online.
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={handleListProperty}
                className="px-5 py-2.5 rounded-xl bg-white text-zinc-900 hover:bg-zinc-100 text-xs font-bold transition-colors cursor-pointer"
              >
                List Your Property (Free)
              </button>
              <button
                onClick={() => navigate('/properties')}
                className="px-5 py-2.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-900 text-emerald-200 border border-emerald-700/60 text-xs font-semibold transition-colors cursor-pointer"
              >
                Explore Rental Catalog
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
