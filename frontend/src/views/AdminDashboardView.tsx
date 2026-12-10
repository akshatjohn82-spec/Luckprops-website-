import React, { useState, useEffect } from 'react';
import { Property, PropertyEnquiry, VisitSchedule, WorkRequest, AdminNotification } from '../types';
import { 
  getAllProperties, 
  saveProperties,
  updatePropertyStatus, 
  deleteProperty, 
  getAllEnquiries, 
  getAllVisitSchedules,
  updateVisitStatus,
  getAdminNotifications,
  markAdminNotificationRead
} from '../data/db';
import {
  fetchApiWorkRequests,
  fetchApiEnquiries,
  fetchApiVisits,
  updateApiPropertyStatus
} from '../utils/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Sparkles, 
  MessageSquare, 
  Calendar, 
  Building2, 
  Search, 
  Eye, 
  TrendingUp, 
  AlertCircle,
  Briefcase,
  Phone,
  Bell,
  Check,
  X,
  MapPin,
  ExternalLink,
  ShieldAlert,
  Lock
} from 'lucide-react';

interface AdminDashboardViewProps {
  onSelectProperty: (property: Property) => void;
  navigate: (path: string) => void;
}

type TabType = 'requests' | 'interests' | 'properties' | 'enquiries' | 'visits' | 'workRequests';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onSelectProperty,
  navigate
}) => {
  const { user, isStaff, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const [properties, setProperties] = useState<Property[]>(() => getAllProperties());
  const [enquiries, setEnquiries] = useState<PropertyEnquiry[]>(() => getAllEnquiries());
  const [visits, setVisits] = useState<VisitSchedule[]>(() => getAllVisitSchedules());
  const [workRequests, setWorkRequests] = useState<WorkRequest[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>(() => getAdminNotifications());
  const [activeTab, setActiveTab] = useState<TabType>('requests');
  const [searchTerm, setSearchTerm] = useState('');
  const [propertyFilter, setPropertyFilter] = useState<'all' | 'published' | 'pending' | 'rejected'>('all');
  
  // Custom dialog state (never use window.confirm which is blocked in iframes!)
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [propertyToReject, setPropertyToReject] = useState<Property | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const refreshData = async () => {
    setProperties(getAllProperties());
    setEnquiries(getAllEnquiries());
    setVisits(getAllVisitSchedules());
    setNotifications(getAdminNotifications());

    if (!isStaff) {
      setWorkRequests([]);
      return;
    }

    const [wr, apiEnquiries, apiVisits, notifRes, allPropsRes] = await Promise.all([
      fetchApiWorkRequests(),
      fetchApiEnquiries(),
      fetchApiVisits(),
      fetch('/api/admin/notifications', { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/properties?status=all', { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);

    setWorkRequests(wr);
    if (apiEnquiries.length > 0) setEnquiries(apiEnquiries);
    if (apiVisits.length > 0) setVisits(apiVisits);
    if (notifRes && Array.isArray(notifRes.notifications) && notifRes.notifications.length > 0) {
      setNotifications(notifRes.notifications);
    }
    if (allPropsRes && Array.isArray(allPropsRes.properties) && allPropsRes.properties.length > 0) {
      const localMap = new Map(getAllProperties().map((p) => [p.id, p]));
      for (const p of allPropsRes.properties as Property[]) {
        localMap.set(p.id, p);
      }
      setProperties(Array.from(localMap.values()));
    }
  };

  useEffect(() => {
    refreshData();
  }, [isStaff]);

  const handleStatusChange = (id: string, status: 'published' | 'pending' | 'rejected') => {
    updatePropertyStatus(id, status);

    if (status === 'published') {
      fetch(`/api/admin/listing-requests/${id}/accept`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      }).catch(() => {});
    } else if (status === 'rejected') {
      fetch(`/api/admin/listing-requests/${id}/reject`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Admin rejected' })
      }).catch(() => {});
    } else {
      updateApiPropertyStatus(id, status).catch(() => {});
    }

    refreshData();
    showToast(`Property listing marked as ${status.toUpperCase()}`, '', 'info');
  };

  const handleToggleVerified = (id: string, current: boolean) => {
    const updated = properties.map(p => p.id === id ? { ...p, verified: !current } : p);
    saveProperties(updated);
    fetch(`/api/properties/${id}/toggle-verified`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    }).catch(() => {});
    refreshData();
    showToast(current ? 'Verification badge removed' : 'Property Verified by Admin', '', 'success');
  };

  const handleToggleFeatured = (id: string, current: boolean) => {
    const updated = properties.map(p => p.id === id ? { ...p, featured: !current } : p);
    saveProperties(updated);
    fetch(`/api/properties/${id}/toggle-featured`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    }).catch(() => {});
    refreshData();
    showToast(current ? 'Removed from Featured' : 'Added to Featured Showcase', '', 'success');
  };

  // Safe deletion with zero window.confirm dependency
  const triggerDeleteListing = (prop: Property) => {
    setPropertyToDelete(prop);
  };

  const confirmDeleteProperty = () => {
    if (!propertyToDelete) return;
    const deletedId = propertyToDelete.id;
    const deletedTitle = propertyToDelete.title;
    deleteProperty(deletedId);
    fetch(`/api/properties/${deletedId}`, {
      method: 'DELETE',
      credentials: 'include'
    }).catch(() => {});
    refreshData();
    showToast('Listing Removed Permanently', `"${deletedTitle}" has been deleted.`, 'error');
    setPropertyToDelete(null);
  };

  const handleAcceptRequest = (prop: Property) => {
    handleStatusChange(prop.id, 'published');
    showToast('Listing Request Accepted!', `"${prop.title}" is now published and live.`, 'success');
  };

  const handleOpenRejectModal = (prop: Property) => {
    setPropertyToReject(prop);
    setRejectReason('Details could not be verified or missing photos.');
  };

  const confirmRejectRequest = () => {
    if (!propertyToReject) return;
    updatePropertyStatus(propertyToReject.id, 'rejected');
    fetch(`/api/admin/listing-requests/${propertyToReject.id}/reject`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: rejectReason })
    }).catch(() => {});

    refreshData();
    showToast('Listing Request Rejected', `Status updated to Rejected.`, 'info');
    setPropertyToReject(null);
  };

  const handleVisitStatusChange = (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    updateVisitStatus(id, status);
    fetch(`/api/visits/${id}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => {});
    refreshData();
    showToast(`Visit updated to ${status}`, '', 'info');
  };

  const handleWorkRequestStatusChange = (id: string, status: WorkRequest['status'], toastTitle: string, toastTone: 'success' | 'info') => {
    const updated = workRequests.map(w => w.id === id ? { ...w, status } : w);
    setWorkRequests(updated);
    fetch(`/api/work-requests/${id}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch(() => {});
    showToast(toastTitle, '', toastTone);
  };

  const pendingSubmissions = properties.filter(p => p.status === 'pending');
  const publishedCount = properties.filter(p => p.status === 'published').length;
  const unreadNotifsCount = notifications.filter(n => n.status === 'unread').length;

  const filteredProperties = properties.filter(p => {
    if (propertyFilter !== 'all' && p.status !== propertyFilter) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.title.toLowerCase().includes(term) ||
      p.city.toLowerCase().includes(term) ||
      p.locality.toLowerCase().includes(term) ||
      p.owner.name.toLowerCase().includes(term)
    );
  });

  // Only accessible to admins and devs
  if (!isStaff) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-5 animate-in fade-in duration-200">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold uppercase tracking-wider">
            Protected Staff Area
          </span>
          <h2 className="text-2xl font-bold text-zinc-950 font-serif">
            Admin & Developer Access Only
          </h2>
          <p className="text-xs text-zinc-600 max-w-md mx-auto">
            The requests moderation center, dual-admin notification stream, and property verification controls are restricted exclusively to authorized administrators and developers.
          </p>
        </div>

        <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-600 max-w-sm mx-auto flex items-center gap-2.5 text-left">
          <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
          <span>
            Current status: <strong className="text-zinc-900">{user ? `${user.name} (${user.role})` : 'Guest (Not signed in)'}</strong>
          </span>
        </div>

        <div className="pt-2 max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('admin')}
              className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              Sign In with Authorized Credentials
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 rounded-xl border border-zinc-300 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 text-xs font-medium transition-colors cursor-pointer"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#0F3D2E] text-xs font-bold uppercase tracking-wider">
              Administration Portal
            </span>
            <span className="text-xs text-zinc-500">Live Dual-Admin Sync</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 mt-1">
            Platform Moderation & Requests Center
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Support Desk (+91 99101 3875) &amp; Authorized Operations Team notifications active
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              pendingSubmissions.length > 0 
                ? 'bg-amber-500 hover:bg-amber-600 text-zinc-950 shadow-xs animate-pulse' 
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>Check Requests ({pendingSubmissions.length})</span>
          </button>

          <button
            onClick={() => navigate('/list-property')}
            className="px-3.5 py-2 rounded-xl bg-[#0F3D2E] text-white text-xs font-semibold hover:bg-[#164E3B] transition-colors shadow-2xs cursor-pointer"
          >
            + Add New Property
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div 
          onClick={() => setActiveTab('requests')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-2xs space-y-1 ${
            activeTab === 'requests' ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-300' : 'bg-white border-amber-200 bg-amber-50/30 hover:bg-amber-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs text-amber-900 font-bold">Listing Requests</p>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          </div>
          <p className="text-2xl font-extrabold text-amber-950">{pendingSubmissions.length}</p>
          <p className="text-[11px] text-amber-800">Pending accept/reject</p>
        </div>

        <div 
          onClick={() => setActiveTab('interests')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-2xs space-y-1 ${
            activeTab === 'interests' ? 'border-emerald-400 bg-emerald-50/70 ring-2 ring-emerald-300' : 'bg-white border-zinc-200/90 hover:bg-zinc-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-600 font-medium">Tenant Interests</p>
            <Bell className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <p className="text-2xl font-bold text-zinc-950">{notifications.length}</p>
          <p className="text-[11px] text-emerald-700 font-medium">Dual-Admin alerts</p>
        </div>

        <div 
          onClick={() => setActiveTab('properties')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-2xs space-y-1 ${
            activeTab === 'properties' ? 'border-zinc-400 bg-zinc-50 ring-2 ring-zinc-300' : 'bg-white border-zinc-200/90 hover:bg-zinc-50'
          }`}
        >
          <p className="text-xs text-zinc-500 font-medium">Total Listings</p>
          <p className="text-2xl font-bold text-zinc-950">{properties.length}</p>
          <p className="text-[11px] text-emerald-700 font-medium">{publishedCount} published</p>
        </div>

        <div 
          onClick={() => setActiveTab('visits')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-2xs space-y-1 ${
            activeTab === 'visits' ? 'border-zinc-400 bg-zinc-50 ring-2 ring-zinc-300' : 'bg-white border-zinc-200/90 hover:bg-zinc-50'
          }`}
        >
          <p className="text-xs text-zinc-500 font-medium">Scheduled Visits</p>
          <p className="text-2xl font-bold text-zinc-950">{visits.length}</p>
          <p className="text-[11px] text-zinc-500">Site appointments</p>
        </div>

        <div 
          onClick={() => setActiveTab('workRequests')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-2xs space-y-1 ${
            activeTab === 'workRequests' ? 'border-zinc-400 bg-zinc-50 ring-2 ring-zinc-300' : 'bg-white border-zinc-200/90 hover:bg-zinc-50'
          }`}
        >
          <p className="text-xs text-zinc-500 font-medium">Work Requests</p>
          <p className="text-2xl font-bold text-zinc-950">{workRequests.length}</p>
          <p className="text-[11px] text-zinc-500">Field services</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-zinc-200 space-x-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'requests'
              ? 'border-amber-500 text-amber-900 font-extrabold'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <span>Listing Requests</span>
          {pendingSubmissions.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-extrabold">
              {pendingSubmissions.length} New
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('interests')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'interests'
              ? 'border-[#0F3D2E] text-[#0F3D2E]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Tenant Interest Alerts ({notifications.length})</span>
          {unreadNotifsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
              {unreadNotifsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('properties')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'properties'
              ? 'border-[#0F3D2E] text-[#0F3D2E]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Manage Properties ({properties.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('enquiries')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'enquiries'
              ? 'border-[#0F3D2E] text-[#0F3D2E]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Enquiries & Leads ({enquiries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('visits')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'visits'
              ? 'border-[#0F3D2E] text-[#0F3D2E]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Site Visits ({visits.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('workRequests')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'workRequests'
              ? 'border-[#0F3D2E] text-[#0F3D2E]'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Operations ({workRequests.length})</span>
        </button>
      </div>

      {/* TAB: LISTING REQUESTS (EASY ACCEPT / REJECT) */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-amber-950 text-sm">Owner Listing Submissions Pending Approval</h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Review submitted property listings. Admins can accept to publish live or reject with feedback.
              </p>
            </div>
            <div className="text-xs font-semibold text-amber-900 bg-white px-3 py-1.5 rounded-lg border border-amber-300 shrink-0">
              {pendingSubmissions.length} Submissions Awaiting Decision
            </div>
          </div>

          {pendingSubmissions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-zinc-900">All Caught Up!</h4>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                There are no pending listing requests waiting for moderation. All properties have been accepted or processed.
              </p>
              <button
                onClick={() => setActiveTab('properties')}
                className="px-4 py-2 bg-[#0F3D2E] text-white text-xs font-semibold rounded-lg hover:bg-[#164E3B] cursor-pointer"
              >
                View Published Properties
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingSubmissions.map(prop => (
                <div key={prop.id} className="bg-white rounded-2xl border border-zinc-200/90 shadow-2xs overflow-hidden flex flex-col md:flex-row">
                  <div className="md:w-64 aspect-[16/10] md:aspect-auto bg-zinc-100 relative shrink-0">
                    <img 
                      src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80'} 
                      alt={prop.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-zinc-950 font-bold text-[10px]">
                      Pending Review
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-lg font-bold text-zinc-900 font-serif">{prop.title}</span>
                        <span className="text-base font-extrabold text-emerald-800">
                          ₹{prop.monthlyRent.toLocaleString('en-IN')}/mo
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{prop.locality}, {prop.city}, {prop.state}</span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] text-zinc-600 pt-1">
                        <span className="bg-zinc-100 px-2 py-0.5 rounded-md font-medium">{prop.bhk}</span>
                        <span className="bg-zinc-100 px-2 py-0.5 rounded-md font-medium">{prop.propertyType}</span>
                        <span className="bg-zinc-100 px-2 py-0.5 rounded-md font-medium">{prop.furnishing}</span>
                        <span className="bg-zinc-100 px-2 py-0.5 rounded-md font-medium">{prop.areaSqFt} sq.ft</span>
                      </div>

                      {/* Owner details */}
                      <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-zinc-400 text-[10px] uppercase font-semibold block">Listed By Owner</span>
                          <span className="font-bold text-zinc-900">{prop.owner.name}</span>
                          <span className="text-zinc-600 ml-2 font-mono">{prop.owner.phone}</span>
                        </div>
                        {prop.owner.email && (
                          <span className="text-zinc-500 text-[11px]">{prop.owner.email}</span>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-3">
                      <button
                        onClick={() => onSelectProperty(prop)}
                        className="text-xs font-semibold text-[#0F3D2E] hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview Full Details</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenRejectModal(prop)}
                          className="px-4 py-2 border border-zinc-300 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject Request</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAcceptRequest(prop)}
                          className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors shadow-2xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Check className="w-4 h-4" />
                          <span>Accept & Publish Live</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: DUAL-ADMIN TENANT INTEREST ALERTS */}
      {activeTab === 'interests' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-emerald-950 text-sm">Dual-Admin Tenant Interest & Notification Stream</h3>
              <p className="text-xs text-emerald-800 mt-0.5">
                Every tenant enquiry, visit schedule, or direct contact is logged here and relayed to both admins instantly.
              </p>
            </div>
            <div className="text-xs text-zinc-600 bg-white px-3 py-1.5 rounded-lg border border-emerald-300">
              Notifying: <span className="font-semibold text-zinc-900">Authorized Support &amp; Operations Admins</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-2xs divide-y divide-zinc-100">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-xs">
                No notifications logged yet.
              </div>
            ) : (
              notifications.map(notif => (
                <div key={notif.id} className="p-4 hover:bg-zinc-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        notif.type === 'interest' ? 'bg-emerald-100 text-emerald-800' :
                        notif.type === 'listing_request' ? 'bg-amber-100 text-amber-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {notif.type.replace('_', ' ')}
                      </span>
                      <span className="font-bold text-sm text-zinc-900">{notif.title}</span>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-700">{notif.message}</p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 pt-1">
                      {notif.userName && (
                        <span>User: <strong className="text-zinc-800">{notif.userName}</strong></span>
                      )}
                      {notif.userPhone && (
                        <span className="font-mono flex items-center gap-1 text-[#0F3D2E] font-semibold">
                          <Phone className="w-3 h-3" />
                          <a href={`tel:${notif.userPhone.replace(/[^0-9+]/g, '')}`} className="hover:underline">{notif.userPhone}</a>
                        </span>
                      )}
                      {notif.userEmail && (
                        <span className="text-zinc-500">{notif.userEmail}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {notif.userPhone && (
                      <a
                        href={`https://wa.me/${notif.userPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        WhatsApp User
                      </a>
                    )}
                    {notif.propertyId && (
                      <button
                        onClick={() => {
                          const matched = properties.find(p => p.id === notif.propertyId);
                          if (matched) onSelectProperty(matched);
                        }}
                        className="px-3 py-1.5 border border-zinc-300 hover:bg-zinc-100 text-zinc-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        View Property
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: PROPERTIES MANAGEMENT */}
      {activeTab === 'properties' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by title, locality, city, owner..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-zinc-300 rounded-xl text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {(['all', 'published', 'pending', 'rejected'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setPropertyFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    propertyFilter === status
                      ? 'bg-[#0F3D2E] text-white shadow-2xs'
                      : 'bg-white border border-zinc-300 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {status} ({status === 'all' ? properties.length : properties.filter(p => p.status === status).length})
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto shadow-2xs">
            <table className="w-full text-left text-xs text-zinc-700">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase font-bold text-zinc-500 tracking-wider">
                <tr>
                  <th className="p-3.5">Property</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Rent / Mo</th>
                  <th className="p-3.5">Owner / Contact</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Badges</th>
                  <th className="p-3.5 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredProperties.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-zinc-400">
                      No listings matched your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredProperties.map(prop => (
                    <tr key={prop.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="p-3.5 max-w-xs">
                        <div className="flex items-center gap-3">
                          <img
                            src={prop.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=200&q=80'}
                            alt={prop.title}
                            className="w-10 h-10 rounded-lg object-cover border border-zinc-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p 
                              onClick={() => onSelectProperty(prop)}
                              className="font-bold text-zinc-900 truncate hover:text-[#0F3D2E] cursor-pointer"
                            >
                              {prop.title}
                            </p>
                            <p className="text-[11px] text-zinc-400">{prop.propertyType} • {prop.bhk}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 font-medium text-zinc-800">
                        {prop.locality}, {prop.city}
                      </td>

                      <td className="p-3.5 font-bold text-zinc-900">
                        ₹{prop.monthlyRent.toLocaleString('en-IN')}
                      </td>

                      <td className="p-3.5">
                        <p className="font-semibold text-zinc-900">{prop.owner.name}</p>
                        <p className="text-[11px] text-zinc-500 font-mono">{prop.owner.phone}</p>
                      </td>

                      <td className="p-3.5">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          prop.status === 'published' ? 'bg-emerald-100 text-emerald-800' :
                          prop.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {prop.status}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleVerified(prop.id, prop.verified)}
                            className={`p-1 rounded-md transition-colors cursor-pointer ${
                              prop.verified ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-400 hover:text-zinc-700'
                            }`}
                            title={prop.verified ? 'Verified (click to toggle)' : 'Unverified (click to verify)'}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(prop.id, prop.featured)}
                            className={`p-1 rounded-md transition-colors cursor-pointer ${
                              prop.featured ? 'bg-amber-100 text-amber-800' : 'bg-zinc-100 text-zinc-400 hover:text-zinc-700'
                            }`}
                            title={prop.featured ? 'Featured on Homepage' : 'Standard Listing'}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {prop.status !== 'published' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(prop.id, 'published')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-md transition-colors cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {prop.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(prop.id, 'rejected')}
                              className="px-2 py-1 border border-zinc-200 hover:bg-zinc-100 text-zinc-700 text-[11px] font-medium rounded-md transition-colors cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onSelectProperty(prop)}
                            className="p-1 text-zinc-400 hover:text-zinc-800 rounded-md transition-colors cursor-pointer"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerDeleteListing(prop)}
                            className="p-1 text-zinc-400 hover:text-rose-600 rounded-md transition-colors cursor-pointer"
                            title="Delete Listing Permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto shadow-2xs">
          <table className="w-full text-left text-xs text-zinc-700">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase font-bold text-zinc-500 tracking-wider">
              <tr>
                <th className="p-3.5">Prospective Tenant</th>
                <th className="p-3.5">Contact Number</th>
                <th className="p-3.5">Property Inquired</th>
                <th className="p-3.5">Message / Details</th>
                <th className="p-3.5">Move-in Date</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {enquiries.map(enq => (
                <tr key={enq.id} className="hover:bg-zinc-50/80">
                  <td className="p-3.5">
                    <p className="font-bold text-zinc-900">{enq.userName}</p>
                    <p className="text-[11px] text-zinc-400">{enq.userEmail}</p>
                  </td>
                  <td className="p-3.5 font-mono text-zinc-800 font-semibold">{enq.userPhone}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-zinc-900 truncate max-w-xs">{enq.propertyTitle}</p>
                    <p className="text-[11px] text-zinc-400">{enq.propertyLocation}</p>
                  </td>
                  <td className="p-3.5 text-zinc-600 max-w-xs truncate">{enq.message}</td>
                  <td className="p-3.5 text-zinc-800">{enq.moveInDate || 'Flexible'}</td>
                  <td className="p-3.5 text-zinc-400 text-[11px]">
                    {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: VISITS */}
      {activeTab === 'visits' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-x-auto shadow-2xs">
          <table className="w-full text-left text-xs text-zinc-700">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase font-bold text-zinc-500 tracking-wider">
              <tr>
                <th className="p-3.5">Tenant Name</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Property</th>
                <th className="p-3.5">Appointment Slot</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {visits.map(v => (
                <tr key={v.id} className="hover:bg-zinc-50/80">
                  <td className="p-3.5 font-bold text-zinc-900">{v.userName}</td>
                  <td className="p-3.5 font-mono text-zinc-800 font-semibold">{v.userPhone}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-zinc-900 truncate max-w-xs">{v.propertyTitle}</p>
                    <p className="text-[11px] text-zinc-400">{v.propertyCity}</p>
                  </td>
                  <td className="p-3.5 font-semibold text-[#0F3D2E]">
                    📅 {v.preferredDate} • {v.preferredTimeSlot}
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      v.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                      v.status === 'completed' ? 'bg-zinc-100 text-zinc-800' :
                      v.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {v.status !== 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => handleVisitStatusChange(v.id, 'confirmed')}
                          className="px-2 py-1 bg-emerald-600 text-white rounded text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                      {v.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleVisitStatusChange(v.id, 'cancelled')}
                          className="px-2 py-1 border border-zinc-200 text-zinc-600 rounded text-[11px] cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB: WORK REQUESTS */}
      {activeTab === 'workRequests' && (
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-zinc-900 font-serif">
              How It Works — Operational Service Requests
            </h3>
            <span className="text-xs text-zinc-500">
              {workRequests.length} active requests
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Ref ID</th>
                <th className="p-3.5">Service Requested</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Contact</th>
                <th className="p-3.5">City / Locality</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {workRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-400">
                    No operational service requests received yet.
                  </td>
                </tr>
              ) : (
                workRequests.map(wr => (
                  <tr key={wr.id} className="hover:bg-zinc-50/70 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-zinc-700">{wr.id}</td>
                    <td className="p-3.5">
                      <p className="font-bold text-zinc-900">{wr.serviceName}</p>
                      {wr.details && <p className="text-[11px] text-zinc-500 line-clamp-1">{wr.details}</p>}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold text-zinc-900">{wr.name}</p>
                      <span className="inline-block px-1.5 py-0.2 rounded-xs bg-zinc-100 text-zinc-600 text-[10px] capitalize">
                        {wr.userType}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono text-zinc-800">
                      <div>{wr.phone}</div>
                      {wr.email && <div className="text-[10px] text-zinc-400">{wr.email}</div>}
                    </td>
                    <td className="p-3.5">
                      <span className="font-medium text-zinc-800">{wr.city}</span>
                      {wr.locality && <span className="text-[11px] text-zinc-400 block">{wr.locality}</span>}
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        wr.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        wr.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        wr.status === 'assigned' ? 'bg-purple-100 text-purple-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {wr.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {wr.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleWorkRequestStatusChange(wr.id, 'completed', 'Work Request marked as Completed', 'success')}
                            className="px-2 py-1 bg-[#0F3D2E] text-white rounded text-[11px] font-semibold hover:bg-[#164E3B] cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                        {wr.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleWorkRequestStatusChange(wr.id, 'in_progress', 'Assigned to City Operations Team', 'info')}
                            className="px-2 py-1 border border-zinc-200 text-zinc-700 rounded text-[11px] hover:bg-zinc-100 cursor-pointer"
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* SAFE IN-APP DELETE CONFIRMATION MODAL (NO window.confirm!) */}
      {propertyToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-zinc-900">Delete Property Listing?</h3>
              <p className="text-xs text-zinc-600">
                Are you sure you want to permanently delete:
              </p>
              <p className="text-xs font-bold text-zinc-900 bg-zinc-50 p-2 rounded-lg border border-zinc-200 mt-2">
                "{propertyToDelete.title}" ({propertyToDelete.locality}, {propertyToDelete.city})
              </p>
              <p className="text-[11px] text-rose-600 pt-1">
                This action is immediate and cannot be undone.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPropertyToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProperty}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT LISTING MODAL */}
      {propertyToReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <X className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-zinc-900">Reject Property Listing</h3>
              <p className="text-xs text-zinc-500">
                Provide feedback to owner for "{propertyToReject.title}"
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Reason for Rejection</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E] resize-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPropertyToReject(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRejectRequest}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold transition-colors shadow-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
