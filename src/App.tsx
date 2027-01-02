import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Navbar, ActiveTab } from './components/Navbar';
import { OfflineBanner } from './components/OfflineBanner';
import { MenuSection } from './components/MenuSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LiveOrderTracker } from './components/LiveOrderTracker';
import { PickupMapModal } from './components/PickupMapModal';
import { LoyaltyClub } from './components/LoyaltyClub';
import { ReviewsSection } from './components/ReviewsSection';
import { PrivateChefPage } from './components/PrivateChefPage';
import { PostOrderFeedback } from './components/PostOrderFeedback';
import { AdvertPosterModal } from './components/AdvertPosterModal';
import { WhatsAppShareButton } from './components/WhatsAppShareButton';
import {
  MenuItem,
  CartItem,
  CustomizationOption,
  PickupLocation,
  Order,
  Review,
  ChefBooking,
  LoyaltyReward,
} from './types';
import {
  initializeStorage,
  getCachedMenu,
  updateCachedMenu,
  getLoyaltyPoints,
  setLoyaltyPoints,
  getOrders,
  saveOrder,
  getActiveOrder,
  getOfflineQueue,
  queueOfflineOrder,
  clearOfflineQueue,
  getStoredReviews,
  addReview as persistReview,
  getChefBookings,
  saveChefBooking,
} from './services/storage';
import { PICKUP_LOCATIONS } from './data/mockData';
import { VENDOR_LINES, MPESA_TILL_NUMBER, formatPhoneDisplay } from './data/vendor';
import { sounds } from './services/sound';
import { notifications } from './services/notifications';

