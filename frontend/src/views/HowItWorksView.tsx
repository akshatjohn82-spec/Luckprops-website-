import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  MapPin, 
  Key, 
  Lock, 
  Truck, 
  Building, 
  PhoneCall, 
  Clock, 
  Award, 
  ArrowRight, 
  Sparkles,
  Search,
  Check,
  Send,
  Building2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { WorkServiceType, WorkRequest } from '../types';
import { submitApiWorkRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';

interface HowItWorksViewProps {
  navigate: (path: string) => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({ navigate }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'renters' | 'owners'>('renters');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Noida',
    locality: '',
    serviceType: 'assisted_visit' as WorkServiceType,
    userType: 'tenant' as 'tenant' | 'landlord' | 'corporate',
    propertyAddressOrId: '',
    preferredDate: '',
    details: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<WorkRequest | null>(null);

  const pillars = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '1. On-Ground Property Audit & 360° Verification',
      badge: '100% Inspected',
      description:
        'Every single PG, flat, and studio listing undergoes an in-person audit by trained Luckprops field inspectors before going live. We measure carpet dimensions, test plumbing and water pressure, verify electrical safety, gauge natural sunlight, and capture unfiltered, authentic 4K media.',
      keyPoints: [
        'Real physical photos — zero stock or manipulated images',
        'Laser carpet measurement verification',
        'Verification of owner title deed or society NOC'
      ]
    },
    {
      icon: <PhoneCall className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '2. Dedicated Support & Assisted Physical Visits',
      badge: 'Zero Middleman',
      description:
        'Skip the awkward broker negotiations. Schedule guided property tours online with a Luckprops Relationship Manager who meets you on-site, coordinates building gate passes, and helps answer genuine locality questions.',
      keyPoints: [
        'Central Support Desk: +91 99101 3875 (Call & WhatsApp)',
        'Dedicated accompanied viewings without broker pressure',
        'Direct connection with authenticated landlords'
      ]
    },
    {
      icon: <FileText className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '3. Legal Digital Rental Agreement & E-Stamping',
      badge: 'Legally Binding',
      description:
        'Draft court-admissible Indian rental agreements online in minutes. We handle state government e-stamp paper procurement and facilitate remote Aadhaar e-sign without needing in-person registrar visits.',
      keyPoints: [
        'Official State Government E-Stamp paper generation',
        'Remote biometric / OTP Aadhaar digital signature',
        'Customizable rent, deposit, and lock-in covenants'
      ]
    },
    {
      icon: <Lock className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '4. Tenant & Landlord Background Verification',
      badge: 'High Security',
      description:
        'Safeguarding homes and communities with comprehensive verification protocols. We verify government photo IDs, employment credentials, and police verification formalities.',
      keyPoints: [
        'Aadhaar / Passport / Voter ID instant verification',
        'Corporate employment verification for tech & professional tenants',
        'Assistance with state police tenant intimation records'
      ]
    },
    {
      icon: <Key className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '5. Security Deposit Protection & Clarity',
      badge: 'Zero Fraud',
      description:
        'Deposit disputes are the #1 headache in Indian renting. Luckprops enforces clear move-in inventory documentation and standard exit inspection checklists to ensure fair refund timelines.',
      keyPoints: [
        'Itemized move-in fixture and appliance audit checklist',
        'Standardized 30-day deposit refund covenants in contract',
        'Independent arbitration support during move-out disputes'
      ]
    },
    {
      icon: <Truck className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '6. Pre-Move Deep Cleaning & Moving Logistics',
      badge: 'Move-in Ready',
      description:
        'Walk into a spotless, sanitized home on Day 1. We coordinate verified deep-cleaning crews, painters, pest control technicians, and verified packers and movers across major Indian metro corridors.',
      keyPoints: [
        'Hospital-grade deep cleaning & kitchen sanitization',
        'Pre-vetted packers and movers with transit insurance',
        'On-demand locksmith & key handover logistics'
      ]
    },
    {
      icon: <Building2 className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '7. Full End-to-End Landlord Property Custody',
      badge: 'For NRI & Owners',
      description:
        'For busy landlords and NRI owners residing elsewhere: Luckprops acts as your trusted property custodian. We oversee key holding, tenant screening, quarterly inspections, and timely rent collection.',
      keyPoints: [
        'Quarterly physical condition reports with 4K photos',
        'Automated rent reminder, collection & digital receipting',
        'Prompt coordination for plumbing, electrical, and AC repairs'
      ]
    },
    {
      icon: <Award className="w-6 h-6 text-emerald-800 dark:text-emerald-300" />,
      title: '8. 100% Direct & Transparent Pricing Guarantee',
      badge: 'RERA Standard',
      description:
        'We believe home seekers should never pay arbitrary middleman commissions equivalent to 1 or 2 months rent just for unlocking a phone number or seeing an apartment. Luckprops is designed to save you thousands on every move.',
      keyPoints: [
        'Direct contact details with zero hidden platform cuts',
        'Transparent pricing: pay only for optional value-added services',
        'Over ₹4.8 Crores saved for Indian renters'
      ]
    }
  ];

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      showToast('Please provide your name and phone number', '', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitApiWorkRequest({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        serviceType: formData.serviceType,
        userType: formData.userType,
        city: formData.city,
        locality: formData.locality,
        propertyAddressOrId: formData.propertyAddressOrId,
        preferredDate: formData.preferredDate,
        details: formData.details
      });

      setSubmittedRequest(created);
      showToast(
        'Service Request Received!',
        'A Luckprops City Operations Specialist will call you within 2 hours.',
        'success'
      );
    } catch (err) {
      showToast('Error submitting service request', 'Please call +91 99101 3875 directly for instant help.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-20">
      
      {/* 1. HERO HEADER */}
      <section className="relative pt-10 pb-12 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-[#FAF9F6] to-[#FAF9F6] dark:from-[#12211B] dark:via-[#090D0B] dark:to-[#090D0B] border-b border-zinc-200/70 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#131C18] border border-zinc-200 dark:border-zinc-800 text-[#0F3D2E] dark:text-emerald-300 text-xs font-semibold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
            <span>How Luckprops Works • Verified Rental Living</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-serif text-zinc-950 dark:text-zinc-50 tracking-tight max-w-4xl mx-auto leading-tight">
            How It Works. <br className="hidden sm:inline" />
            <span className="italic font-serif text-[#0F3D2E] dark:text-emerald-400">Verified, direct-owner rental living in India.</span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed font-normal">
            Finding a home or renting out your property in India has long been plagued by fake listings, unverified middleman calls, and deposit anxiety. Here is how Luckprops operates on the ground to deliver real, verified, and transparent rental living.
          </p>

          {/* Operational Metrics Bar */}
          <div className="pt-6 sm:pt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto text-left">
            <div className="p-3.5 sm:p-4 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xs">
              <p className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] dark:text-emerald-300 font-serif">100%</p>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 mt-1">Physically Audited</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Every property checked by on-ground agents</p>
            </div>
            <div className="p-3.5 sm:p-4 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xs">
              <p className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] dark:text-emerald-300 font-serif">₹4.8 Cr+</p>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 mt-1">Tenant Savings</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Direct owner-tenant matchmaking</p>
            </div>
            <div className="p-3.5 sm:p-4 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xs">
              <p className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] dark:text-emerald-300 font-serif">&lt; 24 Hrs</p>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 mt-1">E-Stamp Agreement</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Fast digital drafting & remote Aadhaar e-sign</p>
            </div>
            <div className="p-3.5 sm:p-4 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xs">
              <p className="text-2xl sm:text-3xl font-bold text-[#0F3D2E] dark:text-emerald-300 font-serif">15,000+</p>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 mt-1">Assisted Moves</p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Across major Indian urban hubs</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE 8 CORE PILLARS OF OUR VERIFIED OPERATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-2">
          <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
            Our Operational Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
            Eight Pillars of Our Verified Operations
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            A comprehensive overview of every physical inspection and support service provided by Luckprops.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {pillars.map((pillar, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 p-5 sm:p-7 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-100 dark:border-emerald-800/60 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {pillar.icon}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold tracking-wide uppercase">
                    {pillar.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 font-serif mb-1.5 sm:mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                  <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-400">
                    What this includes:
                  </p>
                  <ul className="space-y-1.5">
                    {pillar.keyPoints.map((point, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                        <Check className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  Standard Protocol
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('how-it-works-request-form');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-[#0F3D2E] dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                >
                  <span>Request Service</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. STEP-BY-STEP PROCESS WORKFLOW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F3D2E] rounded-3xl p-6 sm:p-10 lg:p-12 text-white shadow-xl space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
              Interactive Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              See Exactly How It Works From Start to Finish
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300">
              Select your persona below to visualize our exact sequence of operations.
            </p>

            <div className="pt-2 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setActiveTab('renters')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'renters'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
                }`}
              >
                For Renters & Tenants
              </button>
              <button
                onClick={() => setActiveTab('owners')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'owners'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
                }`}
              >
                For Property Owners & Landlords
              </button>
            </div>
          </div>

          {activeTab === 'renters' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-emerald-800/40">
              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  01
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Verified Discovery</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Browse 100% physically inspected properties with real dimensions, 4K unfiltered photos, and zero bogus listings.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  02
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Assisted Physical Visit</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Schedule a convenient 1-hour slot online. A Luckprops Relationship Manager meets you on site and helps answer all questions.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  03
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Digital E-Stamp & KYC</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Fast-track paperless KYC. We draft the official lease agreement and execute remote Aadhaar e-sign without court visits.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  04
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Inspected Move-In</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Receive pre-move deep sanitization, joint condition inventory audit, and secure deposit documentation before key handover.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-emerald-800/40">
              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  01
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Free Listing Submission</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Submit basic property details and rent expectations in our 2-minute wizard. No upfront fees or lock-in contracts.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  02
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Field Executive Audit</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  We schedule an executive visit to verify title ownership, capture professional 4K media, and award the "Luckprops Verified" badge.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  03
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Screened Tenant Match</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Receive genuine enquiries from corporate professionals and verified families. We conduct identity and employment background checks.
                </p>
              </div>

              <div className="space-y-2">
                <span className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center text-xs font-bold">
                  04
                </span>
                <h4 className="font-bold text-sm text-white font-serif">Automated Rent & Payout</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Enjoy hassle-free automated monthly rent collection, digital receipts, and quarterly inspection reports right to your phone.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. OPERATIONAL SERVICE REQUEST FORM */}
      <section id="how-it-works-request-form" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-[#121A16] rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-10 shadow-lg">
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8 space-y-2">
            <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
              Direct Assistance Desk
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight">
              Request Operational Support
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Need on-site verification, agreement drafting, an assisted tour, or full landlord management? Fill in the details and our local city operations team will contact you.
            </p>
          </div>

          {submittedRequest ? (
            <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-300 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-emerald-950 dark:text-emerald-100 font-serif">
                Service Request Dispatched to Operations!
              </h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-200 max-w-md mx-auto">
                Thank you, <strong>{submittedRequest.name}</strong>. Your request for <strong>{submittedRequest.serviceName}</strong> in <strong>{submittedRequest.city}</strong> has been assigned.
              </p>
              <div className="inline-block px-3 py-1 bg-white dark:bg-[#0B100E] rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-mono text-emerald-900 dark:text-emerald-300 font-bold">
                Tracking Ref: {submittedRequest.id}
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                A Luckprops City Operations Specialist will contact you on {submittedRequest.phone} within 2 hours.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setSubmittedRequest(null)}
                  className="px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 rounded-xl text-xs font-semibold dark:font-bold hover:bg-[#164E3B] dark:hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  Submit Another Service Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {/* Service Selection */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Select The Service You Need *
                  </label>
                  <select
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value as WorkServiceType })}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E] cursor-pointer"
                  >
                    <option value="assisted_visit">Accompanied Assisted Property Tour (With Luckprops Agent)</option>
                    <option value="physical_verification">On-Ground 360° Property Verification & Audit</option>
                    <option value="rental_agreement">Legally Binding Digital Rental Agreement & E-Stamping</option>
                    <option value="tenant_background_check">Tenant Police, Identity & Corporate Verification</option>
                    <option value="owner_property_management">End-to-End Landlord Property & Rent Management</option>
                    <option value="deposit_escrow">Security Deposit Protection & Dispute Settlement</option>
                    <option value="deep_cleaning_movers">Pre-Move Deep Cleaning & Packers & Movers Logistics</option>
                  </select>
                </div>

                {/* Persona */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    I am a *
                  </label>
                  <select
                    value={formData.userType}
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E] cursor-pointer"
                  >
                    <option value="tenant">Tenant / Renter</option>
                    <option value="landlord">Property Owner / Landlord</option>
                    <option value="corporate">Corporate Relocation Team</option>
                  </select>
                </div>

                {/* City */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    City / Metro *
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E] cursor-pointer"
                  >
                    <option value="Delhi">Delhi</option>
                    <option value="Noida">Noida</option>
                    <option value="Gurgaon">Gurgaon (Gurugram)</option>
                    <option value="Bangalore">Bangalore (Bengaluru)</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Chandigarh">Chandigarh</option>
                  </select>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Radhika Sharma"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Mobile Number (WhatsApp Preferred) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>

                {/* Preferred Date */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Preferred Date / Window
                  </label>
                  <input
                    type="date"
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>

                {/* Locality or Property ID */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Target Locality, Society, or Property ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.propertyAddressOrId}
                    onChange={(e) => setFormData({ ...formData, propertyAddressOrId: e.target.value })}
                    placeholder="e.g. Sector 62 Noida, Koramangala Bangalore, or prop-1"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>

                {/* Details */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-1">
                    Specific Requirements or Questions
                  </label>
                  <textarea
                    rows={3}
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    placeholder="Tell us what you need (e.g., need urgent rental agreement drafting before Friday, looking for 2 BHK accompanied tours in Kolkata)..."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-[#0B100E]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400 shrink-0" />
                  Your information is encrypted & used exclusively for this service.
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 font-semibold dark:font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-emerald-300 dark:text-zinc-950" />
                  <span>{isSubmitting ? 'Dispatching...' : 'Dispatch Service Request'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* 5. FREQUENTLY ASKED QUESTIONS ABOUT OUR PROCESS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-1 mb-8">
          <span className="text-xs font-bold text-[#0F3D2E] dark:text-emerald-400 uppercase tracking-wider">
            Operational Clarifications
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50">
            Frequently Asked Questions on How We Work
          </h2>
        </div>

        <div className="space-y-3.5 sm:space-y-4">
          <div className="p-4 sm:p-5 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 font-serif mb-1">
              How does Luckprops physically verify properties?
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Our city operations team sends an authorized Luckprops Field Inspector to the address. We verify ownership documents (electricity bill or registry copy), measure rooms using digital laser tools, verify appliance functionality, record transit walk-times, and capture timestamped 4K photos. Only listings passing our 28-point audit receive the green "Verified" shield.
            </p>
          </div>

          <div className="p-4 sm:p-5 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 font-serif mb-1">
              Are there hidden fees for tenants or landlords?
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              No. Browsing, contacting authentic owners, and listing properties on Luckprops is 100% free with transparent pricing. We operate purely on optional value-added operational services like digital e-stamped legal agreements, professional deep cleaning, and full custodial landlord management.
            </p>
          </div>

          <div className="p-4 sm:p-5 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 font-serif mb-1">
              Are your digital rental agreements legally admissible in Indian courts?
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Yes, 100%. Our rental agreements are drafted by legal specialists compliant with the Indian Information Technology Act (2000) and the Indian Evidence Act. We procure official state government e-stamp paper and execute Aadhaar e-Sign, which holds equivalent legal standing to a physical paper signature without requiring in-person visits to registrar offices.
            </p>
          </div>

          <div className="p-4 sm:p-5 bg-white dark:bg-[#121A16] rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-50 font-serif mb-1">
              What does an "Assisted Property Tour" mean?
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Unlike traditional classifieds where tenants are left to wander around or deal with no-show brokers, a Luckprops Relationship Manager coordinates gate pass security clearance, waits at the property, accompanies you through each room, and provides objective insights on water timing, society maintenance, and neighborhood amenities.
            </p>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF9F6] dark:bg-[#111915] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-12 text-center space-y-4">
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50">
            Ready to experience India’s cleanest rental platform?
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Find your next home with complete peace of mind, or list your property with zero middleman spam.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/properties')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              Browse Verified Properties
            </button>
            <button
              onClick={() => navigate('/list-property')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white dark:bg-[#17211C] border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
            >
              List Your Space (Free)
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
