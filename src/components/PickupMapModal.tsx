import React, { useState } from 'react';
import { MapPin, Navigation, Clock, Phone, Users, CheckCircle2, Compass, AlertCircle } from 'lucide-react';
import { PickupLocation } from '../types';
import { sounds } from '../services/sound';

interface PickupMapModalProps {
  locations: PickupLocation[];
  selectedLocation: PickupLocation;
  onSelectLocation: (location: PickupLocation) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const PickupMapModal: React.FC<PickupMapModalProps> = ({
  locations,
  selectedLocation,
  onSelectLocation,
  onClose,
  isModal = false,
}) => {
  const [activeLoc, setActiveLoc] = useState<PickupLocation>(selectedLocation);
  const [showDirectionsGuide, setShowDirectionsGuide] = useState(false);

  const handlePick = (loc: PickupLocation) => {
    setActiveLoc(loc);
    sounds.playTap();
  };

  const handleConfirm = () => {
    onSelectLocation(activeLoc);
    if (onClose) onClose();
  };

  const content = (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 font-display tracking-tight">
            Kibandaski Pickup Hubs & Live Map
          </h2>
          <p className="text-xs sm:text-sm text-stone-500">
            Pinpoint the closest counter across Nairobi universities and tech districts for under-5-minute pickup.
          </p>
        </div>

        {isModal && onClose && (
          <button
            onClick={onClose}
            className="self-end sm:self-auto w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Main Grid: Interactive Map Visual + Location Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Interactive Visual Map (7 Cols) */}
        <div className="lg:col-span-7 bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 shadow-md relative">
          
          {/* Map Controls Header */}
          <div className="p-3 bg-gradient-to-r from-[#1f1025] to-[#3a1322] border-b border-orange-950/60 flex items-center justify-between text-xs text-orange-200">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-orange-400 animate-spin-slow" />
              <span className="font-bold text-white">Nairobi Sunset Metro Grid</span>
              <span className="text-orange-400/60">·</span>
              <span className="text-amber-300 font-medium">5 Golden-Hour Hubs</span>
            </div>
            <div className="text-[11px] text-orange-200/70 hidden sm:block">
              Click any pin to inspect & route
            </div>
          </div>

          {/* SVG Map Canvas with Sunset Atmosphere */}
          <div className="relative aspect-4/3 w-full bg-[#1b0f20] p-4 flex items-center justify-center select-none overflow-hidden">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full stroke-orange-950/40 fill-none"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Nairobi Grid Road System */}
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#2d1533" strokeWidth="0.4" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#grid)" />

              {/* Major Nairobi Arteries (Thika Superhighway, Uhuru Hwy, Waiyaki Way, Ngong Rd) */}
              <path
                d="M 50 46 L 82 15"
                stroke="#6c2816"
                strokeWidth="1.8"
                strokeDasharray="2 1"
              />
              <path
                d="M 50 46 L 38 32"
                stroke="#6c2816"
                strokeWidth="1.8"
              />
              <path
                d="M 50 46 L 34 64 L 28 78"
                stroke="#6c2816"
                strokeWidth="1.8"
              />

              {/* Walking Pulse connection from selected location in sunset coral */}
              <circle
                cx={activeLoc.coords.x}
                cy={activeLoc.coords.y}
                r="7"
                fill="none"
                stroke="#f97316"
                strokeWidth="0.8"
                opacity="0.5"
                className="animate-ping"
              />

              {/* Render Pins for each Location */}
              {locations.map((loc) => {
                const isSelected = loc.id === activeLoc.id;
                return (
                  <g
                    key={loc.id}
                    onClick={() => handlePick(loc)}
                    className="cursor-pointer group"
                  >
                    {/* Glowing highlight circle */}
                    <circle
                      cx={loc.coords.x}
                      cy={loc.coords.y}
                      r={isSelected ? '4' : '2.5'}
                      fill={isSelected ? '#f97316' : '#e11d48'}
                      className="transition-all duration-300 shadow-lg"
                    />

                    {/* Pin center point */}
                    <circle
                      cx={loc.coords.x}
                      cy={loc.coords.y}
                      r="1"
                      fill="#fff"
                    />

                    {/* Label */}
                    <text
                      x={loc.coords.x}
                      y={loc.coords.y - 3.5}
                      fontSize="2.8"
                      fontWeight="bold"
                      textAnchor="middle"
                      fill={isSelected ? '#fdba74' : '#fecdd3'}
                      className="transition-colors drop-shadow-md select-none"
                    >
                      {loc.nickname}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Map Legend Overlay in bottom left */}
            <div className="absolute bottom-3 left-3 bg-[#180c1d]/90 backdrop-blur-md p-2.5 rounded-xl border border-orange-900/60 text-[10px] text-orange-200 space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                <span>Active Pickup Counter</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span>Open Kitchen Hubs</span>
              </div>
            </div>
          </div>

          {/* Quick Active Spot Banner below canvas */}
          <div className="p-4 bg-[#180c1d] border-t border-orange-950 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-400" />
              <span className="text-orange-200/80">Focused Hub:</span>
              <strong className="text-white font-display">{activeLoc.name}</strong>
            </div>
            <div className="text-orange-400 font-bold">
              {activeLoc.distanceKm} km away ({activeLoc.walkMinutes}m walk)
            </div>
          </div>
        </div>

        {/* Location List & Selection Details (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center justify-between">
            <span>All Pickup Locations</span>
            <span>{locations.length} Hubs Open</span>
          </div>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {locations.map((loc) => {
              const isSelected = loc.id === activeLoc.id;
              const isCurrentBranch = loc.id === selectedLocation.id;

              return (
                <div
                  key={loc.id}
                  onClick={() => handlePick(loc)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-amber-50/70 border-amber-500 ring-1 ring-amber-500 shadow-2xs'
                      : 'bg-white border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs sm:text-sm text-stone-900 font-display">
                          {loc.name}
                        </h4>
                        {isCurrentBranch && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">{loc.address}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-stone-900">{loc.walkMinutes} min</span>
                      <span className="text-[10px] text-stone-500 block">walk</span>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-600">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-stone-400" />
                      <span>Queue: {loc.crowdLevel}</span>
                    </span>
                    <span className="text-emerald-700 font-medium">{loc.operatingHours}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Location Action Panel */}
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
            <div className="text-xs text-stone-700 space-y-1">
              <div className="font-bold text-stone-900">{activeLoc.name}</div>
              <div className="text-[11px] text-stone-500">{activeLoc.popularWith}</div>
              <div className="flex items-center gap-2 pt-1 text-[11px] text-stone-600">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>Mama Otis Counter Line: {activeLoc.phone}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDirectionsGuide(!showDirectionsGuide)}
                className="py-2.5 px-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                <span>{showDirectionsGuide ? 'Hide Route' : 'Walking Guide'}</span>
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="py-2.5 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 active:scale-98"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Select for Orders</span>
              </button>
            </div>

            {/* Turn by turn walking guide preview */}
            {showDirectionsGuide && (
              <div className="p-3 bg-white rounded-lg border border-stone-200 text-xs space-y-2 animate-in fade-in">
                <div className="font-bold text-stone-900 flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-emerald-600" />
                  <span>Turn-by-turn Campus Route:</span>
                </div>
                <ol className="list-decimal list-inside text-stone-600 space-y-1 text-[11px] leading-relaxed">
                  <li>Exit your campus hall or tech office building toward main road.</li>
                  <li>Head towards {activeLoc.address} (approx {activeLoc.walkMinutes} min walk or 2 min Boda ride).</li>
                  <li>Look for the yellow-and-black &ldquo;KIBANDASKI&rdquo; neon sign & clean takeaway counter.</li>
                  <li>Show your order token to Mama Otis or Chef on duty for instant bag handoff!</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200">
          {content}
        </div>
      </div>
    );
  }

  return <section className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</section>;
};
