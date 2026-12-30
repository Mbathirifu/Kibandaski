import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Smartphone,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Sparkles,
  PhoneCall,
  FileText,
  MapPin,
  Clock,
  RotateCcw,
  BellRing,
} from 'lucide-react';
import { CartItem, PaymentMethod, PickupLocation, Order } from '../types';
import { sounds } from '../services/sound';
import { notifications } from '../services/notifications';
import { WhatsAppShareButton } from './WhatsAppShareButton';
import { SendToKitchenButton } from './SendToKitchenButton';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  selectedLocation: PickupLocation;
  totalAmount: number;
  discountAmount: number;
  isOffline: boolean;
  onOrderCompleted: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  selectedLocation,
  totalAmount,
  discountAmount,
  isOffline,
  onOrderCompleted,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('0712 345 678');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');

  // Quick helper to append allergy / note chips
  const handleAddNoteChip = (chip: string) => {
    sounds.playTap();
    setNotes((prev) => {
      if (prev.toLowerCase().includes(chip.toLowerCase())) return prev;
      return prev ? `${prev}, ${chip}` : chip;
    });
  };

  // STK Push Simulation States
  const [isStkTriggered, setIsStkTriggered] = useState(false);
  const [stkPin, setStkPin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Success view state to keep checkout modal open on success
  // (must stay ABOVE the early return below, or React throws a hooks-order error)
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  // Trigger STK Push flow
  const handleInitiateMpesa = () => {
    if (!phoneNumber || phoneNumber.replace(/\s+/g, '').length < 10) {
      setErrorMsg('Please enter a valid Safaricom phone number (e.g. 0712 345 678)');
      return;
    }
    setErrorMsg('');
    sounds.playMpesaPrompt();
    setIsStkTriggered(true);
  };

  // Complete M-Pesa PIN entry & Daraja confirmation
  const handleConfirmMpesaPin = () => {
    if (stkPin.length < 4) {
      setErrorMsg('Enter your 4-digit M-Pesa PIN');
      return;
    }
    setErrorMsg('');
    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      sounds.playSuccess();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}

      const randomCode = 'SI' + Math.floor(10000000 + Math.random() * 90000000).toString(36).toUpperCase().slice(0, 8);
      const tokenNumber = 'KB-' + Math.floor(100 + Math.random() * 900);
      const points = Math.floor(totalAmount / 10);

      const trimmedNotes = notes.trim();
      const order: Order = {
        id: 'ord-' + Date.now(),
        tokenNumber,
        items,
        totalAmount,
        discountAmount,
        paymentMethod: 'mpesa',
        paymentStatus: 'completed',
        mpesaReceipt: randomCode,
        mpesaPhone: phoneNumber,
        locationId: selectedLocation.id,
        locationName: selectedLocation.name,
        status: 'cooking',
        createdAt: Date.now(),
        readyEtaMinutes: 5,
        isOfflineQueued: isOffline,
        pointsEarned: points,
        notes: trimmedNotes || undefined,
        allergyNotes: trimmedNotes || undefined,
        deliveryNotes: trimmedNotes || undefined,
      };

      setCompletedOrder(order);
    }, 1800);
  };

  // Cash checkout
  const handleConfirmCashOrder = () => {
    sounds.playSuccess();
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {}

    const tokenNumber = isOffline ? 'KB-OFF-' + Math.floor(100 + Math.random() * 900) : 'KB-' + Math.floor(100 + Math.random() * 900);
    const points = Math.floor(totalAmount / 10);
    const trimmedNotes = notes.trim();

    const order: Order = {
      id: 'ord-' + Date.now(),
      tokenNumber,
      items,
      totalAmount,
      discountAmount,
      paymentMethod: 'cash',
      paymentStatus: 'cash_on_pickup',
      locationId: selectedLocation.id,
      locationName: selectedLocation.name,
      status: 'cooking',
      createdAt: Date.now(),
      readyEtaMinutes: 6,
      isOfflineQueued: isOffline,
      pointsEarned: points,
      notes: trimmedNotes || undefined,
      allergyNotes: trimmedNotes || undefined,
      deliveryNotes: trimmedNotes || undefined,
    };

    setCompletedOrder(order);
  };

  const handleFinishAndTrack = () => {
    if (completedOrder) {
      onOrderCompleted(completedOrder);
      setCompletedOrder(null);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Render Order Success View when completedOrder is present */}
        {completedOrder ? (
          <div>
            {/* Success Header */}
            <div className="p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white text-center relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
              <div className="w-14 h-14 rounded-full bg-white/20 border-2 border-white/60 flex items-center justify-center mx-auto mb-3 shadow-lg">
                <CheckCircle2 className="w-8 h-8 text-white stroke-[2.5]" />
              </div>
              <h3 className="font-black text-2xl font-display text-white tracking-tight">
                Order Placed Successfully!
              </h3>
              <p className="text-xs text-emerald-100 mt-1 max-w-xs mx-auto">
                {completedOrder.paymentMethod === 'mpesa'
                  ? 'M-Pesa payment verified. The jiko is sizzling!'
                  : 'Order sent straight to the chef. Pay cash on counter pickup.'}
              </p>
            </div>

            {/* Token & Pickup Location Card */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="bg-stone-950 text-white p-5 rounded-2xl border border-stone-800 text-center space-y-2 shadow-md">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
                  Your Pickup Token Number
                </span>
                <div className="text-4xl font-black font-display tracking-tight text-white">
                  {completedOrder.tokenNumber}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-orange-200/90 pt-1 border-t border-stone-800/80">
                  <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span className="font-semibold">{completedOrder.locationName}</span>
                </div>
              </div>

              {/* Items & Price Summary */}
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-stone-900 border-b border-stone-200 pb-2">
                  <span>Order Summary</span>
                  <span>KES {completedOrder.totalAmount}</span>
                </div>
                <div className="space-y-1 text-stone-600">
                  {completedOrder.items.map((it) => (
                    <div key={it.id} className="flex justify-between items-center">
                      <span>{it.quantity}x {it.menuItem.name}</span>
                      <span className="font-semibold text-stone-800">KES {it.unitPrice * it.quantity}</span>
                    </div>
                  ))}
                </div>
                {completedOrder.pointsEarned > 0 && (
                  <div className="pt-2 border-t border-stone-200 text-amber-800 font-bold flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                      Chapo Loyalty Earned
                    </span>
                    <span>+{completedOrder.pointsEarned} Pts</span>
                  </div>
                )}
              </div>

              {/* Send the order to the kitchen on WhatsApp */}
              <div className="bg-stone-950 border border-emerald-500/50 p-4 rounded-2xl space-y-2.5">
                <div>
                  <h4 className="font-extrabold text-xs sm:text-sm text-white">
                    Send your order to the kitchen
                  </h4>
                  <p className="text-[11px] text-stone-300">
                    Tap below to open WhatsApp with your order ready to send. The kitchen starts once they receive it.
                  </p>
                </div>
                <SendToKitchenButton order={completedOrder} className="w-full py-3" />
              </div>

              {/* Share to WhatsApp Feature Spotlight */}
              <div className="bg-emerald-50/80 border-2 border-emerald-500/50 p-4 rounded-2xl space-y-2.5 shadow-2xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#25D366] text-stone-950 flex items-center justify-center font-bold">
                    💬
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm text-emerald-950">
                      Share to WhatsApp
                    </h4>
                    <p className="text-[11px] text-emerald-800/90">
                      Send your order token &amp; pickup location to friends, roommates, or study group!
                    </p>
                  </div>
                </div>

                <WhatsAppShareButton
                  order={completedOrder}
                  variant="primary"
                  className="w-full py-3"
                  label="Share Order to WhatsApp"
                />
              </div>

              {/* Desktop background notification helper banner */}
              {notifications.isSupported() && notifications.getPermission() === 'default' && (
                <div className="bg-orange-50 border border-orange-200 p-3 rounded-xl flex items-center justify-between gap-2.5 text-xs">
                  <div className="flex items-center gap-2 text-stone-800">
                    <BellRing className="w-4 h-4 text-orange-600 shrink-0" />
                    <span>Get alerted when cooking finishes even if tab is in the background?</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      notifications.requestPermission();
                    }}
                    className="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer"
                  >
                    Allow
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-1">
                <button
                  type="button"
                  data-testid="track-live-order-btn"
                  onClick={handleFinishAndTrack}
                  className="w-full bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white font-extrabold py-3.5 rounded-xl text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>Track Live Order Status ➔</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-lg font-display">Fast Checkout</h3>
                  <p className="text-xs text-stone-500">Pickup Counter: {selectedLocation.name}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-stone-400 hover:text-stone-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

        {/* Offline Warning banner if offline */}
        {isOffline && (
          <div className="bg-amber-500/10 border-b border-amber-500/30 px-5 py-2.5 flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Offline Mode Active: </span>
              <span>Your order will be safely queued in the local outbox and synced as soon as network returns.</span>
            </div>
          </div>
        )}

        {/* Content area */}
        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Order Summary Strip */}
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-stone-500 block">Total Due</span>
              <span className="text-xl font-extrabold text-stone-900 font-display">
                KES {totalAmount}
              </span>
            </div>
            <div className="text-right">
              <span className="text-stone-500 block">Items Count</span>
              <span className="font-bold text-stone-800">{items.reduce((a, b) => a + b.quantity, 0)} meals</span>
            </div>
          </div>

          {/* Optional Allergy Information & Custom Delivery/Kitchen Notes */}
          <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/50 to-stone-50 p-4 rounded-xl border border-orange-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="order-allergy-notes"
                className="text-xs font-bold text-stone-900 flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-orange-600" />
                <span>Allergy Information & Custom Delivery Notes</span>
              </label>
              <span className="text-[10px] font-bold text-orange-950 uppercase tracking-wider bg-orange-100/90 px-2 py-0.5 rounded-md border border-orange-200">
                Optional
              </span>
            </div>

            <div className="relative">
              <textarea
                id="order-allergy-notes"
                data-testid="allergy-notes-input"
                aria-label="Allergy information or custom delivery notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={300}
                placeholder="e.g., Peanut or dairy allergy, no onions, extra soup, leave at Chiromo gate security, room 204..."
                className="w-full p-3 bg-white border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 resize-none transition-all shadow-2xs"
              />
              <div className="flex items-center justify-between mt-1 text-[10px] text-stone-500 px-1">
                <span>Passed directly to kitchen jiko & pickup counter</span>
                <span className={notes.length > 250 ? 'text-orange-600 font-bold' : ''}>
                  {notes.length}/300
                </span>
              </div>
            </div>

            {/* Quick Helper Chips for common campus dining requests */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] text-stone-500 font-medium">Quick tap:</span>
              {[
                'Nut Allergy',
                'Dairy Free',
                'No Onions',
                'Mild Spice',
                'Extra Kachumbari',
                'Deliver to Gate',
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAddNoteChip(chip)}
                  className="text-[10px] font-semibold bg-white hover:bg-orange-100/80 hover:text-orange-950 text-stone-700 px-2.5 py-1 rounded-lg border border-orange-200/70 transition-colors cursor-pointer active:scale-95 shadow-2xs"
                >
                  +{chip}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
              Select Payment Method
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* M-Pesa Option */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('mpesa');
                  setIsStkTriggered(false);
                  sounds.playTap();
                }}
                className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer text-center ${
                  paymentMethod === 'mpesa'
                    ? 'bg-emerald-50/80 border-emerald-500 text-emerald-950 shadow-2xs ring-1 ring-emerald-500'
                    : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  M-PESA
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm text-stone-900">Lipa na M-Pesa</div>
                  <div className="text-[11px] text-stone-500">Instant STK Push Prompt</div>
                </div>
              </button>

              {/* Cash at Pickup Option */}
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('cash');
                  setIsStkTriggered(false);
                  sounds.playTap();
                }}
                className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer text-center ${
                  paymentMethod === 'cash'
                    ? 'bg-amber-50/80 border-amber-500 text-amber-950 shadow-2xs ring-1 ring-amber-500'
                    : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold text-xs shadow-xs">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm text-stone-900">Cash on Pickup</div>
                  <div className="text-[11px] text-stone-500">Pay Mama Otis at counter</div>
                </div>
              </button>
            </div>
          </div>

          {/* Form details depending on payment method */}
          {paymentMethod === 'mpesa' ? (
            <div className="space-y-4">
              {!isStkTriggered ? (
                <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-stone-700 block mb-1">
                      Safaricom Mobile Number (M-Pesa)
                    </label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="07XX XXX XXX or 01XX XXX XXX"
                        className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm font-semibold tracking-wider text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                      />
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1">
                      A prompt will pop up on your phone to authorize KES {totalAmount} to Kibandaksi Till 589201.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="text-xs text-rose-600 font-medium">{errorMsg}</div>
                  )}

                  <button
                    onClick={handleInitiateMpesa}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Send M-Pesa STK Push (KES {totalAmount})</span>
                  </button>
                </div>
              ) : (
                /* Simulated Safaricom Phone STK Push Screen */
                <div className="bg-stone-950 text-white p-5 rounded-2xl border-2 border-emerald-500/80 shadow-2xl relative animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-800 text-xs">
                    <span className="font-bold text-emerald-400 tracking-wider">SAFARICOM M-PESA SIMULATOR</span>
                    <span className="text-[10px] text-stone-400">Simulated Daraja API</span>
                  </div>

                  <div className="py-4 text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-900/60 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-300">
                      <Smartphone className="w-6 h-6 animate-pulse" />
                    </div>
                    <h4 className="font-bold text-sm text-stone-100">
                      Pay KES {totalAmount} to KIBANDAKSI TILL 589201?
                    </h4>
                    <p className="text-xs text-stone-400">
                      Sent to: <span className="text-emerald-400 font-mono font-bold">{phoneNumber}</span>
                    </p>
                  </div>

                  {isVerifying ? (
                    <div className="py-6 flex flex-col items-center justify-center gap-3">
                      <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                      <span className="text-xs font-medium text-stone-300">
                        Confirming payment with Safaricom network...
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="text-xs text-stone-300 block text-center">
                        Enter M-Pesa PIN (Simulate with any 4 digits):
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={stkPin}
                        onChange={(e) => setStkPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••"
                        className="w-36 mx-auto block text-center tracking-[0.5em] text-xl font-bold py-2 bg-stone-900 border border-emerald-500 rounded-xl text-emerald-300 focus:outline-none"
                        autoFocus
                      />

                      {errorMsg && (
                        <div className="text-xs text-rose-400 text-center font-medium">{errorMsg}</div>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsStkTriggered(false)}
                          className="py-2.5 rounded-xl bg-stone-800 text-stone-300 text-xs font-semibold hover:bg-stone-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmMpesaPin}
                          className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-black cursor-pointer shadow-md"
                        >
                          Authorize Payment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Cash at Pickup Flow */
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                    Pay KES {totalAmount} at Pickup Counter
                  </h4>
                  <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                    Order will be sent straight to the chef. Collect at {selectedLocation.name} and pay cash to Mama Otis.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-white rounded-lg border border-stone-200 text-xs text-stone-600 space-y-1">
                <div className="flex justify-between font-medium">
                  <span>Exact Change Advised:</span>
                  <span className="font-bold text-stone-900">KES {totalAmount}</span>
                </div>
                <div className="text-[11px] text-stone-500">
                  💡 Tip: You still earn {Math.floor(totalAmount / 10)} Chapo points upon pickup!
                </div>
              </div>

              <button
                onClick={handleConfirmCashOrder}
                className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold py-3.5 rounded-xl text-sm transition-all shadow-sm cursor-pointer active:scale-98"
              >
                Place Order for Cash Pickup (KES {totalAmount})
              </button>
            </div>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
};
