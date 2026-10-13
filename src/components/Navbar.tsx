import React from 'react';
import { ShoppingBag, MapPin, Sparkles, ChefHat, Star, Clock, UtensilsCrossed } from 'lucide-react';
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
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 transition-all">
      {/* Top Banner / Brand bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('menu')}
              className="text-left flex items-center gap-2.5 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-orange-500/25 tracking-tighter group-hover:scale-105 transition-transform">
                K
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-stone-900 font-display">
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
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Chapo Points widget */}
            <button
              onClick={() => setActiveTab('loyalty')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-orange-950 border border-orange-200/80 transition-colors cursor-pointer shadow-2xs"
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
              className="flex lg:hidden items-center justify-center p-2 rounded-lg text-stone-600 hover:bg-stone-100 text-xs cursor-pointer border border-stone-200"
              title="Pickup Branch"
            >
              <MapPin className="w-4 h-4 text-orange-600" />
            </button>

            {/* Cart trigger button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2 bg-gradient-to-r from-stone-900 to-stone-850 hover:from-stone-850 hover:to-stone-800 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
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
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none py-1.5 border-t border-stone-100 text-xs sm:text-sm font-medium">
          <button
            onClick={() => setActiveTab('menu')}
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
      </div>
    </header>
  );
};
