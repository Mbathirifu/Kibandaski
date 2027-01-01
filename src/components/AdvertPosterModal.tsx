import React, { useState } from 'react';
import { X, Printer, Copy, Check, Sparkles, MapPin, Clock, ExternalLink } from 'lucide-react';
import { sounds } from '../services/sound';

interface AdvertPosterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdvertPosterModal: React.FC<AdvertPosterModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : '';

  if (!isOpen) return null;

  const handlePrint = () => {
    sounds.playTap();
    window.print();
  };

  const handleCopyText = () => {
    sounds.playTap();
    const promoText = `🔥 KARIBU KIBANDASKI - THE CAMPUS FOOD SPOT! 🥞\n\nCraving hot, flaky layered chapatis and rich beef stew between lectures?\nSkip the long counter lines! Order ahead on Kibandaski, get your token, and pick up in 8 minutes!\n\n🌟 Combos:\n• Chapo Ndengu Feast: KES 130\n• Tender Beef Stew + 2 Chapos: KES 280\n• Maharagwe Power: KES 120\n• Fresh Hass Avocado: KES 30\n\n⚡ Pay securely via M-Pesa & collect at Student Center or Science Complex!\nOrder now and earn Chapo Loyalty Points!\n\n🔗 ${siteUrl}`;

    navigator.clipboard.writeText(promoText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {
      const textarea = document.createElement('textarea');
      textarea.value = promoText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-stone-900 border border-orange-500/40 rounded-3xl shadow-2xl overflow-hidden my-auto text-stone-100 flex flex-col max-h-[92vh]">
        {/* Modal Controls Header */}
        <div className="flex items-center justify-between p-4 bg-stone-950 border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-sm font-black text-white font-display">
              Kibandaski Campus Advert Poster
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-stone-700"
              title="Copy WhatsApp Promo Text"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Poster Canvas */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="bg-[#14100e] border-2 border-orange-600 rounded-2xl overflow-hidden shadow-xl text-stone-100">
            {/* Poster Header */}
            <div className="bg-gradient-to-r from-[#7c1a0e] via-[#c2410c] to-[#f97316] p-5 text-center text-white border-b-2 border-amber-400 relative">
              <span className="inline-block bg-stone-900/90 text-amber-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-amber-400/50 mb-2">
                🔥 Nairobi Campus Food Revolution
              </span>
              <h2 className="text-3xl sm:text-4xl font-black font-display uppercase tracking-tight text-white drop-shadow-md">
                KIBANDASKI
              </h2>
              <p className="text-xs sm:text-sm font-bold text-amber-100 mt-1">
                Authentic Flaky Chapos &amp; Sizzling Stews · Hot, Fast &amp; Affordable!
              </p>
            </div>

            {/* Poster Hero Image */}
            <div className="relative h-64 sm:h-80 w-full bg-stone-950 overflow-hidden">
              <img
                src="/kibandaski_poster.jpg"
                alt="Hot Flaky Chapati, Simmering Beef Stew, and Fresh Ndengu at Kibandaski"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  if (img.dataset.fallbackTried) {
                    img.style.display = 'none';
                  } else {
                    img.dataset.fallbackTried = 'true';
                    img.src = '/src/assets/images/kibandaski_poster_art_1791965522724.jpg';
                  }
                }}
              />
              <div className="absolute top-3 right-3 bg-emerald-600 text-white font-black text-xs px-3 py-1.5 rounded-xl border border-emerald-300 shadow-lg">
                Meals From KES 120/=
              </div>
              <div className="absolute bottom-3 left-3 bg-stone-950/85 backdrop-blur-md border border-orange-500/50 rounded-xl p-2.5 flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center font-black text-white text-sm">
                  ⚡
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white">8-Minute Express Pickup</h4>
                  <p className="text-[10px] text-orange-200">Order ahead on phone · Zero counter waiting</p>
                </div>
              </div>
            </div>

            {/* Key Value Props */}
            <div className="grid grid-cols-3 bg-stone-900/90 border-y border-stone-800 text-center py-2.5 px-2 text-xs">
              <div className="border-r border-stone-800">
                <div className="text-base">🥞</div>
                <div className="font-bold text-white text-[11px]">Layered Chapos</div>
                <div className="text-[9px] text-stone-400">Freshly kneaded all day</div>
              </div>
              <div className="border-r border-stone-800">
                <div className="text-base">📱</div>
                <div className="font-bold text-white text-[11px]">Live Token Tracker</div>
                <div className="text-[9px] text-stone-400">Alerts when food is ready</div>
              </div>
              <div>
                <div className="text-base">⭐</div>
                <div className="font-bold text-white text-[11px]">Chapo Points</div>
                <div className="text-[9px] text-stone-400">Rewards on every order</div>
              </div>
            </div>

            {/* Top Favorites Menu */}
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-orange-400 uppercase">
                <span>🔥 Campus Top Combos</span>
                <span className="text-stone-400 font-normal lowercase text-[11px]">made fresh daily</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="bg-stone-900/80 p-2.5 rounded-xl border border-stone-800 flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-white">Chapo Ndengu Feast</h5>
                    <p className="text-[10px] text-stone-400">2 flaky chapos + seasoned green grams</p>
                  </div>
                  <span className="bg-stone-800 text-amber-300 font-black px-2 py-1 rounded-lg">KES 130</span>
                </div>

                <div className="bg-stone-900/80 p-2.5 rounded-xl border border-stone-800 flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-white">Beef Stew + 2 Chapos</h5>
                    <p className="text-[10px] text-stone-400">Tender beef in rich onion-tomato gravy</p>
                  </div>
                  <span className="bg-stone-800 text-amber-300 font-black px-2 py-1 rounded-lg">KES 280</span>
                </div>

                <div className="bg-stone-900/80 p-2.5 rounded-xl border border-stone-800 flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-white">Maharagwe Power Bowl</h5>
                    <p className="text-[10px] text-stone-400">Protein-packed stewed yellow beans &amp; chapo</p>
                  </div>
                  <span className="bg-stone-800 text-amber-300 font-black px-2 py-1 rounded-lg">KES 120</span>
                </div>

                <div className="bg-stone-900/80 p-2.5 rounded-xl border border-stone-800 flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-white">Fresh Avocado &amp; Kachumbari</h5>
                    <p className="text-[10px] text-stone-400">Ripe Hass avocado + fresh chili kachumbari</p>
                  </div>
                  <span className="bg-stone-800 text-amber-300 font-black px-2 py-1 rounded-lg">KES 30</span>
                </div>
              </div>

              {/* Order Instructions & QR */}
              <div className="mt-3 bg-stone-900 p-3.5 rounded-xl border border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-bold text-white">⚡ Skip The Queue in 3 Steps:</h4>
                  <p className="text-[11px] text-stone-300">1. Open Kibandaski app ➔ 2. Pay via M-Pesa ➔ 3. Pick up with Token</p>
                  <p className="text-[10px] text-orange-400 font-medium">📍 Student Center Food Court · Science Complex Quad</p>
                </div>
                <div className="bg-white px-3 py-2 rounded-xl text-stone-950 text-center shrink-0">
                  <div className="text-[9px] font-black text-orange-600 uppercase">Order online</div>
                  <div className="text-[11px] font-black break-all max-w-[9rem]">
                    {siteUrl.replace(/^https?:\/\//, '')}
                  </div>
                </div>
              </div>
            </div>

            {/* Poster Footer Bar */}
            <div className="bg-stone-950 p-3 border-t border-stone-800 flex flex-wrap items-center justify-between text-[10px] text-stone-400 gap-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-orange-500" />
                Pickup: Student Center &amp; Science Quad
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-orange-500" />
                Mon–Sat: 10:30 AM – 9:00 PM
              </span>
              <span className="text-amber-400 font-bold">Lipa Na M-Pesa Available</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-stone-950 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400 shrink-0">
          <span>Tip: tap Print / PDF, then choose "Save as PDF"</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-stone-800 hover:bg-stone-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