export default function App() {
  // Initialize storage once on mount
  useEffect(() => {
    initializeStorage();
  }, []);

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isPosterModalOpen, setIsPosterModalOpen] = useState(false);
  const [dismissedFeedbackOrderId, setDismissedFeedbackOrderId] = useState<string | null>(null);
  const [autoAdvanceKitchen, setAutoAdvanceKitchen] = useState(false);

  // Network & Offline States
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const isOffline = !isOnline || isSimulatedOffline;

  // Domain Data States
  const [menuItems, setMenuItems] = useState<MenuItem[]>(getCachedMenu);
  const [locations] = useState<PickupLocation[]>(PICKUP_LOCATIONS);
  const [selectedLocation, setSelectedLocation] = useState<PickupLocation>(PICKUP_LOCATIONS[0]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loyaltyPointsState, setLoyaltyPointsState] = useState<number>(getLoyaltyPoints);
  const [usePointsDiscount, setUsePointsDiscount] = useState(false);
  const [orders, setOrders] = useState<Order[]>(getOrders);
  const [activeOrder, setActiveOrder] = useState<Order | null>(getActiveOrder);
  const [offlineQueue, setOfflineQueue] = useState<Order[]>(getOfflineQueue);
  const [reviews, setReviews] = useState<Review[]>(getStoredReviews);
  const [chefBookings, setChefBookings] = useState<ChefBooking[]>(getChefBookings);

  // Browser Network Listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Real-time stock & simmering updates ticker simulation (Every 25s)
  useEffect(() => {
    if (isOffline) return;

    const interval = setInterval(() => {
      setMenuItems((prev) => {
        const updated = prev.map((item) => {
          // Occasionally decrement stock or finish simmering
          if (item.stockLeft > 3 && Math.random() > 0.6) {
            return { ...item, stockLeft: item.stockLeft - 1 };
          }
          if (item.simmeringMinutes && item.simmeringMinutes > 0 && Math.random() > 0.5) {
            return { ...item, simmeringMinutes: Math.max(0, item.simmeringMinutes - 1) };
          }
          return item;
        });
        updateCachedMenu(updated);
        return updated;
      });
    }, 25000);

    return () => clearInterval(interval);
  }, [isOffline]);

  // Handle Cart Operations
  const handleAddToCart = (
    item: MenuItem,
    customizations: CustomizationOption[] = [],
    specialInstructions?: string
  ) => {
    const customPriceTotal = customizations.reduce((acc, c) => acc + c.price, 0);
    const unitPrice = item.price + customPriceTotal;
    const cartItemId = `${item.id}-${customizations.map((c) => c.id).sort().join('-')}-${specialInstructions || ''}`;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === cartItemId);
      if (existing) {
        return prev.map((i) => (i.id === cartItemId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: cartItemId,
          menuItem: item,
          quantity: 1,
          customizations,
          specialInstructions,
          unitPrice,
        },
      ];
    });

    sounds.playTap();
  };

  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    // Reward items were paid for with points, so they can't be increased for free
    const existing = cartItems.find((i) => i.id === cartItemId);
    if (existing && existing.menuItem.id.startsWith('reward-') && newQty > existing.quantity) return;
    if (newQty <= 0) {
      handleRemoveFromCart(cartItemId);
    } else {
      setCartItems((prev) => prev.map((i) => (i.id === cartItemId ? { ...i, quantity: newQty } : i)));
    }
  };

  const handleRemoveFromCart = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  // Checkout Triggers
  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
    sounds.playTap();
  };

  const handleOrderCompleted = (newOrder: Order) => {
    setIsCheckoutOpen(false);
    setCartItems([]);

    if (newOrder.isOfflineQueued) {
      queueOfflineOrder(newOrder);
      setOfflineQueue(getOfflineQueue());
    } else {
      saveOrder(newOrder);
    }

    setOrders(getOrders());
    setActiveOrder(newOrder);

    // Update loyalty points
    const earned = newOrder.pointsEarned;
    const currentPts = getLoyaltyPoints();
    const discountSpent = newOrder.discountAmount > 0 ? 100 : 0;
    const newPts = Math.max(0, currentPts - discountSpent + earned);
    setLoyaltyPoints(newPts);
    setLoyaltyPointsState(newPts);
    setUsePointsDiscount(false);

    // Switch to active order tracking view
    setActiveTab('orders');
  };

  // Auto-advance cooking simulation timer
  useEffect(() => {
    if (!autoAdvanceKitchen || !activeOrder || activeOrder.status === 'ready') return;

    const timer = setTimeout(() => {
      handleAdvanceOrderStatus(activeOrder.id);
    }, 15000);

    return () => clearTimeout(timer);
  }, [autoAdvanceKitchen, activeOrder?.id, activeOrder?.status]);

  // Advance kitchen order status simulation
  const handleAdvanceOrderStatus = (orderId: string) => {
    const nextStates: Record<string, 'cooking' | 'packing' | 'ready'> = {
      received: 'cooking',
      cooking: 'packing',
      packing: 'ready',
    };

    // Work out the update from current state (not inside a state updater),
    // so the notification below always receives the updated order.
    const current =
      orders.find((o) => o.id === orderId) ||
      (activeOrder && activeOrder.id === orderId ? activeOrder : null);
    if (!current) return;

    const nextStatus = nextStates[current.status];
    if (!nextStatus) return; // already ready or picked up

    const updated: Order = { ...current, status: nextStatus };
    saveOrder(updated);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    setActiveOrder((prev) => (prev && prev.id === orderId ? updated : prev));

    notifications.notifyOrderStatusChange(updated, nextStatus, {
      previousStatus: current.status as any,
    });
  };

  // Post-order feedback handler
  const handleOrderFeedback = (
    orderId: string,
    rating: number,
    comment: string,
    tags: string[],
    dishName: string
  ) => {
    // 1. Update the order with feedback
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = {
            ...o,
            hasFeedback: true,
            feedbackRating: rating,
            feedbackText: comment,
          };
          saveOrder(updated);
          return updated;
        }
        return o;
      })
    );

    setActiveOrder((prev) => {
      if (prev && prev.id === orderId) {
        const updated = {
          ...prev,
          hasFeedback: true,
          feedbackRating: rating,
          feedbackText: comment,
        };
        saveOrder(updated);
        return updated;
      }
      return prev;
    });

    // 2. Award +20 bonus Chapo Points
    const currentPts = getLoyaltyPoints();
    const newPts = currentPts + 20;
    setLoyaltyPoints(newPts);
    setLoyaltyPointsState(newPts);

    // 3. Add to diner community reviews
    const newRev: Review = {
      id: 'rev-verified-' + Date.now(),
      userName: `Verified Diner (${activeOrder?.tokenNumber || 'Order'})`,
      userType: 'Uni Student',
      affiliation: selectedLocation.nickname,
      avatar: '',
      rating,
      dishName: dishName || 'Kibandaski Campus Meal',
      date: 'Just now',
      comment: comment || `Rated ${rating}/5 stars. ${tags.join(', ')}`,
      metrics: { taste: rating, portion: rating, value: rating, hygiene: rating },
      likes: 1,
      isVerifiedDiner: true,
      tags: tags.length > 0 ? tags : ['Fresh from Jiko', 'Verified Order'],
    };
    persistReview(newRev);
    setReviews(getStoredReviews());
  };

  // Quick Reorder: automatically populates the user's cart with items from previous order
  const handleReorderOrder = (orderToReorder: Order) => {
    setCartItems((prev) => {
      const updated = [...prev];
      orderToReorder.items.forEach((item) => {
        // Reward items were free one-time claims, so don't re-add them
        if (item.menuItem.id.startsWith('reward-')) return;
        const customPriceTotal = (item.customizations || []).reduce((acc, c) => acc + c.price, 0);
        const unitPrice = item.unitPrice || item.menuItem.price + customPriceTotal;
        const cartItemId = `${item.menuItem.id}-${(item.customizations || [])
          .map((c) => c.id)
          .sort()
          .join('-')}-${item.specialInstructions || ''}`;

        const existingIdx = updated.findIndex((i) => i.id === cartItemId);
        if (existingIdx >= 0) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + item.quantity,
          };
        } else {
          updated.push({
            id: cartItemId,
            menuItem: item.menuItem,
            quantity: item.quantity,
            customizations: item.customizations || [],
            specialInstructions: item.specialInstructions,
            unitPrice,
          });
        }
      });
      return updated;
    });

    setIsCartOpen(true);
    sounds.playSuccess();
  };

  // Sync Outbox
  const handleSyncOfflineQueue = () => {
    sounds.playSuccess();
    try {
      confetti({ particleCount: 50, spread: 60 });
    } catch {}

    const queued = getOfflineQueue();
    queued.forEach((o) => {
      o.isOfflineQueued = false;
      o.synced = true;
      saveOrder(o);
    });

    clearOfflineQueue();
    setOfflineQueue([]);
    setOrders(getOrders());
  };

  // Loyalty Reward Redemption
  const handleRedeemReward = (reward: LoyaltyReward) => {
    const currentPts = getLoyaltyPoints();
    if (currentPts < reward.pointsCost) return;

    // Voucher: points are deducted once, at checkout, when the discount is applied
    if (reward.id === 'rew-voucher-100') {
      setUsePointsDiscount(true);
      return;
    }

    // Food rewards: add a genuinely free (KES 0) line item to the bag
    const rewardDefs: Record<string, { baseId: string; name: string }> = {
      'rew-avo': { baseId: 'kb-01', name: 'Free Avocado Slice (Chapo Club reward)' },
      'rew-chapo': { baseId: 'kb-06', name: 'Free Flaky Chapo (Chapo Club reward)' },
      'rew-juice': { baseId: 'kb-09', name: 'Free Sugarcane Juice (Chapo Club reward)' },
    };
    const def = rewardDefs[reward.id];
    if (!def) return; // unknown reward: never take points for nothing

    const base = menuItems.find((m) => m.id === def.baseId) || menuItems[0];
    if (!base) return;
    handleAddToCart({
      ...base,
      id: `reward-${reward.id}`,
      name: def.name,
      price: 0,
      customizations: [],
    });

    const nextPts = currentPts - reward.pointsCost;
    setLoyaltyPoints(nextPts);
    setLoyaltyPointsState(nextPts);
  };

  // New review submitted
  const handleAddReview = (newRev: Review) => {
    persistReview(newRev);
    setReviews(getStoredReviews());
  };

  // Chef Booking confirmed
  const handleBookingConfirmed = (newBooking: ChefBooking) => {
    saveChefBooking(newBooking);
    setChefBookings(getChefBookings());
  };

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const discountAmount = usePointsDiscount && loyaltyPointsState >= 100 ? 50 : 0;
  const checkoutTotal = Math.max(0, cartSubtotal - discountAmount);

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-between overflow-x-clip selection:bg-amber-200 selection:text-stone-900 font-sans">
      <div>
        {/* Offline & Connectivity Header Bar */}
        <OfflineBanner
          isOffline={isOffline}
          toggleSimulatedOffline={() => setIsSimulatedOffline(!isSimulatedOffline)}
          cachedCount={menuItems.length}
          offlineQueue={offlineQueue}
          onSyncOfflineQueue={handleSyncOfflineQueue}
        />

        {/* Global Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            sounds.playTap();
          }}
          selectedLocation={selectedLocation}
          onOpenLocationPicker={() => setIsLocationModalOpen(true)}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
          loyaltyPoints={loyaltyPointsState}
          activeOrderCount={activeOrder ? 1 : 0}
        />

        {/* Campus Promo Banner Strip */}
        <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/15 to-rose-500/10 border-b border-orange-500/20 py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-stone-800">
              <span className="w-2 h-2 rounded-full bg-orange-600 animate-ping" />
              <span className="font-bold text-stone-800">
                📢 Advertising Kibandaski on campus?
              </span>
              <span className="text-stone-500 hidden sm:inline">
                Grab our high-res printable advert poster &amp; WhatsApp blasts kit.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setIsPosterModalOpen(true);
              }}
              className="px-3 py-1 bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              <span>View Advert Poster</span>
              <span>➔</span>
            </button>
          </div>
        </div>

        {/* Main Content Area by Tab */}
        <main>
          {activeTab === 'menu' && (
            <MenuSection
              menuItems={menuItems}
              onAddToCart={handleAddToCart}
              isOffline={isOffline}
              selectedLocationName={selectedLocation.name}
            />
          )}

          {activeTab === 'map' && (
            <PickupMapModal
              locations={locations}
              selectedLocation={selectedLocation}
              onSelectLocation={(loc) => setSelectedLocation(loc)}
            />
          )}

          {activeTab === 'loyalty' && (
            <LoyaltyClub
              loyaltyPoints={loyaltyPointsState}
              onRedeemReward={handleRedeemReward}
              onGoToMenu={() => setActiveTab('menu')}
            />
          )}

          {activeTab === 'reviews' && (
            <ReviewsSection
              reviews={reviews}
              onAddReview={handleAddReview}
            />
          )}

          {activeTab === 'chef' && (
            <PrivateChefPage
              chefBookings={chefBookings}
              onBookingConfirmed={handleBookingConfirmed}
            />
          )}

          {activeTab === 'orders' && (
            <LiveOrderTracker
              orders={orders}
              activeOrder={activeOrder}
              onAdvanceOrderStatus={handleAdvanceOrderStatus}
              onSyncOrder={handleSyncOfflineQueue}
              onGoToMenu={() => setActiveTab('menu')}
              onSubmitFeedback={handleOrderFeedback}
              onReorder={handleReorderOrder}
              autoAdvance={autoAdvanceKitchen}
              onToggleAutoAdvance={() => setAutoAdvanceKitchen((prev) => !prev)}
            />
          )}
        </main>
      </div>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={handleProceedToCheckout}
        selectedLocation={selectedLocation}
        loyaltyPoints={loyaltyPointsState}
        usePointsDiscount={usePointsDiscount}
        onTogglePointsDiscount={() => setUsePointsDiscount(!usePointsDiscount)}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        selectedLocation={selectedLocation}
        totalAmount={checkoutTotal}
        discountAmount={discountAmount}
        isOffline={isOffline}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* Pickup Location Modal Selector */}
      {isLocationModalOpen && (
        <PickupMapModal
          locations={locations}
          selectedLocation={selectedLocation}
          onSelectLocation={(loc) => {
            setSelectedLocation(loc);
            setIsLocationModalOpen(false);
          }}
          onClose={() => setIsLocationModalOpen(false)}
          isModal={true}
        />
      )}

      {/* Floating Prompt when active order reaches 'ready' and user is browsing other tabs */}
      {activeOrder &&
        activeOrder.status === 'ready' &&
        !activeOrder.hasFeedback &&
        dismissedFeedbackOrderId !== activeOrder.id &&
        activeTab !== 'orders' && (
          <aside
            aria-label="Order ready notification"
            className="fixed bottom-5 right-4 sm:right-6 z-40 max-w-sm w-full bg-gradient-to-r from-[#1f1025] via-[#431427] to-[#7c2612] border border-orange-500/50 p-4 rounded-2xl shadow-2xl text-white animate-in slide-in-from-bottom-5 duration-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Order #{activeOrder.tokenNumber} Ready!
                  </span>
                </div>
                <h4 className="font-extrabold text-sm text-white font-display">
                  Your food is hot at {activeOrder.locationName}
                </h4>
                <p className="text-[11px] text-orange-200/80">
                  Rate your meal with quick stars & words for +20 bonus Chapo Points!
                </p>
              </div>

              <button
                onClick={() => setDismissedFeedbackOrderId(activeOrder.id)}
                className="text-orange-300/60 hover:text-white text-xs font-bold p-1 cursor-pointer"
                title="Dismiss banner"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-orange-900/60 flex-wrap">
              <button
                onClick={() => setIsFeedbackModalOpen(true)}
                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-stone-950 font-bold text-xs text-center cursor-pointer shadow-sm transition-all"
              >
                Rate Meal Now (+20 Pts)
              </button>
              <WhatsAppShareButton
                order={activeOrder}
                variant="compact"
                label="WhatsApp"
              />
              <button
                onClick={() => setActiveTab('orders')}
                className="py-2 px-3 rounded-xl bg-black/40 hover:bg-black/60 text-orange-200 font-semibold text-xs text-center cursor-pointer border border-orange-900/60 transition-colors"
              >
                Tracker
              </button>
            </div>
          </aside>
        )}

      {/* Standalone Post-Order Feedback Modal Triggered from Floating Alert */}
      {isFeedbackModalOpen && activeOrder && (
        <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full relative">
            <PostOrderFeedback
              order={activeOrder}
              onSubmitFeedback={(orderId, rating, comment, tags, dishName) => {
                handleOrderFeedback(orderId, rating, comment, tags, dishName);
                setTimeout(() => {
                  setIsFeedbackModalOpen(false);
                }, 1800);
              }}
              onDismiss={() => setIsFeedbackModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Authentic Nairobi Sunset Kibandaski Footer */}
      <footer className="mt-16 bg-gradient-to-br from-[#1a0c1e] via-[#2a0e20] to-[#120815] border-t border-orange-950/80 text-orange-200/80 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-orange-500/20">
                K
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white font-display">
                KIBANDASKI
              </span>
            </div>
            <p className="text-xs text-orange-200/70 leading-relaxed">
              Sunset street-gourmet dining redefined for Nairobi university students and young professionals. Low budget, high hygiene, golden-hour flavors.
            </p>
            <div className="text-[11px] text-amber-300 font-mono font-semibold">
              Lipa na M-Pesa Till: {MPESA_TILL_NUMBER} · Cash on Pickup
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Campus & Tech Hubs</h4>
            <ul className="text-xs space-y-1.5 text-orange-200/70">
              <li>• UoN Main Campus / University Way</li>
              <li>• Westlands Tech Node (Behind Sarit)</li>
              <li>• Kilimani Young Pros (Argwings Kodhek)</li>
              <li>• JKUAT Gate A Student Walkway</li>
              <li>• Ngong Road / iHub Innovation Hub</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Culinary Services</h4>
            <ul className="text-xs space-y-1.5 text-orange-200/70">
              <li>• Real-Time Fast Takeaway Ordering</li>
              <li>• Sunset Chapo Club Points & Streaks</li>
              <li>• Private Chef Catering & Braai</li>
              <li>• Anti-Double-Booking Calendar Guard</li>
              <li>• Offline Outbox for Low-Data Areas</li>
              <li className="pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setIsPosterModalOpen(true);
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold underline flex items-center gap-1 cursor-pointer transition-colors"
                >
                  📢 Campus Advert Poster (Print &amp; Share)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Mama Otis Hotline</h4>
            <p className="text-xs text-orange-200/70 mb-2">
              For campus bulk hostel orders, student event sponsorships, or private chef consultations:
            </p>
            <div className="text-xs font-mono font-bold text-amber-300 space-y-1">
              {VENDOR_LINES.map((line) => (
                <a key={line.number} href={`tel:+${line.number}`} className="block hover:text-amber-200">
                  {line.label}: {formatPhoneDisplay(line.number)}
                </a>
              ))}
            </div>
            <div className="text-[11px] text-orange-400/60 mt-2">
              © {new Date().getFullYear()} Kibandaski Kenya. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* Advert Poster Modal */}
      <AdvertPosterModal
        isOpen={isPosterModalOpen}
        onClose={() => setIsPosterModalOpen(false)}
      />
    </div>
  );
}
