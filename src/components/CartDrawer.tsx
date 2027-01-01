import React from 'react';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, MapPin, Sparkles, AlertCircle } from 'lucide-react';
import { CartItem, PickupLocation } from '../types';
import { sounds } from '../services/sound';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: () => void;
  selectedLocation: PickupLocation;
  loyaltyPoints: number;
  usePointsDiscount: boolean;
  onTogglePointsDiscount: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  selectedLocation,
  loyaltyPoints,
  usePointsDiscount,
  onTogglePointsDiscount,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const discount = usePointsDiscount && loyaltyPoints >= 100 ? 50 : 0;
  const total = Math.max(0, subtotal - discount);
  const pointsToEarn = Math.floor(total / 10);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-dvh shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-50 rounded-xl text-amber-700">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base sm:text-lg font-display">Your Order Bag</h2>
              <p className="text-xs text-stone-500">
                {items.length} unique meal{items.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center font-bold text-sm cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Pickup Location notice */}
        <div className="shrink-0 bg-amber-50/60 border-b border-amber-200/50 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-stone-700">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate font-medium">Pickup: {selectedLocation.name}</span>
          </div>
          <span className="text-stone-500 shrink-0">{selectedLocation.walkMinutes}m walk</span>
        </div>

        {/* Items List */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-3 text-stone-400">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-stone-800 text-base mb-1">Your bag is hungry</h3>
              <p className="text-xs text-stone-500 mb-6">
                Explore our campus specials starting from KES 80. Chapo Dondo, Rolex, or sizzling Wet Fry are ready!
              </p>
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-stone-800 transition-colors"
              >
                Browse Daily Menu
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-stone-200/90 bg-stone-50/50 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 min-w-0">
                    <img
                      src={item.menuItem.image}
                      alt={item.menuItem.name}
                      className="w-14 h-14 rounded-lg object-cover bg-stone-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-stone-900 text-xs sm:text-sm font-display leading-tight">
                        {item.menuItem.name}
                      </h4>
                      <div className="text-xs font-semibold text-stone-700 mt-0.5">
                        KES {item.unitPrice} each
                      </div>

                      {/* Customizations tags */}
                      {item.customizations.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {item.customizations.map((c) => (
                            <span
                              key={c.id}
                              className="text-[10px] bg-white border border-stone-200 px-1.5 py-0.5 rounded text-stone-600 font-medium"
                            >
                              +{c.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Kitchen special note */}
                      {item.specialInstructions && (
                        <p className="text-[10px] text-amber-700 italic mt-1">
                          &ldquo;{item.specialInstructions}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onRemoveItem(item.id);
                      sounds.playTap();
                    }}
                    className="shrink-0 text-stone-400 hover:text-rose-600 p-1 cursor-pointer transition-colors"
                    title="Remove dish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Quantity and Subtotal control */}
                <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 text-xs">
                  <div className="flex items-center gap-2 bg-white rounded-lg border border-stone-200 p-1">
                    <button
                      onClick={() => {
                        onUpdateQuantity(item.id, item.quantity - 1);
                        sounds.playTap();
                      }}
                      className="w-6 h-6 rounded flex items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-stone-900 w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => {
                        onUpdateQuantity(item.id, item.quantity + 1);
                        sounds.playTap();
                      }}
                      className="w-6 h-6 rounded flex items-center justify-center text-stone-600 hover:bg-stone-100 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="font-bold text-stone-900">
                    KES {item.unitPrice * item.quantity}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Loyalty & Checkout */}
        {items.length > 0 && (
          <div className="shrink-0 max-h-[60dvh] overflow-y-auto p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-stone-200 bg-stone-50 space-y-3">
            {/* Loyalty points discount toggle */}
            {loyaltyPoints >= 100 && (
              <div className="bg-white p-3 rounded-xl border border-amber-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <div>
                    <span className="font-semibold text-stone-900">Redeem 100 Chapo Points</span>
                    <p className="text-[10px] text-stone-500">Save KES 50 on this order</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePointsDiscount}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer border ${
                    usePointsDiscount
                      ? 'bg-amber-500 text-stone-950 border-amber-500'
                      : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  {usePointsDiscount ? 'Applied (-50)' : 'Apply'}
                </button>
              </div>
            )}

            {/* Calculations breakdown */}
            <div className="space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900">KES {subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Chapo Club Perk</span>
                  <span>-KES {discount}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-stone-200 text-base font-extrabold text-stone-900 font-display">
                <span>Total to Pay</span>
                <span className="text-xl">KES {total}</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-amber-700 font-medium pt-0.5">
                <Sparkles className="w-3 h-3" />
                <span>You will earn +{pointsToEarn} Chapo points with this meal!</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={onProceedToCheckout}
              className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer active:scale-98"
            >
              <span>Proceed to Fast Checkout</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
