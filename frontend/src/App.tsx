import React, { useState, useEffect, useRef } from 'react';
import { Property, PropertyFilters, PropertyType } from './types';
import { getAllProperties, getPropertyBySlug, getPropertyById } from './data/db';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { CompareProvider } from './context/CompareContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AuthModal } from './components/modals/AuthModal';
import { CompareFloatingBar } from './components/property/CompareFloatingBar';
import { PropertyComparisonModal } from './components/modals/PropertyComparisonModal';

import { HomeView } from './views/HomeView';
import { PropertiesView } from './views/PropertiesView';
import { PropertyDetailView } from './views/PropertyDetailView';
import { ListPropertyView } from './views/ListPropertyView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { UserDashboardView } from './views/UserDashboardView';
import { LocationsDirectoryView } from './views/LocationsDirectoryView';
import { HowItWorksView } from './views/HowItWorksView';
import { DeveloperPortalView } from './views/DeveloperPortalView';

function AppContent() {
  const { user, openAuthModal, accessBlocked } = useAuth();

  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [properties, setProperties] = useState<Property[]>(() => getAllProperties());
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [activeFilters, setActiveFilters] = useState<PropertyFilters>({ sortBy: 'recommended' });

  // Automatically open sign in popup whenever a new visitor opens the public website
  useEffect(() => {
    if (accessBlocked) return;
    const isDevRoute = currentPath === '/developer-login' || currentPath === '/developer-portal';
    if (!user && !isDevRoute) {
      const hasPrompted = sessionStorage.getItem('luckprops_visitor_prompted');
      if (!hasPrompted) {
        sessionStorage.setItem('luckprops_visitor_prompted', 'true');
        const timer = setTimeout(() => {
          openAuthModal();
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [user, openAuthModal, currentPath, accessBlocked]);

  // Handle browser back/forward and initial path
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const lastTrackedPathRef = useRef<string | null>(null);

  // Sync route changes
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Route parser & Meta Pixel SPA route PageView tracking
  useEffect(() => {
    setProperties(getAllProperties());

    if (lastTrackedPathRef.current === null) {
      // Initial PageView is fired by index.html Meta Pixel snippet
      lastTrackedPathRef.current = currentPath;
    } else if (lastTrackedPathRef.current !== currentPath) {
      lastTrackedPathRef.current = currentPath;
      const fbqFn = (window as Window & { fbq?: (...args: unknown[]) => void }).fbq;
      if (typeof fbqFn === 'function') {
        fbqFn('track', 'PageView');
      }
    }

    if (currentPath.startsWith('/property/')) {
      const slugOrId = currentPath.replace('/property/', '');
      const prop = getPropertyBySlug(slugOrId) || getPropertyById(slugOrId);
      if (prop) {
        setSelectedProperty(prop);
      }
    } else {
      setSelectedProperty(null);
    }
  }, [currentPath]);

  // Handlers
  const handleSelectProperty = (prop: Property) => {
    setSelectedProperty(prop);
    navigate(`/property/${prop.slug}`);
  };

  const handleSearchFromHero = (params: {
    city?: string;
    propertyType?: PropertyType | 'All';
    budgetRange?: string;
    bhk?: string;
    searchQuery?: string;
  }) => {
    let maxRent: number | undefined = undefined;
    let minRent: number | undefined = undefined;

    if (params.budgetRange === 'under-15000') {
      maxRent = 15000;
    } else if (params.budgetRange === '15000-30000') {
      minRent = 15000;
      maxRent = 30000;
    } else if (params.budgetRange === '30000-60000') {
      minRent = 30000;
      maxRent = 60000;
    } else if (params.budgetRange === '60000-100000') {
      minRent = 60000;
      maxRent = 100000;
    } else if (params.budgetRange === 'above-100000') {
      minRent = 100000;
    }

    setActiveFilters({
      city: params.city || undefined,
      propertyType: params.propertyType,
      minRent,
      maxRent,
      bhk: params.bhk ? [params.bhk] : undefined,
      searchQuery: params.searchQuery || params.city || undefined,
      sortBy: 'recommended'
    });

    navigate('/properties');
  };

  const handleSelectCityFromDirectory = (cityName: string) => {
    setActiveFilters({
      city: cityName,
      searchQuery: cityName,
      sortBy: 'recommended'
    });
    navigate('/properties');
  };

  const handlePropertySubmitted = (_newProp: Property) => {
    setProperties(getAllProperties());
  };

  const isDeveloperRoute = currentPath === '/developer-login' || currentPath === '/developer-portal';

  if (accessBlocked) {
    const mins = Math.max(1, Math.ceil((accessBlocked.retryAfterSeconds || 1800) / 60));
    return (
      <div className="min-h-screen bg-[#0c100e] text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#131916] border border-zinc-700 rounded-2xl p-7 text-center shadow-2xl space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-rose-950/70 border border-rose-700/60 text-rose-300 text-[11px] font-bold uppercase tracking-wider">
            Security Access Restriction
          </div>
          <h1 className="text-xl font-bold text-white font-serif">Website Access Temporarily Blocked</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {accessBlocked.error}
          </p>
          <div className="p-3 rounded-xl bg-[#090c0b] border border-zinc-800 text-xs font-semibold text-rose-300">
            Access restricted for approximately {mins} minute{mins === 1 ? '' : 's'}.
          </div>
        </div>
      </div>
    );
  }

  // Dedicated private developer authentication & management portal
  if (isDeveloperRoute) {
    return <DeveloperPortalView navigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-zinc-900 dark:bg-[#090D0B] dark:text-zinc-100 selection:bg-[#0F3D2E] selection:text-white dark:selection:bg-emerald-500/30 dark:selection:text-emerald-100 font-sans antialiased transition-colors duration-200">
      {/* Sticky Header Navbar */}
      <Navbar currentPath={currentPath} navigate={navigate} />

      {/* Main View Router */}
      <div className="flex-1">
        {currentPath === '/' && (
          <HomeView
            properties={properties}
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
            onSearch={handleSearchFromHero}
          />
        )}

        {(currentPath === '/how-it-works' || currentPath === '/work-we-do') && (
          <HowItWorksView navigate={navigate} />
        )}

        {currentPath.startsWith('/properties') && (
          <PropertiesView
            initialFilters={activeFilters}
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath === '/pgs' && (
          <PropertiesView
            initialFilters={{ propertyType: 'PG', sortBy: 'recommended' }}
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath === '/flats' && (
          <PropertiesView
            initialFilters={{ propertyType: 'Flat', sortBy: 'recommended' }}
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath === '/favorites' && (
          <UserDashboardView
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath.startsWith('/property/') && (
          selectedProperty ? (
            <PropertyDetailView
              property={selectedProperty}
              navigate={navigate}
              onSelectSimilarProperty={handleSelectProperty}
            />
          ) : (
            <div className="max-w-xl mx-auto py-24 text-center px-4">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 font-serif">Property Not Found</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">The requested listing may have been rented or removed.</p>
              <button
                onClick={() => navigate('/properties')}
                className="mt-4 px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Back to Properties Catalog
              </button>
            </div>
          )
        )}

        {currentPath === '/list-property' && (
          <ListPropertyView
            navigate={navigate}
            onSubmittedSuccess={handlePropertySubmitted}
          />
        )}

        {currentPath === '/admin' && (
          <AdminDashboardView
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath === '/dashboard' && (
          <UserDashboardView
            onSelectProperty={handleSelectProperty}
            navigate={navigate}
          />
        )}

        {currentPath.startsWith('/locations') && (
          <LocationsDirectoryView
            onSelectCity={handleSelectCityFromDirectory}
            navigate={navigate}
          />
        )}
      </div>

      {/* Footer */}
      <Footer navigate={navigate} />

      {/* Floating Compare Tray */}
      <CompareFloatingBar />

      {/* Global Modals */}
      <AuthModal />
      <PropertyComparisonModal
        onSelectProperty={handleSelectProperty}
        navigate={navigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CompareProvider>
            <AppContent />
          </CompareProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
