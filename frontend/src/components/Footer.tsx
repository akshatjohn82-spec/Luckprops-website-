import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { LuckpropsLogo } from './LuckpropsLogo';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  const topCities = [
    { name: 'Delhi NCR', path: '/locations/delhi' },
    { name: 'Noida', path: '/locations/noida' },
    { name: 'Gurgaon', path: '/locations/gurgaon' },
    { name: 'Bangalore', path: '/locations/bangalore' },
    { name: 'Mumbai', path: '/locations/mumbai' },
    { name: 'Kolkata', path: '/locations/kolkata' },
    { name: 'Ahmedabad', path: '/locations/ahmedabad' },
    { name: 'Chandigarh', path: '/locations/chandigarh' },
    { name: 'Indore', path: '/locations/indore' },
    { name: 'Dehradun', path: '/locations/dehradun' }
  ];

  return (
    <footer className="bg-[#121413] text-zinc-300 pt-16 pb-12 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-zinc-800/80">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <button
              onClick={() => navigate('/')}
              className="text-left cursor-pointer focus:outline-hidden"
              aria-label="Luckprops Home"
            >
              <LuckpropsLogo size="lg" inverted={true} showTagline={true} />
            </button>

            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              Apne ghar jesa kuch nahi. India’s curated rental marketplace for verified PGs, flats, private rooms, and family residences.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Verified Listings</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-medium">
                <span>Direct Owner Options</span>
              </div>
            </div>

            <div className="pt-2 text-xs text-zinc-400 space-y-1.5">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-zinc-500" />
                <span>concierge@luckprop.in</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                <a href="tel:+91991013875" className="hover:text-white transition-colors">
                  +91 99101 3875 (Call & WhatsApp)
                </a>
              </div>
            </div>
          </div>

          {/* Nav column 1: Rentals */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-100">
              Rental Spaces
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button onClick={() => navigate('/properties')} className="hover:text-white transition-colors cursor-pointer">
                  All Properties
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/pgs')} className="hover:text-white transition-colors cursor-pointer">
                  Verified PGs & Co-Living
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/flats')} className="hover:text-white transition-colors cursor-pointer">
                  Furnished Flats & Apartments
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/properties?type=Room')} className="hover:text-white transition-colors cursor-pointer">
                  Private Studio Rooms
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/properties?type=Independent House')} className="hover:text-white transition-colors cursor-pointer">
                  Independent Houses & Villas
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/properties?type=Commercial')} className="hover:text-white transition-colors cursor-pointer">
                  Commercial Offices
                </button>
              </li>
            </ul>
          </div>

          {/* Nav column 2: For Owners & Tenants */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-100">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button onClick={() => navigate('/how-it-works')} className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer text-emerald-400 font-medium">
                  <span>How It Works</span>
                  <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/list-property')} className="hover:text-white transition-colors flex items-center gap-1 cursor-pointer">
                  <span>List Your Property</span>
                  <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/favorites')} className="hover:text-white transition-colors cursor-pointer">
                  Saved Shortlists
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/dashboard')} className="hover:text-white transition-colors cursor-pointer">
                  Tenant Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/admin')} className="hover:text-white transition-colors cursor-pointer">
                  Admin Verification Panel
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  About LuckProp
                </button>
              </li>
            </ul>
          </div>

          {/* Nav column 3: Legal & Trust */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-zinc-100">
              Trust & Legal
            </h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  Verification Process
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  Transparent Pricing Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/terms')} className="hover:text-white transition-colors cursor-pointer">
                  Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/about')} className="hover:text-white transition-colors cursor-pointer">
                  Tenant Grievance Redressal
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Popular Cities directory tag strip */}
        <div className="py-6 border-b border-zinc-800/80">
          <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold mb-3">
            Popular Cities in India
          </p>
          <div className="flex flex-wrap gap-2">
            {topCities.map(city => (
              <button
                key={city.name}
                onClick={() => navigate(city.path)}
                className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs transition-colors cursor-pointer border border-zinc-800/80"
              >
                {city.name}
              </button>
            ))}
            <button
              onClick={() => navigate('/locations')}
              className="px-2.5 py-1 rounded-md bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/50 text-xs font-medium transition-colors border border-emerald-800/40 cursor-pointer"
            >
              All 28 States & UTs →
            </button>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} Luckprops Technologies Private Limited. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Made with precision for Indian rentals</span>
            <span className="text-emerald-500 font-medium">RERA Compliant Framework</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
