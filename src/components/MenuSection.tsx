import React, { useState } from 'react';
import { Search, Flame, Clock, Plus, Sparkles, SlidersHorizontal, Check, AlertCircle } from 'lucide-react';
import { MenuItem, Category, CustomizationOption } from '../types';
import { sounds } from '../services/sound';

interface MenuSectionProps {
  menuItems: MenuItem[];
  onAddToCart: (item: MenuItem, customizations?: CustomizationOption[], notes?: string) => void;
  isOffline: boolean;
  selectedLocationName: string;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  menuItems,
  onAddToCart,
  isOffline,
  selectedLocationName,
}) => {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedCustomizations, setSelectedCustomizations] = useState<Record<string, boolean>>({});
  const [kitchenNotes, setKitchenNotes] = useState('');

  // Filter items
  const filteredItems = menuItems.filter((item) => {
    const matchesCat =
      activeCategory === 'all'
        ? true
        : activeCategory === 'budget-student'
        ? item.price <= 200 || item.category === 'budget-student'
        : item.category === activeCategory;

    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.swahiliName && item.swahiliName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPrice = item.price <= maxPrice;

    return matchesCat && matchesSearch && matchesPrice;
  });

  const handleOpenCustomizer = (item: MenuItem) => {
    setCustomizingItem(item);
    setSelectedCustomizations({});
    setKitchenNotes('');
    sounds.playTap();
  };

  const handleToggleOption = (optId: string) => {
    setSelectedCustomizations((prev) => ({
      ...prev,
      [optId]: !prev[optId],
    }));
    sounds.playTap();
  };

  const handleConfirmCustomization = () => {
    if (!customizingItem) return;
    const chosenOptions = customizingItem.customizations.filter((c) => selectedCustomizations[c.id]);
    onAddToCart(customizingItem, chosenOptions, kitchenNotes);
    setCustomizingItem(null);
  };

  return (
    <section className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Welcome & Value Proposition Banner with Nairobi Sunset Theme */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1c0f22] via-[#3d1326] via-[#752514] to-[#b83d12] text-white p-6 sm:p-8 mb-8 border border-orange-900/40 shadow-lg shadow-orange-950/20">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 mb-2 tracking-wide uppercase">
            <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
            <span>Nairobi Sunset Street-Gourmet · Golden-Hour Meals</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3 font-display">
            Fast, stylish & sizzling sunset meals that won&apos;t break your semester pocket.
          </h1>
          <p className="text-orange-100/90 text-sm sm:text-base leading-relaxed mb-4">
            From layered flaky Chapo Dondo to sizzling Beef Wet Fry and organic Kienyeji bowls. Order via M-Pesa or Cash with 4-minute pickup at {selectedLocationName}.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-orange-200">
            <span className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Live Sunset Kitchen Active
            </span>
            <span className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30 text-amber-300 font-semibold">
              ⚡ 10 Chapo Points per KES 100
            </span>
            <span className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-md border border-orange-500/30">
              📲 Lipa na M-Pesa & Cash
            </span>
          </div>
        </div>

        {/* Ambient sunset glow effect in background */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-gradient-to-tl from-orange-500 via-rose-500 to-amber-300 opacity-30 blur-2xl pointer-events-none"></div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Category Tabs (Segmented control) */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {[
              { id: 'all', label: 'All Dishes' },
              { id: 'budget-student', label: 'Campus Budget (≤ KES 200)' },
              { id: 'power-bowls', label: 'Pro Power Bowls' },
              { id: 'rolex-bites', label: 'Rolex & Bites' },
              { id: 'kienyeji-soul', label: 'Kienyeji Soul Food' },
              { id: 'drinks-chai', label: 'Fresh Juices & Chai' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveCategory(tab.id as Category);
                  sounds.playTap();
                }}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 text-stone-950 font-bold shadow-xs'
                    : 'bg-white hover:bg-orange-50 text-stone-700 border border-stone-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapo, dondo, pilau, greens..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Quick Budget Slider & Offline status notes */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-stone-500 px-1">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
            <span>Budget Ceiling:</span>
            <span className="font-bold text-orange-950">KES {maxPrice}</span>
            <input
              type="range"
              min="80"
              max="500"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="accent-orange-500 w-24 sm:w-32 cursor-pointer ml-1"
            />
          </div>

          <div className="text-right">
            Showing <span className="font-bold text-stone-800">{filteredItems.length}</span> meals available
          </div>
        </div>
      </div>

      {/* Menu Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-stone-200 p-8">
          <AlertCircle className="w-10 h-10 text-stone-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800 mb-1">No meals match your filter</h3>
          <p className="text-xs text-stone-500 mb-4">Try resetting the search keyword or increasing your budget slider.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
              setMaxPrice(500);
            }}
            className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-stone-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const hasCustomizations = item.customizations && item.customizations.length > 0;

            return (
              <div
                key={item.id}
                className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Image Header with Live status badges */}
                <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Top Overlay Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {item.isStudentFavorite && (
                      <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-stone-950 font-black text-[10px] tracking-wider uppercase px-2 py-0.5 rounded shadow-xs">
                        Campus Fav
                      </span>
                    )}
                    {item.isPopular && !item.isStudentFavorite && (
                      <span className="bg-gradient-to-r from-stone-900 to-[#3b1220] border border-rose-800/40 text-amber-300 font-bold text-[10px] tracking-wider uppercase px-2 py-0.5 rounded shadow-xs">
                        Sunset Special
                      </span>
                    )}
                  </div>

                  {/* Real-time stock / simmering badge */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium bg-stone-950/85 backdrop-blur-md text-white px-2.5 py-1 rounded-lg border border-orange-500/20">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>
                        {item.stockLeft > 0 ? `${item.stockLeft} portions left` : 'Fresh batch cooking'}
                      </span>
                    </span>

                    <span className="flex items-center gap-1 text-orange-200">
                      <Clock className="w-3 h-3 text-orange-400" />
                      <span>{item.prepTimeMinutes}m prep</span>
                    </span>
                  </div>
                </div>

                {/* Content body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Metadata line (clean typographic line per design rules) */}
                    <div className="flex items-center gap-2 text-xs text-stone-500 mb-1 font-medium">
                      <span>{item.swahiliName || item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center text-orange-700">
                        <Flame className="w-3 h-3 mr-0.5 fill-orange-500 text-orange-500" />
                        {item.spiceLevel === 1 ? 'Mild' : item.spiceLevel === 2 ? 'Medium' : 'Moto!'}
                      </span>
                      {item.calories && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.calories} kcal</span>
                        </>
                      )}
                    </div>

                    {/* Dish Title */}
                    <h3 className="font-bold text-base sm:text-lg text-stone-900 leading-snug mb-1 font-display group-hover:text-orange-600 transition-colors">
                      {item.name}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed mb-3">
                      {item.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-4 text-[11px] text-stone-500">
                      {item.tags.map((tag) => (
                        <span key={tag} className="text-stone-600">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Price & Action Row */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[10px] text-stone-500 uppercase font-semibold">Affordable Price</div>
                      <div className="text-lg sm:text-xl font-extrabold text-stone-900 font-display">
                        KES {item.price}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {hasCustomizations ? (
                        <button
                          onClick={() => handleOpenCustomizer(item)}
                          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-orange-50/70 hover:bg-orange-100/90 text-orange-950 transition-colors cursor-pointer border border-orange-200/50"
                          title="Customize sides & additions"
                        >
                          <span>Customize</span>
                        </button>
                      ) : null}

                      <button
                        onClick={() => {
                          onAddToCart(item);
                          sounds.playTap();
                        }}
                        className="flex items-center gap-1 bg-gradient-to-r from-stone-900 to-stone-900 hover:from-orange-600 hover:to-rose-600 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
                        title="Add to order bag"
                      >
                        <Plus className="w-3.5 h-3.5 text-orange-400" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customization Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-stone-100">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider">
                    Custom Add-ons & Sides
                  </span>
                  <h3 className="text-lg font-bold text-stone-900 font-display">{customizingItem.name}</h3>
                </div>
                <button
                  onClick={() => setCustomizingItem(null)}
                  className="text-stone-400 hover:text-stone-600 text-sm font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-stone-800 block mb-2">
                  Upgrade your dish with Kibandaksi staples:
                </label>
                <div className="space-y-2">
                  {customizingItem.customizations.map((opt) => {
                    const isSelected = !!selectedCustomizations[opt.id];
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => handleToggleOption(opt.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs sm:text-sm transition-all cursor-pointer text-left ${
                          isSelected
                            ? 'bg-amber-50/70 border-amber-400 text-stone-900 shadow-2xs'
                            : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors ${
                              isSelected ? 'bg-amber-500 border-amber-500 text-stone-950' : 'border-stone-300 bg-stone-50'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span className="font-medium">{opt.name}</span>
                        </div>
                        <span className="font-bold text-stone-900">+KES {opt.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-800 block mb-1">
                  Kitchen Note (e.g. &ldquo;Pili pili pembeni&rdquo;, &ldquo;Crispy chapo&rdquo;)
                </label>
                <input
                  type="text"
                  value={kitchenNotes}
                  onChange={(e) => setKitchenNotes(e.target.value)}
                  placeholder="Special instructions for Mama Otis at the jiko..."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                />
              </div>
            </div>

            <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] text-stone-500 uppercase font-semibold">Total with extras</div>
                <div className="text-lg font-extrabold text-stone-900">
                  KES{' '}
                  {customizingItem.price +
                    customizingItem.customizations
                      .filter((c) => selectedCustomizations[c.id])
                      .reduce((acc, c) => acc + c.price, 0)}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCustomizingItem(null)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-200/60 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmCustomization}
                  className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm active:scale-95"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
