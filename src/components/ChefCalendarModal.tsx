import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Calendar as CalendarIcon, Clock, Users, ShieldCheck, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { Chef, CalendarSlot, ChefBooking } from '../types';
import { getCalendarSlots, bookCalendarSlot } from '../services/storage';
import { sounds } from '../services/sound';

interface ChefCalendarModalProps {
  chef: Chef;
  isOpen: boolean;
  onClose: () => void;
  onBookingConfirmed: (booking: ChefBooking) => void;
}

const toYMD = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Next N days starting tomorrow (chefs need at least a day's notice)
const getUpcomingDates = (count: number) => {
  const today = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1);
    return {
      date: toYMD(d),
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: String(d.getDate()),
      month: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });
};

export const ChefCalendarModal: React.FC<ChefCalendarModalProps> = ({
  chef,
  isOpen,
  onClose,
  onBookingConfirmed,
}) => {
  // Rolling window of upcoming dates
  const dateOptions = getUpcomingDates(14);
  const [selectedDate, setSelectedDate] = useState(dateOptions[0].date);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<'lunch' | 'dinner' | 'all-day'>('lunch');
  const [selectedPackageId, setSelectedPackageId] = useState(chef.packages[0]?.id || '');
  const [guestCount, setGuestCount] = useState(12);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('0712 345 678');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const currentSlots: CalendarSlot[] = getCalendarSlots(chef.id);
  
  // Check slot status for selectedDate
  const lunchSlot = currentSlots.find((s) => s.date === selectedDate && s.timeSlot === 'lunch');
  const dinnerSlot = currentSlots.find((s) => s.date === selectedDate && s.timeSlot === 'dinner');

  const isLunchBooked = !!lunchSlot?.isBooked;
  const isDinnerBooked = !!dinnerSlot?.isBooked;

  const activePackage = chef.packages.find((p) => p.id === selectedPackageId) || chef.packages[0];
  const totalPrice = activePackage ? activePackage.pricePerPerson * guestCount : chef.startingPrice;

  const handleSelectSlot = (slot: 'lunch' | 'dinner') => {
    if (slot === 'lunch' && isLunchBooked) return;
    if (slot === 'dinner' && isDinnerBooked) return;
    setSelectedTimeSlot(slot);
    setErrorMsg('');
    sounds.playTap();
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      setErrorMsg('Please enter your name or group name');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Please enter a contact phone number');
      return;
    }

    // Strict double booking verification check!
    const targetSlot = currentSlots.find((s) => s.date === selectedDate && s.timeSlot === selectedTimeSlot);
    if (targetSlot?.isBooked) {
      setErrorMsg(`This slot on ${selectedDate} was just booked by ${targetSlot.bookedBy || 'another diner'}. Please pick an open slot.`);
      return;
    }

    // Lock slot in storage to prevent double booking!
    bookCalendarSlot(chef.id, selectedDate, selectedTimeSlot, customerName);

    sounds.playSuccess();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}

    const newBooking: ChefBooking = {
      id: 'book-' + Date.now(),
      chefId: chef.id,
      chefName: chef.name,
      customerName,
      customerPhone,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      packageId: activePackage.id,
      packageName: activePackage.name,
      guestCount,
      totalPrice,
      notes,
      status: 'confirmed',
      createdAt: Date.now(),
    };

    onBookingConfirmed(newBooking);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={chef.avatar}
              alt={chef.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-stone-900 text-lg font-display">{chef.name}</h3>
                <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200">
                  Verified Chef
                </span>
              </div>
              <p className="text-xs text-stone-500">Live Availability Calendar · Anti-Double Booking Guard</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleConfirmBooking} className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Step 1: Date Picker */}
          <div>
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 text-amber-600" />
              <span>1. Choose Date (Next 14 Days)</span>
            </label>

            <div className="grid grid-cols-7 gap-2">
              {dateOptions.map((d) => {
                const isSelected = d.date === selectedDate;
                // Check if both slots are booked on this day
                const daySlots = currentSlots.filter((s) => s.date === d.date);
                const allDayBooked = daySlots.filter((s) => s.isBooked).length >= 2;

                return (
                  <button
                    type="button"
                    key={d.date}
                    onClick={() => {
                      setSelectedDate(d.date);
                      sounds.playTap();
                    }}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 border-amber-500 font-bold shadow-xs'
                        : allDayBooked
                        ? 'bg-stone-100 text-stone-400 border-stone-200'
                        : 'bg-white text-stone-800 border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <span className="text-[10px] uppercase">{d.day}</span>
                    <span className="text-base font-black font-display">{d.num}</span>
                    <span className="text-[9px] uppercase opacity-70">{d.month}</span>
                    {allDayBooked ? (
                      <span className="text-[8px] text-rose-500 font-bold mt-0.5">FULL</span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Time Slots (With Double-Booking Guard) */}
          <div>
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>2. Select Time Window (Locked if Booked)</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Lunch Slot */}
              <button
                type="button"
                disabled={isLunchBooked}
                onClick={() => handleSelectSlot('lunch')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isLunchBooked
                    ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed opacity-75'
                    : selectedTimeSlot === 'lunch'
                    ? 'bg-amber-50/80 border-amber-500 ring-1 ring-amber-500 shadow-2xs cursor-pointer'
                    : 'bg-white border-stone-200 hover:border-stone-300 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs sm:text-sm text-stone-900">Lunch Slot (11:30 AM – 3:00 PM)</span>
                  {isLunchBooked ? (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      ⛔ Booked
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Available
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-500">
                  {isLunchBooked ? `Reserved by ${lunchSlot?.bookedBy || 'Another client'}` : 'Ideal for campus graduations & office team lunches'}
                </p>
              </button>

              {/* Dinner Slot */}
              <button
                type="button"
                disabled={isDinnerBooked}
                onClick={() => handleSelectSlot('dinner')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isDinnerBooked
                    ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed opacity-75'
                    : selectedTimeSlot === 'dinner'
                    ? 'bg-amber-50/80 border-amber-500 ring-1 ring-amber-500 shadow-2xs cursor-pointer'
                    : 'bg-white border-stone-200 hover:border-stone-300 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs sm:text-sm text-stone-900">Dinner Slot (5:30 PM – 9:30 PM)</span>
                  {isDinnerBooked ? (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      ⛔ Booked
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Available
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-stone-500">
                  {isDinnerBooked ? `Reserved by ${dinnerSlot?.bookedBy || 'Another client'}` : 'Perfect for house parties, birthday bashes & date nights'}
                </p>
              </button>
            </div>
          </div>

          {/* Step 3: Package & Guests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-1">
                3. Catering Package
              </label>
              <select
                value={selectedPackageId}
                onChange={(e) => setSelectedPackageId(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-medium"
              >
                {chef.packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} — KES {pkg.pricePerPerson}/head
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-1">
                Estimated Headcount
              </label>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-stone-400" />
                <input
                  type="number"
                  min={chef.minGuests}
                  max={chef.maxGuests}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold"
                />
                <span className="text-xs text-stone-500 whitespace-nowrap">guests</span>
              </div>
            </div>
          </div>

          {/* Step 4: Customer Details */}
          <div className="space-y-3 pt-2 border-t border-stone-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Your Full Name / Group Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Brian Otieno (JKUAT Bash)"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Contact Phone (M-Pesa / WhatsApp)
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="07XX XXX XXX"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">
                Event Location & Notes (Compound, kitchen setup, diet restrictions)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Roysambu apartment rooftop, outdoor charcoal available, 2 vegans"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Pricing Summary & Lock Button */}
          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-stone-500 uppercase font-semibold">Total Event Investment</span>
              <div className="text-2xl font-black text-stone-900 font-display">
                KES {totalPrice.toLocaleString()}
                <span className="text-xs font-normal text-stone-500 ml-1">
                  ({guestCount} guests × KES {activePackage.pricePerPerson})
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto bg-stone-900 hover:bg-stone-800 text-white font-bold py-3 px-6 rounded-xl text-xs sm:text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 active:scale-98"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Confirm & Lock Date Slot</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
