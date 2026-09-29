import React, { useState } from 'react';
import { Property } from '../types';
import { createVisitSchedule } from '../data/db';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X, Calendar, Clock, CheckCircle2, User, Phone, Mail } from 'lucide-react';

interface ScheduleVisitModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

export const ScheduleVisitModal: React.FC<ScheduleVisitModalProps> = ({
  property,
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedDate, setSelectedDate] = useState('2026-09-12');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('11:00 AM - 12:00 PM');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '+91 ');
  const [isBooked, setIsBooked] = useState(false);

  if (!isOpen) return null;

  // Generate next 5 dates
  const availableDates = [
    { label: 'Today', date: '2026-09-10' },
    { label: 'Tomorrow', date: '2026-09-11' },
    { label: 'Saturday', date: '2026-09-12' },
    { label: 'Sunday', date: '2026-09-13' },
    { label: 'Monday', date: '2026-09-14' }
  ];

  const timeSlots = [
    '10:00 AM - 11:00 AM',
    '11:00 AM - 12:00 PM',
    '02:00 PM - 03:00 PM',
    '04:00 PM - 05:00 PM',
    '06:00 PM - 07:00 PM'
  ];

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      showToast('Please enter your name and contact phone', '', 'warning');
      return;
    }

    createVisitSchedule({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyCity: property.city,
      propertyImage: property.images[0]?.url || '',
      userName: name,
      userEmail: email,
      userPhone: phone,
      preferredDate: selectedDate,
      preferredTimeSlot: selectedTimeSlot
    });

    setIsBooked(true);
    showToast(
      'Site Visit Scheduled!',
      `Confirmed for ${selectedDate} at ${selectedTimeSlot}`,
      'success'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#FAF9F6] border-b border-zinc-200 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-[#0F3D2E]">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base">Schedule an In-Person Visit</h3>
              <p className="text-xs text-zinc-500">Free guided tour with verified host</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/50"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {isBooked ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-zinc-900">Visit Appointment Confirmed!</h4>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                We have notified <span className="font-semibold text-zinc-800">{property.owner.name}</span>. An SMS confirmation with address details has been dispatched to {phone}.
              </p>
              <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs text-left max-w-sm mx-auto space-y-1">
                <div className="font-medium text-zinc-900 truncate">{property.title}</div>
                <div className="text-zinc-500">{property.locality}, {property.city}</div>
                <div className="text-emerald-800 font-semibold pt-1">
                  📅 {selectedDate} • ⏰ {selectedTimeSlot}
                </div>
              </div>
              <div className="pt-3">
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-[#0F3D2E] text-white text-xs font-semibold rounded-lg hover:bg-[#164E3B]"
                >
                  Close & View Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBooking} className="space-y-4">
              {/* Date selection */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">
                  Select Date
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {availableDates.map(d => (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => setSelectedDate(d.date)}
                      className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                        selectedDate === d.date
                          ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E] font-bold shadow-2xs'
                          : 'border-zinc-200 text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      <div className="text-[10px] text-zinc-500">{d.label}</div>
                      <div className="text-xs font-semibold mt-0.5">{d.date.split('-')[2]} Sep</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time slot selection */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-2">
                  Select Time Slot
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {timeSlots.map(slot => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedTimeSlot(slot)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-center transition-all cursor-pointer ${
                        selectedTimeSlot === slot
                          ? 'border-[#0F3D2E] bg-emerald-50 text-[#0F3D2E] font-bold'
                          : 'border-zinc-200 text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Details */}
              <div className="pt-2 border-t border-zinc-200/80 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-900 focus:outline-hidden focus:border-[#0F3D2E]"
                      placeholder="you@email.com"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#164E3B] text-white text-xs font-semibold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Confirm Free Visit Booking</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
