import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCompare } from '../../context/CompareContext';
import { useTheme } from '../../context/ThemeContext';
import { getFavoriteIds } from '../../data/db';
import { LuckpropsLogo } from '../ui/LuckpropsLogo';
import { 
  Building2, 
  Heart, 
  PlusCircle, 
  User, 
  Menu, 
  X, 
  ShieldCheck, 
  LogOut, 
  SlidersHorizontal,
  ChevronDown,
  Scale,
  Phone,
  Sun,
  Moon
} from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, navigate }) => {
  const { user, isStaff, logout, openAuthModal, switchRole } = useAuth();
  const { showToast } = useToast();
  const { selectedProperties, openCompareModal } = useCompare();
  const { isDark, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const updateCount = () => {
      setFavCount(getFavoriteIds().length);
    };
    updateCount();
    window.addEventListener('storage', updateCount);
    const interval = setInterval(updateCount, 1500);
    return () => {
      window.removeEventListener('storage', updateCount);
      clearInterval(interval);
    };
  }, []);

  const handleListPropertyClick = () => {
    if (!user) {
      showToast('Sign In Required', 'Please sign in or create an account to list your property.', 'info');
      openAuthModal('owner');
      return;
    }
    navigate('/list-property');
  };

  const navLinks = [
    { label: 'Properties', path: '/properties' },
    { label: 'How It Works', path: '/how-it-works' },
    { label: 'PGs', path: '/pgs' },
    { label: 'Flats', path: '/flats' },
    { label: 'Locations', path: '/locations' },
    { label: 'About', path: '/about' }
  ];

  return (
    <header
      id="luckprops-navbar"
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-[#FAF9F6]/95 dark:bg-[#0E1512]/95 backdrop-blur-md shadow-xs border-b border-zinc-200/80 dark:border-zinc-800 py-2.5'
          : 'bg-[#FAF9F6] dark:bg-[#0E1512] border-b border-zinc-200/50 dark:border-zinc-800/80 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden"
            aria-label="Luckprops Home"
          >
            <LuckpropsLogo size="md" showTagline={true} />
          </button>

          {/* Desktop Center Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(link => {
              const isActive = currentPath === link.path || 
                (link.path === '/how-it-works' && currentPath === '/work-we-do') || 
                (link.path !== '/' && currentPath.startsWith(link.path));
              return (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0F3D2E] bg-emerald-50/80 dark:text-emerald-300 dark:bg-emerald-950/80 font-semibold'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/70 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800/80'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Admin & Dev only direct access button */}
          {isStaff && (
            <>
              <button
                id="nav-admin-requests-btn"
                onClick={() => navigate('/admin')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D2E] text-white hover:bg-[#164E3B] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-xs font-bold shadow-xs transition-all cursor-pointer border border-emerald-700/60 dark:border-emerald-400/40 animate-in fade-in"
                title="Admin & Dev Requests Portal"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 dark:text-white" />
                <span>Admin Requests</span>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-zinc-950 font-extrabold text-[10px]">
                  {user?.role === 'dev' ? 'Dev' : 'Admin'}
                </span>
              </button>

              <button
                onClick={() => navigate('/admin')}
                className="sm:hidden p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-[#0F3D2E] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700"
                title="Admin Requests Portal"
                aria-label="Admin Requests Portal"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
              </button>
            </>
          )}

          {/* Theme Switcher Button (Light <-> Dark) */}
          <button
            id="nav-theme-toggle-btn"
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-300 hover:border-zinc-400 bg-white hover:bg-zinc-50 text-zinc-700 dark:bg-[#16221C] dark:border-emerald-700/60 dark:hover:border-emerald-400 dark:hover:bg-[#1D2D25] dark:text-amber-300 text-xs font-semibold shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-300" />
                <span className="hidden xl:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-zinc-700" />
                <span className="hidden xl:inline">Dark</span>
              </>
            )}
          </button>

          {/* Compare shortcut if any selected */}
          {selectedProperties.length > 0 && (
            <button
              id="nav-compare-btn"
              onClick={openCompareModal}
              className="relative p-2 rounded-full text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950 dark:hover:bg-emerald-900 dark:border-emerald-700 transition-colors cursor-pointer"
              title={`Compare (${selectedProperties.length}/3 properties)`}
              aria-label="Compare properties"
            >
              <Scale className="w-4 h-4 text-[#0F3D2E] dark:text-emerald-300" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-700 dark:bg-emerald-500 text-white dark:text-zinc-950 text-[10px] font-bold flex items-center justify-center">
                {selectedProperties.length}
              </span>
            </button>
          )}

          {/* Favorites shortcut */}
          <button
            id="nav-favorites-btn"
            onClick={() => navigate('/favorites')}
            className="relative p-2 rounded-full text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer focus:outline-hidden"
            title="Saved Properties"
            aria-label="Saved Properties"
          >
            <Heart className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
            {favCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-[10px] font-bold flex items-center justify-center">
                {favCount}
              </span>
            )}
          </button>

          {/* List Your Property CTA (Prompts sign-in if unauthenticated) */}
          <button
            id="nav-list-property-btn"
            onClick={handleListPropertyClick}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-zinc-300 hover:border-zinc-400 bg-white text-zinc-800 dark:bg-[#141E19] dark:border-zinc-700 dark:hover:border-emerald-500/60 dark:text-zinc-100 dark:hover:bg-[#1A2821] text-xs font-semibold shadow-2xs hover:bg-zinc-50 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#0F3D2E] dark:text-emerald-400" />
            <span>List Property</span>
          </button>

          {/* User Profile / Sign In */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-emerald-900 flex items-center justify-center text-xs font-bold text-zinc-700 dark:text-emerald-200">
                    {user.name.charAt(0)}
                  </div>
                )}
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[100px] leading-tight">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-400 capitalize leading-none">
                    {user.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
              </button>

              {/* Dropdown Menu */}
              {isUserDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#131C18] rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-800">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{user.name}</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{user.email}</p>
                      <span className="inline-block mt-1 px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-medium rounded-sm uppercase tracking-wide">
                        Role: {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          navigate('/dashboard');
                          setIsUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/70 flex items-center gap-2 cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                        <span>My Dashboard & Saved</span>
                      </button>

                      {user.role === 'owner' && (
                        <button
                          onClick={() => {
                            navigate('/list-property');
                            setIsUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 flex items-center gap-2 cursor-pointer font-medium"
                        >
                          <PlusCircle className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>List a New Property</span>
                        </button>
                      )}
                      
                      {isStaff && (
                        <button
                          onClick={() => {
                            navigate('/admin');
                            setIsUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/60 flex items-center gap-2 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>Admin Requests Portal</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-zinc-100 dark:border-zinc-800 pt-1">
                      <button
                        onClick={() => {
                          logout();
                          setIsUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              id="nav-signin-btn"
              onClick={() => openAuthModal()}
              className="px-4 py-1.5 rounded-lg bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Toggle navigation"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-[#0E1512] px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200 shadow-md">
          <div className="space-y-1">
            {navLinks.map(link => {
              const isActive = currentPath === link.path || 
                (link.path === '/how-it-works' && currentPath === '/work-we-do') || 
                (link.path !== '/' && currentPath.startsWith(link.path));
              return (
                <button
                  key={link.path}
                  onClick={() => {
                    navigate(link.path);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                    isActive 
                      ? 'bg-emerald-100/70 text-[#0F3D2E] dark:bg-emerald-950 dark:text-emerald-300 font-bold' 
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Compare shortcut if properties are in compare */}
          {selectedProperties.length > 0 && (
            <button
              onClick={() => {
                openCompareModal();
                setIsMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-[#0F3D2E] dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 text-xs font-bold flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Compare Selected Properties</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-[10px] font-extrabold">
                {selectedProperties.length}/3
              </span>
            </button>
          )}

          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 flex flex-col gap-2.5">
            <button
              onClick={() => {
                handleListPropertyClick();
                setIsMobileMenuOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-bold flex items-center justify-center gap-2 shadow-xs"
            >
              <PlusCircle className="w-4 h-4 text-emerald-300 dark:text-zinc-950" />
              <span>List Your Property (Free)</span>
            </button>

            {user ? (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigate('/dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 rounded-xl text-zinc-800 dark:text-zinc-200 hover:bg-white dark:hover:bg-zinc-800 text-center"
                >
                  My Dashboard
                </button>
                {isStaff && (
                  <button
                    onClick={() => {
                    navigate('/admin');
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex-1 py-2 text-xs font-bold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950 rounded-xl text-emerald-800 dark:text-emerald-300 text-center flex items-center justify-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                openAuthModal();
                setIsMobileMenuOpen(false);
              }}
              className="w-full py-2.5 text-xs font-bold border border-zinc-300 dark:border-zinc-700 rounded-xl text-zinc-800 dark:text-zinc-100 bg-white dark:bg-[#141E19] text-center"
            >
              Sign In / Register
            </button>
          )}

          {/* Quick Support Desk Call for Mobile */}
          <a
            href="tel:+91991013875"
            className="w-full py-2 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors text-center"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Support Desk: +91 99101 3875</span>
          </a>
        </div>
      </div>
    )}
    </header>
  );
};
