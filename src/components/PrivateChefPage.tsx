import React, { useState } from 'react';
import { ChefHat, Calendar, MessageSquare, Star, Award, Users, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { Chef, ChefBooking } from '../types';
import { CHEFS_DATA } from '../data/mockData';
import { ChefCalendarModal } from './ChefCalendarModal';
import { sounds } from '../services/sound';
import { chefEnquiryWhatsAppUrl, chefBookingWhatsAppUrl } from '../data/vendor';

interface PrivateChefPageProps {
  chefBookings: ChefBooking[];
  onBookingConfirmed: (booking: ChefBooking) => void;
}

export const PrivateChefPage: React.FC<PrivateChefPageProps> = ({
  chefBookings,
  onBookingConfirmed,
}) => {
  const [selectedChefForCalendar, setSelectedChefForCalendar] = useState<Chef | null>(null);

  const handleOpenCalendar = (chef: Chef) => {
    setSelectedChefForCalendar(chef);
    sounds.playTap();
  };

  const handleOpenChat = (chef: Chef) => {
    window.open(chefEnquiryWhatsAppUrl(chef.name), '_blank', 'noopener');
    sounds.playTap();
  };

  return (
    <section className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Hero Banner with Sunset Theme */}
      <div className="bg-gradient-to-br from-[#1d0e22] via-[#431427] via-[#7c2612] to-[#b83d12] rounded-2xl border border-orange-900/40 text-white p-6 sm:p-8 shadow-lg shadow-orange-950/20 relative overflow-hidden">
        <div className="max-w-2xl space-y-3 relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-wider">
            <ChefHat className="w-4 h-4 text-orange-400" />
            <span>Sunset Banquets & Private Dining on Demand</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
            Bring a Kibandaski Master Chef to your hostel bash or sunset rooftop sherehe.
          </h1>
          <p className="text-orange-100/90 text-xs sm:text-sm leading-relaxed">
            Need catering for a campus graduation, tech startup hackathon, or golden-hour Nyama Choma chillout? Request your date and time slot, then chat with us on WhatsApp about spices and menus.
          </p>

          <div className="flex flex-wrap gap-2 pt-2 text-xs text-orange-200">
            <span className="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30">
              📅 Choose your date &amp; time slot
            </span>
            <span className="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30">
              💬 Ask questions on WhatsApp
            </span>
            <span className="bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30 text-amber-300 font-semibold">
              🔥 From KES 550 per person
            </span>
          </div>
        </div>

        {/* Ambient sunset glow orb */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-gradient-to-tl from-rose-600 via-orange-500 to-amber-300 opacity-25 blur-2xl pointer-events-none"></div>
      </div>

      {/* Confirmed Bookings Strip (if any exist) */}
      {chefBookings.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Your Chef Booking Requests ({chefBookings.length})</span>
            </h3>
            <span className="text-xs text-emerald-800 font-semibold">Chef confirms on WhatsApp</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chefBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white p-4 rounded-xl border border-emerald-200/80 text-xs shadow-2xs space-y-1.5"
              >
                <div className="flex justify-between items-baseline font-bold text-stone-900 font-display">
                  <span>{b.chefName} · {b.packageName}</span>
                  <span className="text-emerald-700">KES {b.totalPrice.toLocaleString()}</span>
                </div>
                <div className="text-stone-600 flex items-center gap-2">
                  <span>Date: {b.date}</span>
                  <span>·</span>
                  <span className="capitalize">{b.timeSlot} Window</span>
                  <span>·</span>
                  <span>{b.guestCount} guests</span>
                </div>
                <div className="text-[11px] text-stone-500">
                  Client: {b.customerName} ({b.customerPhone})
                </div>
                <button
                  type="button"
                  onClick={() => window.open(chefBookingWhatsAppUrl(b), '_blank', 'noopener')}
                  className="mt-1 w-full py-2 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 text-xs font-bold cursor-pointer"
                >
                  Send booking request on WhatsApp
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Master Chefs Cards */}
      <div className="space-y-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 font-display">
            Selected Culinary Professionals
          </h2>
          <p className="text-xs sm:text-sm text-stone-500">
            Vetted for taste authenticity, extreme hygiene, and punctual sherehe execution.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {CHEFS_DATA.map((chef) => (
            <div
              key={chef.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Cover Image & Avatar */}
                <div className="relative h-44 w-full bg-stone-100 overflow-hidden">
                  <img
                    src={chef.coverImage}
                    alt={chef.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent"></div>

                  <div className="absolute bottom-3 left-4 flex items-center gap-3">
                    <img
                      src={chef.avatar}
                      alt={chef.name}
                      className="w-14 h-14 rounded-full object-cover ring-2 ring-amber-400 bg-stone-200 shadow-md"
                    />
                    <div className="text-white">
                      <h3 className="font-bold text-base font-display drop-shadow-sm leading-tight">
                        {chef.name}
                      </h3>
                      <p className="text-[11px] text-amber-300 font-medium">{chef.alias}</p>
                    </div>
                  </div>

                  <div className="absolute top-3 right-3 bg-stone-950/80 backdrop-blur-md px-2 py-1 rounded-md text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{chef.rating}</span>
                    <span className="text-stone-400">({chef.reviewsCount})</span>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 space-y-4">
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                    {chef.bio}
                  </p>

                  {/* Specialties tags */}
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block mb-1.5">
                      Signature Specialties
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {chef.specialties.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] bg-stone-100 text-stone-700 px-2 py-0.5 rounded font-medium"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Available Packages Snapshot */}
                  <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200/80 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider block">
                      Popular Catering Packages
                    </span>
                    {chef.packages.map((pkg) => (
                      <div key={pkg.id} className="text-xs border-b border-stone-200/50 pb-2 last:border-0 last:pb-0">
                        <div className="flex justify-between font-bold text-stone-900">
                          <span>{pkg.name}</span>
                          <span className="text-emerald-700">KES {pkg.pricePerPerson}/head</span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">{pkg.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Calendar vs Message */}
              <div className="p-5 pt-0 grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleOpenChat(chef)}
                  className="py-2.5 px-3 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
                  <span>Ask on WhatsApp</span>
                </button>

                <button
                  onClick={() => handleOpenCalendar(chef)}
                  className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 active:scale-98"
                >
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>Check Dates</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Calendar Modal */}
      {selectedChefForCalendar && (
        <ChefCalendarModal
          chef={selectedChefForCalendar}
          isOpen={!!selectedChefForCalendar}
          onClose={() => setSelectedChefForCalendar(null)}
          onBookingConfirmed={(booking) => {
            onBookingConfirmed(booking);
            setSelectedChefForCalendar(null);
            window.open(chefBookingWhatsAppUrl(booking), '_blank', 'noopener');
          }}
        />
      )}

    </section>
  );
};
