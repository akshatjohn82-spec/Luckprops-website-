import React, { useState } from 'react';
import { Property, VisitSchedule, PropertyEnquiry } from '../types';
import { 
  getFavoriteProperties, 
  getAllVisitSchedules, 
  getAllEnquiries, 
  getAllProperties 
} from '../data/db';
import { useAuth } from '../context/AuthContext';
import { PropertyCard } from '../components/property/PropertyCard';
import { 
  Heart, 
  Calendar, 
  MessageSquare, 
  Building2, 
  User, 
  ShieldCheck, 
  Phone, 
  Mail,
  Plus
} from 'lucide-react';

interface UserDashboardViewProps {
  onSelectProperty: (property: Property) => void;
  navigate: (path: string) => void;
}

export const UserDashboardView: React.FC<UserDashboardViewProps> = ({
  onSelectProperty,
  navigate
}) => {
  const { user, switchRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'favorites' | 'visits' | 'enquiries' | 'listings'>('favorites');

  const [favorites, setFavorites] = useState<Property[]>(() => getFavoriteProperties());
  const [visits, setVisits] = useState<VisitSchedule[]>(() => getAllVisitSchedules());
  const [enquiries, setEnquiries] = useState<PropertyEnquiry[]>(() => getAllEnquiries());
  const [allProps] = useState<Property[]>(() => getAllProperties());

  const myListings = allProps.filter(p => p.owner.id === user?.id || p.owner.name.toLowerCase().includes(user?.name.toLowerCase() || ''));

  const refreshFavorites = () => {
    setFavorites(getFavoriteProperties());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Profile Banner */}
      <div className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xl font-bold flex items-center justify-center">
            {user?.name.charAt(0) || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-[#0F3D2E] dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                {user?.role} Account
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {user?.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {user?.phone}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate('/list-property')}
            className="px-4 py-2 rounded-xl bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold hover:bg-[#164E3B] dark:hover:bg-emerald-400 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>List a Space</span>
          </button>
        </div>
      </div>

      {/* Tabs (Responsive horizontal scroll for mobile) */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 space-x-6 overflow-x-auto whitespace-nowrap pb-0.5">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'favorites'
              ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Saved Shortlists ({favorites.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('visits')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'visits'
              ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>My Scheduled Visits ({visits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('enquiries')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'enquiries'
              ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Owner Enquiries ({enquiries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'listings'
              ? 'border-[#0F3D2E] dark:border-emerald-400 text-[#0F3D2E] dark:text-emerald-300'
              : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>My Listed Properties ({myListings.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'favorites' && (
          <div>
            {favorites.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <Heart className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base">No saved properties yet</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  Click the heart icon on any property card to save it here for fast comparison.
                </p>
                <button
                  onClick={() => navigate('/properties')}
                  className="mt-4 px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-lg"
                >
                  Explore Properties
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.map(prop => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    onClick={() => onSelectProperty(prop)}
                    onFavoriteChange={refreshFavorites}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'visits' && (
          <div className="space-y-4">
            {visits.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <Calendar className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base">No site visits scheduled yet</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Book a free physical walkthrough from any property detail page.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visits.map(v => (
                  <div key={v.id} className="p-4 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{v.propertyTitle}</h4>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{v.propertyCity}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        v.status === 'confirmed' ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                      }`}>
                        {v.status}
                      </span>
                    </div>

                    <div className="p-2.5 bg-zinc-50 dark:bg-[#17211C] rounded-xl border border-zinc-100 dark:border-zinc-800 text-xs flex items-center justify-between">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">Scheduled Date:</span>
                      <span className="font-semibold text-[#0F3D2E] dark:text-emerald-300">📅 {v.preferredDate} ({v.preferredTimeSlot})</span>
                    </div>

                    <div className="text-[11px] text-zinc-400">
                      Contact: {v.userName} • {v.userPhone}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'enquiries' && (
          <div className="space-y-3">
            {enquiries.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <MessageSquare className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base">No direct enquiries sent</h3>
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map(enq => (
                  <div key={enq.id} className="p-4 bg-white dark:bg-[#121A16] rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{enq.propertyTitle}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{enq.propertyLocation}</p>
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-[#17211C] p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                      "{enq.message}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'listings' && (
          <div>
            {myListings.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <Building2 className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <h3 className="font-bold text-zinc-800 dark:text-zinc-100 text-base">You haven't listed any properties yet</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                  List your PG, Flat, or Room for free and connect with verified tenants across India.
                </p>
                <button
                  onClick={() => navigate('/list-property')}
                  className="mt-4 px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-lg"
                >
                  List Property Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myListings.map(prop => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    onClick={() => onSelectProperty(prop)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
