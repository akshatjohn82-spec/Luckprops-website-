import React, { useState } from 'react';
import { Property } from '../../types';
import { submitPropertyEnquiry } from '../../data/db';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { X, Send, Phone, MessageSquare, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';

interface ContactOwnerModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

export const CONTACT_PHONE = '+91 99101 3875';
export const CONTACT_PHONE_RAW = '91991013875';

export const ContactOwnerModal: React.FC<ContactOwnerModalProps> = ({
  property,
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '+91 ');
  const [moveInDate, setMoveInDate] = useState('');
  const [tenantsCount, setTenantsCount] = useState(1);
  const [message, setMessage] = useState(
    `Hello Luckprops Team, I am interested in "${property.title}" (${property.bhk}) located at ${property.locality}, ${property.city} (₹${property.monthlyRent}/mo). Please assist with availability and next steps.`
  );
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast('Please provide your name and phone number', '', 'warning');
      return;
    }

    submitPropertyEnquiry({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocation: `${property.locality}, ${property.city}`,
      userName: name,
      userEmail: email,
      userPhone: phone,
      moveInDate,
      tenantsCount,
      message
    });

    setIsSubmitted(true);
    showToast('Enquiry sent to Luckprops!', 'Both admins have been notified. We will call you shortly.', 'success');
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Hi Luckprops Team, I am interested in "${property.title}" (₹${property.monthlyRent}/mo, ID: ${property.id}) at ${property.locality}, ${property.city}. Please connect with me.`
    );
    window.open(`https://wa.me/${CONTACT_PHONE_RAW}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#111915] rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#FAF9F6] dark:bg-[#15201B] border-b border-zinc-200 dark:border-zinc-800 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-[#0F3D2E] dark:text-emerald-300">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 dark:text-zinc-50 text-base">Contact Us</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Dedicated Support Desk • Call {CONTACT_PHONE}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {/* Quick Action Contact Banner */}
          <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-xl border border-emerald-200/70 dark:border-emerald-800/70 mb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm text-zinc-900 dark:text-zinc-50">Luckprops Support Team</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-300 font-semibold mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{CONTACT_PHONE}</span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-400" />
                  Instant support • 9:00 AM – 9:00 PM IST
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${CONTACT_PHONE.replace(/[^0-9+]/g, '')}`}
                  className="px-3.5 py-2 bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </div>

          {/* Property Reference Mini-bar */}
          <div className="text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-[#17211C] p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 mb-4 flex items-center justify-between">
            <span className="font-medium truncate max-w-[280px]">Re: {property.title}</span>
            <span className="font-bold text-emerald-800 dark:text-emerald-300 shrink-0">₹{property.monthlyRent.toLocaleString('en-IN')}/mo</span>
          </div>

          {isSubmitted ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-zinc-900 dark:text-zinc-50">Enquiry Dispatched to Luckprops!</h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
                Both administrators have been notified with your contact details. Our team will reach out to you within 15 minutes.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <a
                  href={`tel:${CONTACT_PHONE.replace(/[^0-9+]/g, '')}`}
                  className="px-4 py-2 bg-[#0F3D2E] dark:bg-emerald-500 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold rounded-lg hover:bg-[#164E3B] dark:hover:bg-emerald-400 flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Us Now ({CONTACT_PHONE})</span>
                </a>
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500"
                    placeholder="e.g. Rahul Verma"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500"
                    placeholder="you@email.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Expected Move-in Date</label>
                  <input
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Message for Us</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#0B100E] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-[#0F3D2E] dark:focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Your privacy is fully protected
                </span>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-zinc-950 text-xs font-semibold dark:font-bold shadow-sm flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Enquiry</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const ContactUsModal = ContactOwnerModal;
