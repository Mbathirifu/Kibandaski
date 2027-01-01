import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ShoppingBag, MapPin, Sparkles, ChefHat, Star, Clock, UtensilsCrossed, ChevronLeft, ChevronRight } from 'lucide-react';
import { PickupLocation } from '../types';

export type ActiveTab = 'menu' | 'map' | 'loyalty' | 'reviews' | 'chef' | 'orders';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedLocation: PickupLocation;
  onOpenLocationPicker: () => void;
  cartCount: number;
  onOpenCart: () => void;
  loyaltyPoints: number;
  activeOrderCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedLocation,
  onOpenLocationPicker,
  cartCount,
  onOpenCart,
  loyaltyPoints,
  activeOrderCount,
}) => {
  const navRef = useRef<HTMLElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollHints = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scrollTabs = (direction: 1 | -1) => {
    navRef.current?.scrollBy({ left: direction * 180, behavior: 'smooth' });
  };

  useEffect(() => {
    updateScrollHints();
    const settle = setTimeout(updateScrollHints, 400);
    window.addEventListener('resize', updateScrollHints);
    return () => {
      clearTimeout(settle);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, [updateScrollHints]);

  // Small one-time "peek" so people notice the tabs scroll sideways
  useEffect(() => {
    const el = navRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const out = setTimeout(() => el.scrollTo({ left: 80, behavior: 'smooth' }), 700);
    const back = setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 1400);
    return () => {
      clearTimeout(out);
      clearTimeout(back);
    };
  }, []);

  // Keep the selected tab in view
  useEffect(() => {
    const active = navRef.current?.querySelector('[data-active="true"]') as HTMLElement | null;
    active?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeTab]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 transition-all">
      {/* Top Banner / Brand bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setActiveTab('menu')}
              className="text-left flex items-center gap-2.5 group cursor-pointer min-w-0"
            >
              <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-orange-500/25 tracking-tighter group-hover:scale-105 transition-transform">
                K
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-extrabold text-base sm:text-2xl tracking-tight text-stone-900 font-display truncate min-w-0">
                    KIBANDAKSI
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 hidden sm:inline-block">
                    Sunset Gourmet
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium hidden md:block">
                  Golden-Hour Flavors & Affordable Nairobi Meals
                </p>
              </div>
            </button>

            {/* Location selector */}
            <button
              onClick={onOpenLocationPicker}
              className="hidden lg:flex items-center gap-1.5 ml-4 px-3 py-1.5 rounded-lg bg-orange-50/60 hover:bg-orange-100/80 text-orange-950 text-xs font-medium transition-colors cursor-pointer border border-orange-200/60"
              title="Change pickup counter"
            >
              <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="max-w-[160px] truncate">{selectedLocation.nickname}</span>
              <span className="text-orange-700/60 text-[10px]">({selectedLocation.walkMinutes}m walk)</span>
            </button>
          </div>

          {/* Right actions: Loyalty points, Active Orders, Bag */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Chapo Points widget */}
            <button
              onClick={() => setActiveTab('loyalty')}
              className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-orange-950 border border-orange-200/80 transition-colors cursor-pointer shadow-2xs"
              title="View Chapo Points & Rewards"
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span className="font-bold">{loyaltyPoints}</span>
              <span className="text-orange-800/80 hidden sm:inline">Chapo Pts</span>
            </button>

            {/* Active order badge */}
            {activeOrderCount > 0 && (
              <button
                onClick={() => setActiveTab('orders')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 transition-colors cursor-pointer animate-pulse"
                title="Track Live Order"
              >
                <Clock className="w-3.5 h-3.5 text-rose-600" />
                <span className="hidden sm:inline">Live Order</span>
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              </button>
            )}

            {/* Location button for mobile */}
            <button
              onClick={onOpenLocationPicker}
              className="flex lg:hidden items-center justify-center p-1.5 sm:p-2 rounded-lg text-stone-600 hover:bg-stone-100 text-xs cursor-pointer border border-stone-200"
              title="Pickup Branch"
            >
              <MapPin className="w-4 h-4 text-orange-600" />
            </button>

            {/* Cart trigger button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
              aria-label={`View order bag with ${cartCount} items`}
            >
              <ShoppingBag className="w-4 h-4 text-orange-400" />
              <span className="hidden sm:inline">Bag</span>
              {cartCount > 0 && (
                <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 font-extrabold text-[11px] px-1.5 py-0.2 rounded-full shadow-2xs">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation row with Sunset active highlight */}
        <div className="relative border-t border-stone-100">
        <nav
          ref={navRef}
          onScroll={updateScrollHints}
          className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1.5 pr-10 text-xs sm:text-sm font-medium"
        >
          <button
            onClick={() => setActiveTab('menu')}
            data-active={activeTab === 'menu'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'menu'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Daily Menu & Order</span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            data-active={activeTab === 'map'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'map'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Pickup Hubs & Map</span>
          </button>

          <button
            onClick={() => setActiveTab('chef')}
            data-active={activeTab === 'chef'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'chef'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Book a Private Chef</span>
          </button>

          <button
            onClick={() => setActiveTab('loyalty')}
            data-active={activeTab === 'loyalty'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'loyalty'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Chapo Club Rewards</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            data-active={activeTab === 'reviews'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Diner Reviews</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            data-active={activeTab === 'orders'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'orders'
                ? 'bg-gradient-to-r from-orange-600 to-rose-600 text-white shadow-xs font-semibold'
                : 'text-stone-600 hover:text-stone-900 hover:bg-orange-50/50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Track Orders</span>
          </button>
        </nav>

        {canScrollLeft && (
          <>
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-white via-white/80 to-transparent" />
            <button
              type="button"
              onClick={() => scrollTabs(-1)}
              aria-label="Scroll tabs left"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-stone-200 shadow-sm flex items-center justify-center text-stone-600 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}

        {canScrollRight && (
          <>
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-14 bg-gradient-to-l from-white via-white/90 to-transparent" />
            <button
              type="button"
              onClick={() => scrollTabs(1)}
              aria-label="Scroll tabs right"
              className="absolute right-0 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-orange-500 text-white shadow-md flex items-center justify-center cursor-pointer animate-pulse"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
        </div>
      </div>
    </header>
  );
};
