import React, { useState, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  Flame,
  PackageCheck,
  MapPin,
  RefreshCw,
  AlertCircle,
  ShoppingBag,
  RotateCcw,
  Sparkles,
  Check,
  Calendar,
  Receipt,
  Star,
  ChevronDown,
  ChevronUp,
  Bell,
  BellRing,
  BellOff,
  Timer,
  TrendingUp,
  BarChart3,
  CalendarDays,
  Wallet,
  Utensils,
  Filter,
  Search,
  X,
  SlidersHorizontal,
  CalendarRange,
  Coins,
  Tag,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { sounds } from '../services/sound';
import { notifications } from '../services/notifications';
import { PostOrderFeedback } from './PostOrderFeedback';
import { WhatsAppShareButton } from './WhatsAppShareButton';
import { SendToKitchenButton } from './SendToKitchenButton';

export interface MonthlyOrderGroup {
  monthKey: string;
  monthName: string;
  orders: Order[];
  totalSpent: number;
  totalOrders: number;
  totalMeals: number;
  averageSpent: number;
  totalPoints: number;
}

export interface ProgressStatusInfo {
  percentage: number;
  remainingMinutes: number;
  remainingText: string;
  stageName: string;
  stageDescription: string;
  gradientClass: string;
  accentBg: string;
  accentText: string;
  isReady: boolean;
}

export const getOrderStatusProgress = (
  status: OrderStatus,
  baseEtaMinutes: number = 8
): ProgressStatusInfo => {
  const eta = Math.max(baseEtaMinutes || 8, 6);

  switch (status) {
    case 'received':
      return {
        percentage: 20,
        remainingMinutes: eta,
        remainingText: `~${eta} mins remaining`,
        stageName: 'Order Received & Queued',
        stageDescription: 'Ticket printed at counter. Heading to charcoal jiko station.',
        gradientClass: 'from-amber-400 via-orange-500 to-rose-500',
        accentBg: 'bg-amber-100/90 border-amber-300 text-amber-950',
        accentText: 'text-amber-800',
        isReady: false,
      };
    case 'cooking': {
      const cookingMins = Math.max(3, Math.round(eta * 0.5));
      return {
        percentage: 55,
        remainingMinutes: cookingMins,
        remainingText: `~${cookingMins} mins remaining`,
        stageName: 'Jiko Sizzling on Fire',
        stageDescription: 'Flaky chapos on hot skillet & rich stew simmering.',
        gradientClass: 'from-amber-500 via-orange-500 to-rose-600',
        accentBg: 'bg-orange-100/90 border-orange-300 text-orange-950',
        accentText: 'text-orange-800',
        isReady: false,
      };
    }
    case 'packing': {
      const packingMins = Math.max(1, Math.round(eta * 0.15));
      return {
        percentage: 85,
        remainingMinutes: packingMins,
        remainingText: `~${packingMins} min remaining`,
        stageName: 'Packaging & Garnishing',
        stageDescription: 'Sealed hot in eco-boxes with fresh kachumbari.',
        gradientClass: 'from-orange-500 via-rose-500 to-amber-500',
        accentBg: 'bg-rose-100/90 border-rose-300 text-rose-950',
        accentText: 'text-rose-800',
        isReady: false,
      };
    }
    case 'ready':
      return {
        percentage: 100,
        remainingMinutes: 0,
        remainingText: 'Ready for Pickup (0 mins)',
        stageName: 'Ready at Pickup Counter!',
        stageDescription: 'Show your token to the counter host to collect.',
        gradientClass: 'from-emerald-500 via-teal-500 to-emerald-600',
        accentBg: 'bg-emerald-100 border-emerald-300 text-emerald-950',
        accentText: 'text-emerald-800',
        isReady: true,
      };
    case 'picked_up':
      return {
        percentage: 100,
        remainingMinutes: 0,
        remainingText: 'Order Picked Up (0 mins)',
        stageName: 'Order Completed',
        stageDescription: 'Meal collected. Enjoy your Kibandaski feast!',
        gradientClass: 'from-emerald-600 to-teal-700',
        accentBg: 'bg-emerald-100 border-emerald-300 text-emerald-950',
        accentText: 'text-emerald-800',
        isReady: true,
      };
    default:
      return {
        percentage: 20,
        remainingMinutes: eta,
        remainingText: `~${eta} mins remaining`,
        stageName: 'Processing Order',
        stageDescription: 'In line for kitchen prep.',
        gradientClass: 'from-amber-400 to-orange-500',
        accentBg: 'bg-amber-100 text-amber-900 border-amber-300',
        accentText: 'text-amber-800',
        isReady: false,
      };
  }
};

interface LiveOrderTrackerProps {
  orders: Order[];
  activeOrder: Order | null;
  onAdvanceOrderStatus: (orderId: string) => void;
  onSyncOrder?: (orderId: string) => void;
  onGoToMenu: () => void;
  onSubmitFeedback?: (
    orderId: string,
    rating: number,
    comment: string,
    tags: string[],
    dishName: string
  ) => void;
  onReorder: (order: Order) => void;
  autoAdvance?: boolean;
  onToggleAutoAdvance?: () => void;
}

export const LiveOrderTracker: React.FC<LiveOrderTrackerProps> = ({
  orders,
  activeOrder,
  onAdvanceOrderStatus,
  onSyncOrder,
  onGoToMenu,
  onSubmitFeedback,
  onReorder,
  autoAdvance = false,
  onToggleAutoAdvance,
}) => {
  const [reorderedOrderId, setReorderedOrderId] = useState<string | null>(null);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => notifications.getPermission()
  );
  const [testNotificationSent, setTestNotificationSent] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [collapsedMonths, setCollapsedMonths] = useState<Record<string, boolean>>({});

  // Search and Filter states for Past Orders view (dish name, date range, price)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [datePreset, setDatePreset] = useState<'all' | '7days' | '30days' | 'this-month' | 'last-month' | 'custom'>('all');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [pricePreset, setPricePreset] = useState<'all' | 'under-300' | '300-600' | 'over-600' | 'custom'>('all');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState<boolean>(false);

  // Helper date boundary parsers
  const getStartOfDayTimestamp = (dateStr: string) => {
    if (!dateStr) return 0;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return 0;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day, 0, 0, 0, 0).getTime();
  };

  const getEndOfDayTimestamp = (dateStr: string) => {
    if (!dateStr) return Infinity;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return Infinity;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day, 23, 59, 59, 999).getTime();
  };

  // Filter historical orders dynamically by dish name, date range, or price
  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      // 1. Dish name filter (checks dish names, descriptions, and customizations)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesDish = ord.items.some(
          (item) =>
            item.menuItem.name.toLowerCase().includes(q) ||
            item.menuItem.description?.toLowerCase().includes(q) ||
            item.customizations?.some((c) => c.name.toLowerCase().includes(q))
        );
        const matchesTokenOrLocation =
          ord.tokenNumber.toLowerCase().includes(q) ||
          ord.locationName.toLowerCase().includes(q);

        if (!matchesDish && !matchesTokenOrLocation) return false;
      }

      // 2. Date range filter
      if (dateStart) {
        const startTs = getStartOfDayTimestamp(dateStart);
        if (ord.createdAt < startTs) return false;
      }
      if (dateEnd) {
        const endTs = getEndOfDayTimestamp(dateEnd);
        if (ord.createdAt > endTs) return false;
      }

      // 3. Price range filter
      if (minPrice !== '' && !isNaN(Number(minPrice))) {
        if (ord.totalAmount < Number(minPrice)) return false;
      }
      if (maxPrice !== '' && !isNaN(Number(maxPrice))) {
        if (ord.totalAmount > Number(maxPrice)) return false;
      }

      return true;
    });
  }, [orders, searchQuery, dateStart, dateEnd, minPrice, maxPrice]);

  // Is any search or filter active?
  const isAnyFilterActive = useMemo(() => {
    return Boolean(
      searchQuery.trim() ||
      dateStart ||
      dateEnd ||
      (minPrice !== '' && !isNaN(Number(minPrice))) ||
      (maxPrice !== '' && !isNaN(Number(maxPrice)))
    );
  }, [searchQuery, dateStart, dateEnd, minPrice, maxPrice]);

  const activeFilterCount = useMemo(() => {
    return [
      Boolean(searchQuery.trim()),
      Boolean(dateStart || dateEnd),
      Boolean((minPrice !== '' && !isNaN(Number(minPrice))) || (maxPrice !== '' && !isNaN(Number(maxPrice)))),
    ].filter(Boolean).length;
  }, [searchQuery, dateStart, dateEnd, minPrice, maxPrice]);

  // Quick preset handlers
  const handleDatePreset = (preset: 'all' | '7days' | '30days' | 'this-month' | 'last-month') => {
    sounds.playTap();
    setDatePreset(preset);
    if (preset === 'all') {
      setDateStart('');
      setDateEnd('');
      return;
    }
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const toYMD = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    if (preset === '7days') {
      const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      setDateStart(toYMD(start));
      setDateEnd(toYMD(now));
    } else if (preset === '30days') {
      const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      setDateStart(toYMD(start));
      setDateEnd(toYMD(now));
    } else if (preset === 'this-month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setDateStart(toYMD(start));
      setDateEnd(toYMD(end));
    } else if (preset === 'last-month') {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      setDateStart(toYMD(start));
      setDateEnd(toYMD(end));
    }
  };

  const handlePricePreset = (preset: 'all' | 'under-300' | '300-600' | 'over-600') => {
    sounds.playTap();
    setPricePreset(preset);
    if (preset === 'all') {
      setMinPrice('');
      setMaxPrice('');
    } else if (preset === 'under-300') {
      setMinPrice('');
      setMaxPrice('300');
    } else if (preset === '300-600') {
      setMinPrice('300');
      setMaxPrice('600');
    } else if (preset === 'over-600') {
      setMinPrice('600');
      setMaxPrice('');
    }
  };

  const handleClearAllFilters = () => {
    sounds.playTap();
    setSearchQuery('');
    setDateStart('');
    setDateEnd('');
    setDatePreset('all');
    setMinPrice('');
    setMaxPrice('');
    setPricePreset('all');
    setSelectedMonth('all');
  };

  const popularDishes = ['Chapo', 'Beef Stew', 'Ndengu', 'Beans', 'Kachumbari', 'Avocado'];

  const handleToggleDishFilter = (dishName: string) => {
    sounds.playTap();
    if (searchQuery.toLowerCase() === dishName.toLowerCase()) {
      setSearchQuery('');
    } else {
      setSearchQuery(dishName);
    }
  };

  // Group historical orders by month (sorted descending by month) based on filtered orders
  const monthlyGroups: MonthlyOrderGroup[] = useMemo(() => {
    const groupsMap: Record<string, MonthlyOrderGroup> = {};

    filteredOrders.forEach((ord) => {
      const d = new Date(ord.createdAt);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const monthKey = `${year}-${month}`;
      const monthName = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      if (!groupsMap[monthKey]) {
        groupsMap[monthKey] = {
          monthKey,
          monthName,
          orders: [],
          totalSpent: 0,
          totalOrders: 0,
          totalMeals: 0,
          averageSpent: 0,
          totalPoints: 0,
        };
      }

      groupsMap[monthKey].orders.push(ord);
      groupsMap[monthKey].totalSpent += ord.totalAmount;
      groupsMap[monthKey].totalOrders += 1;
      groupsMap[monthKey].totalMeals += ord.items.reduce((sum, item) => sum + item.quantity, 0);
      groupsMap[monthKey].totalPoints += ord.pointsEarned || 0;
    });

    const sorted = Object.values(groupsMap).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
    sorted.forEach((grp) => {
      grp.averageSpent = grp.totalOrders > 0 ? Math.round(grp.totalSpent / grp.totalOrders) : 0;
      grp.orders.sort((a, b) => b.createdAt - a.createdAt);
    });

    return sorted;
  }, [filteredOrders]);

  // Overall metrics across filtered past orders
  const overallMetrics = useMemo(() => {
    const totalSpent = filteredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = filteredOrders.length;
    const totalMeals = filteredOrders.reduce(
      (sum, o) => sum + o.items.reduce((iSum, i) => iSum + i.quantity, 0),
      0
    );
    const totalPoints = filteredOrders.reduce((sum, o) => sum + (o.pointsEarned || 0), 0);
    const averageTicket = totalOrders > 0 ? Math.round(totalSpent / totalOrders) : 0;

    return { totalSpent, totalOrders, totalMeals, totalPoints, averageTicket };
  }, [filteredOrders]);

  // Active metrics based on selected month filter
  const activeMetrics = useMemo(() => {
    if (selectedMonth === 'all') {
      return overallMetrics;
    }
    const matched = monthlyGroups.find((g) => g.monthKey === selectedMonth);
    if (!matched) return overallMetrics;
    return {
      totalSpent: matched.totalSpent,
      totalOrders: matched.totalOrders,
      totalMeals: matched.totalMeals,
      totalPoints: matched.totalPoints,
      averageTicket: matched.averageSpent,
    };
  }, [selectedMonth, monthlyGroups, overallMetrics]);

  // Filtered monthly groups to render
  const displayedGroups = useMemo(() => {
    if (selectedMonth === 'all') return monthlyGroups;
    return monthlyGroups.filter((g) => g.monthKey === selectedMonth);
  }, [monthlyGroups, selectedMonth]);

  const currentMonthKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const toggleMonthCollapse = (monthKey: string) => {
    sounds.playTap();
    setCollapsedMonths((prev) => ({
      ...prev,
      [monthKey]: !prev[monthKey],
    }));
  };

  const displayOrder = activeOrder || (orders.length > 0 ? orders[0] : null);

  // The most recent previous order available for Quick Reorder
  const previousOrder =
    (activeOrder ? orders.find((o) => o.id !== activeOrder.id) : null) ||
    orders[0] ||
    null;

  const steps = [
    { key: 'received', label: 'Order Received', desc: 'Ticket printed at counter', icon: Clock },
    { key: 'cooking', label: 'Jiko Sizzling', desc: 'Fresh chapo & stew on fire', icon: Flame },
    { key: 'packing', label: 'Eco-Box Packaging', desc: 'Sealed with kachumbari', icon: PackageCheck },
    { key: 'ready', label: 'Ready at Counter', desc: 'Collect with your token', icon: CheckCircle2 },
  ];

  const currentStepIndex = displayOrder
    ? displayOrder.status === 'picked_up'
      ? 3
      : steps.findIndex((s) => s.key === displayOrder.status)
    : -1;

  const progressInfo = displayOrder
    ? getOrderStatusProgress(displayOrder.status, displayOrder.readyEtaMinutes)
    : getOrderStatusProgress('received', 8);

  const handleReorderClick = (order: Order) => {
    sounds.playTap();
    setReorderedOrderId(order.id);
    onReorder(order);

    setTimeout(() => {
      setReorderedOrderId(null);
    }, 2500);
  };

  const toggleOrderDetails = (orderId: string) => {
    sounds.playTap();
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleEnableNotifications = async () => {
    sounds.playTap();
    const result = await notifications.requestPermission();
    setNotifPermission(result);
    if (result === 'granted' && displayOrder) {
      notifications.notifyOrderStatusChange(displayOrder, displayOrder.status);
    }
  };

  const handleTestNotification = () => {
    sounds.playTap();
    setTestNotificationSent(true);
    setTimeout(() => {
      if (displayOrder) {
        notifications.notifyOrderStatusChange(displayOrder, 'ready', {
          previousStatus: 'cooking',
          forceNotification: true,
        });
      }
      setTestNotificationSent(false);
    }, 3000);
  };

  const formatOrderDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (isToday) {
      return `Today at ${timeStr}`;
    }
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${timeStr}`;
  };

  if (orders.length === 0 && !displayOrder) {
    return (
      <div className="py-12 max-w-4xl mx-auto px-4 text-center">
        <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-12 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-stone-900 mb-2 font-display">No Active Orders Yet</h2>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto mb-6">
            When you order a campus combo or power bowl, you can track the real-time kitchen jiko progress and quickly reorder past favorites here.
          </p>
          <button
            onClick={onGoToMenu}
            className="px-6 py-2.5 bg-gradient-to-r from-stone-900 to-stone-800 hover:from-orange-600 hover:to-rose-600 text-white rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            Explore Hot Dishes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8 max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
      {/* Active Order Card */}
      {displayOrder && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          {/* Header bar with Token number */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-[#1c0e20] via-[#3a1324] to-[#7c2612] text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs uppercase font-bold text-amber-300 tracking-wider">
                  Live Pickup Token
                </span>
                {displayOrder.isOfflineQueued && (
                  <span className="bg-orange-500/20 text-orange-200 border border-orange-500/40 text-[10px] font-bold px-2 py-0.5 rounded">
                    Offline Queued
                  </span>
                )}
              </div>
              <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white flex items-center gap-3">
                <span>{displayOrder.tokenNumber}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-black/40 text-orange-200 border border-orange-900/60">
                  {displayOrder.paymentMethod === 'mpesa' ? `M-PESA · ${displayOrder.mpesaReceipt || 'CODE PENDING'}` : 'CASH AT COUNTER'}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-2 text-right sm:text-left">
              <div>
                <span className="text-xs text-orange-200/80 block">Pickup Location</span>
                <span className="text-sm font-bold text-white flex items-center gap-1 sm:justify-end justify-start">
                  <MapPin className="w-3.5 h-3.5 text-orange-400" />
                  {displayOrder.locationName}
                </span>
              </div>
              <SendToKitchenButton order={displayOrder} className="mt-1" />
              <WhatsAppShareButton
                order={displayOrder}
                variant="primary"
                className="mt-1 shadow-sm"
                label="Share to WhatsApp"
              />
            </div>
          </div>

          {/* Browser-Based Notification System Banner (Alerts even when minimized) */}
          <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-rose-50 border-b border-orange-200/80 p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 transition-colors ${
                  notifPermission === 'granted'
                    ? 'bg-emerald-100 text-emerald-800'
                    : notifPermission === 'denied'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-orange-100 text-orange-800'
                }`}
              >
                {notifPermission === 'granted' ? (
                  <BellRing className="w-4 h-4 animate-bounce" />
                ) : notifPermission === 'denied' ? (
                  <BellOff className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div>
                <div className="font-bold text-stone-900 flex items-center gap-2 flex-wrap">
                  <span>Browser Background Alerts:</span>
                  {notifPermission === 'granted' ? (
                    <span className="text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px] border border-emerald-200">
                      Active (Notifies When Minimized)
                    </span>
                  ) : notifPermission === 'denied' ? (
                    <span className="text-rose-800 font-bold bg-rose-100 px-2 py-0.5 rounded text-[11px] border border-rose-200">
                      Muted in Browser Settings
                    </span>
                  ) : (
                    <span className="text-orange-900 font-bold bg-orange-100 px-2 py-0.5 rounded text-[11px] border border-orange-200">
                      Enable for Minimized Alerts
                    </span>
                  )}
                </div>
                <p className="text-stone-600 text-[11px] mt-0.5 leading-snug">
                  {notifPermission === 'granted'
                    ? "You'll receive a native browser alert & sound when status reaches 'Ready', even if this tab is hidden or minimized."
                    : notifPermission === 'denied'
                    ? 'Browser notifications are muted. Acoustic sound and flashing tab title will still alert you when minimized.'
                    : "Enable notifications so you are instantly alerted when Order #" +
                      displayOrder.tokenNumber +
                      " is ready, even if you minimize this browser window."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white font-bold text-xs shadow-xs cursor-pointer transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Enable Browser Alerts</span>
                </button>
              )}

              {notifPermission === 'granted' && (
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-xs shadow-2xs cursor-pointer transition-all flex items-center gap-1.5"
                  title="Send a 3-second test alert. Minimize window or switch tabs to test!"
                >
                  <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                  <span>{testNotificationSent ? 'Minimizing... Alert in 3s!' : 'Test Minimized Alert'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Offline Outbox guidance banner if queued */}
          {displayOrder.isOfflineQueued && (
            <div className="bg-orange-50 border-b border-orange-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-orange-950">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-orange-600 shrink-0" />
                <span>
                  Saved offline in device cache. When you reconnect, click sync or present Token <strong>{displayOrder.tokenNumber}</strong> to the counter.
                </span>
              </div>
              {onSyncOrder && (
                <button
                  onClick={() => onSyncOrder(displayOrder.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white font-bold rounded-lg cursor-pointer transition-colors shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync with Server Now</span>
                </button>
              )}
            </div>
          )}

          {/* Live Status Progress Stepper */}
          <div className="p-6 border-b border-stone-100">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
                  Real-Time Kitchen Progress
                </h3>
                {onToggleAutoAdvance && (
                  <button
                    type="button"
                    onClick={onToggleAutoAdvance}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                      autoAdvance
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                    title="Automatically advance kitchen stages every 15s to simulate real-world cooking"
                  >
                    <Clock className="w-3 h-3 text-orange-500" />
                    <span>{autoAdvance ? 'Auto-Advance: ON (15s)' : 'Auto-Advance: OFF'}</span>
                  </button>
                )}
              </div>

              {/* Advance Status simulation control button */}
              <button
                type="button"
                onClick={() => {
                  onAdvanceOrderStatus(displayOrder.id);
                  sounds.playTap();
                }}
                className="text-xs font-semibold text-orange-800 hover:text-orange-900 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg border border-orange-200 transition-colors cursor-pointer"
                title="Fast-forward cooking status to simulate live kitchen and test notifications"
              >
                Simulate Next Stage ➔
              </button>
            </div>

            {/* Dynamic Visual Progress Bar & Estimated Remaining Time Dashboard */}
            <div
              data-testid="order-progress-container"
              className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/80 via-orange-50/70 to-rose-50/60 border border-orange-200/90 shadow-xs space-y-3.5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Remaining Time Highlight */}
                <div className="flex items-start sm:items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs transition-all ${
                      progressInfo.isReady
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20'
                        : 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 text-white shadow-orange-500/20'
                    }`}
                  >
                    <Timer className={`w-5 h-5 ${!progressInfo.isReady ? 'animate-pulse' : ''}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-black uppercase tracking-wider text-orange-950/70">
                        Estimated Remaining Time
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border transition-colors ${progressInfo.accentBg}`}
                      >
                        {progressInfo.stageName}
                      </span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black font-display text-stone-900 tracking-tight flex items-center gap-2 mt-0.5">
                      <span>{progressInfo.remainingText}</span>
                      {progressInfo.isReady && (
                        <span className="text-xs bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full shadow-xs animate-bounce">
                          READY NOW
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      {progressInfo.stageDescription}
                    </p>
                  </div>
                </div>

                {/* Completion percentage and status label */}
                <div className="text-left sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-orange-200/60">
                  <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                    Kitchen Completion
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600">
                    {progressInfo.percentage}%
                  </div>
                </div>
              </div>

              {/* The Visual Dynamic Progress Bar */}
              <div className="space-y-1.5 pt-1">
                <div
                  role="progressbar"
                  data-testid="order-progress-bar"
                  aria-valuenow={progressInfo.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Order progress: ${progressInfo.percentage}% complete. ${progressInfo.remainingText}`}
                  className="relative w-full h-4 sm:h-4.5 bg-stone-200/90 rounded-full p-0.5 border border-stone-300/80 shadow-inner overflow-hidden"
                >
                  {/* Active progress fill with sunset gradient */}
                  <div
                    style={{ width: `${progressInfo.percentage}%` }}
                    className={`h-full rounded-full bg-gradient-to-r ${progressInfo.gradientClass} transition-all duration-700 ease-out relative shadow-sm`}
                  >
                    {/* Shimmer light reflection effect */}
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.45)_50%,transparent_100%)] animate-pulse" />

                    {/* Glowing pulse indicator dot at the leading head */}
                    <div className="absolute right-0.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                  </div>
                </div>

                {/* Milestone tick marks corresponding to the 4 kitchen stages */}
                <div className="grid grid-cols-4 text-[10px] sm:text-[11px] font-semibold text-stone-500 pt-0.5 px-0.5">
                  <div className={`text-left flex items-center gap-1 ${currentStepIndex >= 0 ? 'text-amber-900 font-bold' : ''}`}>
                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${currentStepIndex >= 0 ? 'bg-amber-500' : 'bg-stone-300'}`} />
                    <span>Received (~8m)</span>
                  </div>
                  <div className={`text-center flex items-center justify-center gap-1 ${currentStepIndex >= 1 ? 'text-orange-900 font-bold' : ''}`}>
                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${currentStepIndex >= 1 ? 'bg-orange-500' : 'bg-stone-300'}`} />
                    <span>Sizzling (~4m)</span>
                  </div>
                  <div className={`text-center flex items-center justify-center gap-1 ${currentStepIndex >= 2 ? 'text-rose-900 font-bold' : ''}`}>
                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${currentStepIndex >= 2 ? 'bg-rose-500' : 'bg-stone-300'}`} />
                    <span>Packing (~1m)</span>
                  </div>
                  <div className={`text-right flex items-center justify-end gap-1 ${currentStepIndex >= 3 ? 'text-emerald-700 font-bold' : ''}`}>
                    <span className={`w-1.5 h-1.5 rounded-full inline-block ${currentStepIndex >= 3 ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                    <span>Ready (0m)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {steps.map((step, idx) => {
                const isPast = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const Icon = step.icon;

                return (
                  <div
                    key={step.key}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-orange-50/80 border-orange-400 text-stone-950 shadow-2xs ring-1 ring-orange-400'
                        : isPast
                        ? 'bg-rose-50/50 border-rose-200 text-stone-700'
                        : 'bg-stone-50 border-stone-200 text-stone-400 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          isCurrent
                            ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 animate-pulse'
                            : isPast
                            ? 'bg-rose-600 text-white'
                            : 'bg-stone-200 text-stone-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] font-bold">
                        {isCurrent ? 'NOW' : isPast ? 'DONE' : `STEP ${idx + 1}`}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs sm:text-sm text-stone-900">{step.label}</h4>
                    <p className="text-[11px] text-stone-500 leading-snug">{step.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Post-Order Feedback trigger once order reaches 'ready' state */}
            {displayOrder.status === 'ready' && onSubmitFeedback && (
              <div className="mt-6 pt-6 border-t border-stone-200">
                <PostOrderFeedback
                  order={displayOrder}
                  onSubmitFeedback={onSubmitFeedback}
                />
              </div>
            )}
          </div>

          {/* Active Order Details & Items breakdown */}
          <div className="p-6 bg-stone-50/50 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                Current Order Items ({displayOrder.items.length})
              </h4>

              <div className="flex items-center gap-2">
                <WhatsAppShareButton
                  order={displayOrder}
                  variant="compact"
                  label="Share to WhatsApp"
                />

                {/* Quick Reorder button on active order */}
                <button
                  type="button"
                  data-testid="quick-reorder-btn"
                  aria-label="Quick Reorder"
                  onClick={() => handleReorderClick(displayOrder)}
                  className="flex items-center gap-1.5 text-xs font-bold text-orange-700 hover:text-orange-900 bg-orange-100/70 hover:bg-orange-200/80 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  title="Quick Reorder: Automatically populate cart with items from this order"
                >
                  {reorderedOrderId === displayOrder.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 text-orange-600" />
                      <span>Quick Reorder</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {displayOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-3 rounded-xl border border-stone-200 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-stone-100 font-bold text-stone-800 flex items-center justify-center text-xs">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="font-bold text-stone-900">{item.menuItem.name}</span>
                      {item.customizations.length > 0 && (
                        <span className="text-stone-500 block text-[11px]">
                          +{item.customizations.map((c) => c.name).join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="font-bold text-stone-900">KES {item.unitPrice * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs sm:text-sm">
              <span className="text-stone-600">Total Paid/Due:</span>
              <span className="font-extrabold text-stone-900 text-base font-display">
                KES {displayOrder.totalAmount}
              </span>
            </div>

            {displayOrder.mpesaReceipt && (
              <div className="text-[11px] text-emerald-800 font-mono bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                M-Pesa code: {displayOrder.mpesaReceipt} · Kitchen confirms payment on the Till
              </div>
            )}

            {(displayOrder.notes || displayOrder.allergyNotes || displayOrder.deliveryNotes) && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/90 text-xs text-amber-950 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900 block">Allergy & Custom Delivery Notes:</span>
                  <p className="text-amber-900/90 mt-0.5 whitespace-pre-wrap">
                    {displayOrder.notes || displayOrder.allergyNotes || displayOrder.deliveryNotes}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comprehensive Past Orders Section */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-stone-900 font-display flex items-center gap-2">
              <Receipt className="w-5 h-5 text-orange-600" />
              <span>Past Orders History</span>
              <span className="text-xs bg-orange-50 text-orange-950 font-bold px-2 py-0.5 rounded-full border border-orange-200/80">
                {isAnyFilterActive ? `${filteredOrders.length} of ${orders.length} orders` : `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`}
              </span>
            </h3>
            <p className="text-xs text-stone-500">
              View your past dining record and reorder your favorite meals in 1 tap.
            </p>
          </div>

          <button
            onClick={onGoToMenu}
            className="text-xs font-bold text-orange-700 hover:text-orange-900 self-start sm:self-auto cursor-pointer"
          >
            + New Order on Menu
          </button>
        </div>

        {/* Quick Reorder Spotlight for the Most Recent Previous Order */}
        {previousOrder && (
          <div className="bg-gradient-to-r from-[#1c0d1c] via-[#3a1324] to-[#701c10] rounded-2xl p-4 sm:p-5 text-white border border-orange-500/30 shadow-md relative overflow-hidden">
            {/* Ambient sunset glow */}
            <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-gradient-to-tl from-orange-500/20 to-rose-500/20 rounded-full blur-xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                    <Sparkles className="w-3 h-3 text-stone-950" />
                    Quick Reorder
                  </span>
                  <span className="text-xs text-orange-200/90 font-bold">
                    Previous Order · Token #{previousOrder.tokenNumber}
                  </span>
                  <span className="text-orange-400/60 hidden sm:inline">·</span>
                  <span className="text-[11px] text-orange-200/70 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-orange-400" />
                    {formatOrderDate(previousOrder.createdAt)}
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-extrabold text-white font-display line-clamp-1">
                  {previousOrder.items
                    .map((i) => `${i.quantity}x ${i.menuItem.name}`)
                    .join(' + ')}
                </h4>

                <div className="flex items-center gap-2 text-xs text-orange-200/80 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-orange-400" />
                    {previousOrder.locationName}
                  </span>
                  <span>·</span>
                  <span className="font-bold text-amber-300">
                    KES {previousOrder.totalAmount}
                  </span>
                  <span>·</span>
                  <span className="text-orange-200/70">
                    {previousOrder.items.reduce((acc, i) => acc + i.quantity, 0)} meals
                  </span>
                </div>
              </div>

              {/* Action buttons: WhatsApp share & Quick Reorder */}
              <div className="shrink-0 flex flex-wrap items-center gap-2">
                <WhatsAppShareButton
                  order={previousOrder}
                  variant="primary"
                  className="w-full sm:w-auto px-4 py-2.5"
                  label="Share to WhatsApp"
                />

                <button
                  type="button"
                  data-testid="quick-reorder-btn"
                  aria-label="Quick Reorder"
                  onClick={() => handleReorderClick(previousOrder)}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md active:scale-95 ${
                    reorderedOrderId === previousOrder.id
                      ? 'bg-emerald-500 text-stone-950 ring-2 ring-emerald-300'
                      : 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-300 hover:to-rose-400 text-stone-950 shadow-orange-950/40 hover:shadow-orange-950/60'
                  }`}
                  title="Automatically populate cart with items from previous order"
                >
                  {reorderedOrderId === previousOrder.id ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3] text-stone-950" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4 text-stone-950" />
                      <span>Quick Reorder</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar & Filter Controls for Past Orders */}
        <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-4 sm:p-5 space-y-3.5">
          {/* Main Search Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input for Dish Name */}
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                data-testid="past-orders-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search orders by dish name (e.g., Chapo, Beef Stew, Ndengu)..."
                className="w-full pl-10 pr-9 py-2.5 bg-stone-50 hover:bg-stone-50/80 focus:bg-white text-stone-900 placeholder-stone-400 text-xs sm:text-sm rounded-xl border border-stone-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700 cursor-pointer"
                  title="Clear search text"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter Toggle Button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setIsFilterPanelOpen((prev) => !prev);
                }}
                className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  isFilterPanelOpen || (activeFilterCount > 0 && !searchQuery) || activeFilterCount > 1
                    ? 'bg-orange-500 text-white border-orange-600 shadow-sm'
                    : 'bg-stone-100 hover:bg-stone-200/80 text-stone-800 border-stone-200'
                }`}
                title="Filter by Date Range and Price"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-white text-orange-600 text-[10px] font-black flex items-center justify-center shadow-xs">
                    {activeFilterCount}
                  </span>
                )}
                {isFilterPanelOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {isAnyFilterActive && (
                <button
                  type="button"
                  data-testid="past-orders-clear-filters-btn"
                  onClick={handleClearAllFilters}
                  className="px-3 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:text-rose-600 hover:bg-rose-50 border border-stone-200 hover:border-rose-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Clear all active filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Dish Suggestions Pill Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <span className="text-[11px] font-bold text-stone-400 flex items-center gap-1 shrink-0 mr-1">
              <Tag className="w-3 h-3 text-stone-400" />
              Dishes:
            </span>
            {popularDishes.map((dish) => {
              const isSelected = searchQuery.toLowerCase() === dish.toLowerCase();
              return (
                <button
                  key={dish}
                  type="button"
                  onClick={() => handleToggleDishFilter(dish)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? 'bg-orange-600 text-white shadow-2xs font-bold'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70 border border-stone-200/60'
                  }`}
                >
                  <span>{dish}</span>
                  {isSelected && <X className="w-3 h-3 stroke-[2.5]" />}
                </button>
              );
            })}
          </div>

          {/* Expandable Filter Panel: Date Range & Price Range */}
          {isFilterPanelOpen && (
            <div className="pt-3 border-t border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1">
              {/* Date Range Section */}
              <div className="space-y-2.5 bg-stone-50/80 p-3.5 rounded-xl border border-stone-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5">
                    <CalendarRange className="w-3.5 h-3.5 text-orange-600" />
                    <span>Date Range</span>
                  </label>
                  {(dateStart || dateEnd) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateStart('');
                        setDateEnd('');
                        setDatePreset('all');
                      }}
                      className="text-[10px] text-orange-700 hover:text-orange-900 font-semibold cursor-pointer"
                    >
                      Clear Dates
                    </button>
                  )}
                </div>

                {/* Date Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All Time' },
                    { id: '7days', label: 'Last 7 Days' },
                    { id: '30days', label: 'Last 30 Days' },
                    { id: 'this-month', label: 'This Month' },
                    { id: 'last-month', label: 'Last Month' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleDatePreset(p.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        datePreset === p.id && !dateStart && !dateEnd && p.id === 'all'
                          ? 'bg-stone-800 text-white'
                          : datePreset === p.id && (dateStart || dateEnd)
                          ? 'bg-orange-600 text-white'
                          : 'bg-white text-stone-600 hover:bg-stone-200/70 border border-stone-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Custom Date Inputs */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="block text-[10px] font-bold text-stone-500 mb-1">From Date</span>
                    <input
                      type="date"
                      data-testid="past-orders-date-start"
                      value={dateStart}
                      onChange={(e) => {
                        setDateStart(e.target.value);
                        setDatePreset('custom');
                      }}
                      className="w-full px-2.5 py-1.5 bg-white text-stone-800 text-xs rounded-lg border border-stone-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-stone-500 mb-1">To Date</span>
                    <input
                      type="date"
                      data-testid="past-orders-date-end"
                      value={dateEnd}
                      onChange={(e) => {
                        setDateEnd(e.target.value);
                        setDatePreset('custom');
                      }}
                      className="w-full px-2.5 py-1.5 bg-white text-stone-800 text-xs rounded-lg border border-stone-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Price Range Section */}
              <div className="space-y-2.5 bg-stone-50/80 p-3.5 rounded-xl border border-stone-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-amber-600" />
                    <span>Price Range (KES)</span>
                  </label>
                  {(minPrice || maxPrice) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMinPrice('');
                        setMaxPrice('');
                        setPricePreset('all');
                      }}
                      className="text-[10px] text-orange-700 hover:text-orange-900 font-semibold cursor-pointer"
                    >
                      Clear Price
                    </button>
                  )}
                </div>

                {/* Price Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'Any Price' },
                    { id: 'under-300', label: '< KES 300' },
                    { id: '300-600', label: 'KES 300-600' },
                    { id: 'over-600', label: '> KES 600' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePricePreset(p.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        pricePreset === p.id && !minPrice && !maxPrice && p.id === 'all'
                          ? 'bg-stone-800 text-white'
                          : pricePreset === p.id && (minPrice || maxPrice)
                          ? 'bg-orange-600 text-white'
                          : 'bg-white text-stone-600 hover:bg-stone-200/70 border border-stone-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Custom Min / Max Price Inputs */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <span className="block text-[10px] font-bold text-stone-500 mb-1">Min (KES)</span>
                    <input
                      type="number"
                      min="0"
                      data-testid="past-orders-min-price"
                      value={minPrice}
                      onChange={(e) => {
                        setMinPrice(e.target.value);
                        setPricePreset('custom');
                      }}
                      placeholder="e.g. 200"
                      className="w-full px-2.5 py-1.5 bg-white text-stone-800 text-xs rounded-lg border border-stone-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-stone-500 mb-1">Max (KES)</span>
                    <input
                      type="number"
                      min="0"
                      data-testid="past-orders-max-price"
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(e.target.value);
                        setPricePreset('custom');
                      }}
                      placeholder="e.g. 600"
                      className="w-full px-2.5 py-1.5 bg-white text-stone-800 text-xs rounded-lg border border-stone-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/20 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Filter Badges Bar */}
          {isAnyFilterActive && (
            <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-stone-500 font-semibold text-[11px]">Active Filters:</span>

                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-900 font-semibold px-2.5 py-0.5 rounded-full text-[11px] border border-orange-200">
                    <span>Dish: &ldquo;{searchQuery.trim()}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="hover:text-orange-950 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {(dateStart || dateEnd) && (
                  <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-900 font-semibold px-2.5 py-0.5 rounded-full text-[11px] border border-blue-200">
                    <span>
                      Date: {dateStart || 'Start'} → {dateEnd || 'Today'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDateStart('');
                        setDateEnd('');
                        setDatePreset('all');
                      }}
                      className="hover:text-blue-950 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {(minPrice !== '' || maxPrice !== '') && (
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 font-semibold px-2.5 py-0.5 rounded-full text-[11px] border border-amber-200">
                    <span>
                      Price: KES {minPrice || '0'} - {maxPrice ? `KES ${maxPrice}` : 'Any'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMinPrice('');
                        setMaxPrice('');
                        setPricePreset('all');
                      }}
                      className="hover:text-amber-950 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-stone-500 font-medium">
                  Found <strong className="text-stone-800">{filteredOrders.length}</strong> of{' '}
                  {orders.length} orders
                </span>
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="text-[11px] text-rose-600 hover:text-rose-800 font-bold underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Monthly Spending & Dining Frequency Dashboard */}
        <div className="bg-stone-900 text-white rounded-2xl p-5 border border-stone-800 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-extrabold text-white font-display">
                    Monthly Dining &amp; Spending Tracker
                  </h4>
                  <p className="text-[11px] text-stone-400">
                    Track your campus meal budget, frequency, and dining records by month
                  </p>
                </div>
              </div>
            </div>

            {/* Selected Period Badge */}
            <div className="self-start sm:self-auto flex items-center gap-2">
              <span className="text-[11px] bg-stone-800 text-stone-300 font-medium px-2.5 py-1 rounded-lg border border-stone-700/60 flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-orange-400" />
                <span>
                  {isAnyFilterActive
                    ? `Filtered Results (${filteredOrders.length} ${filteredOrders.length === 1 ? 'Order' : 'Orders'})`
                    : selectedMonth === 'all'
                    ? `All Time (${monthlyGroups.length} Active Months)`
                    : monthlyGroups.find((g) => g.monthKey === selectedMonth)?.monthName || selectedMonth}
                </span>
              </span>
            </div>
          </div>

          {/* Key Analytics Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Total Spent */}
            <div className="bg-stone-800/80 p-3.5 rounded-xl border border-stone-700/60 space-y-1">
              <div className="flex items-center justify-between text-stone-400 text-xs">
                <span>Total Spent</span>
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-display">
                KES {activeMetrics.totalSpent.toLocaleString()}
              </div>
              <div className="text-[10px] text-stone-400 flex items-center gap-1">
                <span>{selectedMonth === 'all' ? 'Across all recorded months' : 'This calendar month'}</span>
              </div>
            </div>

            {/* Dining Frequency */}
            <div className="bg-stone-800/80 p-3.5 rounded-xl border border-stone-700/60 space-y-1">
              <div className="flex items-center justify-between text-stone-400 text-xs">
                <span>Dining Frequency</span>
                <Utensils className="w-3.5 h-3.5 text-orange-400" />
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-display">
                {activeMetrics.totalOrders} {activeMetrics.totalOrders === 1 ? 'Visit' : 'Visits'}
              </div>
              <div className="text-[10px] text-stone-400">
                {activeMetrics.totalMeals} total meals ordered
              </div>
            </div>

            {/* Average Ticket */}
            <div className="bg-stone-800/80 p-3.5 rounded-xl border border-stone-700/60 space-y-1">
              <div className="flex items-center justify-between text-stone-400 text-xs">
                <span>Avg Ticket</span>
                <Receipt className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-lg sm:text-xl font-black text-white font-display">
                KES {activeMetrics.averageTicket}
              </div>
              <div className="text-[10px] text-stone-400">Average cost per dining visit</div>
            </div>

            {/* Loyalty Points */}
            <div className="bg-stone-800/80 p-3.5 rounded-xl border border-stone-700/60 space-y-1">
              <div className="flex items-center justify-between text-stone-400 text-xs">
                <span>Chapo Rewards</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-lg sm:text-xl font-black text-amber-300 font-display">
                +{activeMetrics.totalPoints} Pts
              </div>
              <div className="text-[10px] text-stone-400">Accrued meal rewards</div>
            </div>
          </div>

          {/* Visual Spending Distribution Breakdown (when > 1 month exists) */}
          {monthlyGroups.length > 1 && (
            <div className="pt-2 space-y-2 border-t border-stone-800/80">
              <div className="flex items-center justify-between text-xs text-stone-300">
                <span className="font-semibold flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-orange-400" />
                  Monthly Spending Distribution
                </span>
                <span className="text-[11px] text-stone-400">
                  Total: KES {overallMetrics.totalSpent.toLocaleString()}
                </span>
              </div>

              {/* Proportional Progress Bar */}
              <div className="h-3 rounded-full bg-stone-800 overflow-hidden flex gap-0.5 p-0.5 border border-stone-700/40">
                {monthlyGroups.map((grp, idx) => {
                  const pct = overallMetrics.totalSpent > 0 ? (grp.totalSpent / overallMetrics.totalSpent) * 100 : 0;
                  const colors = [
                    'bg-gradient-to-r from-orange-500 to-amber-500',
                    'bg-gradient-to-r from-rose-500 to-pink-500',
                    'bg-gradient-to-r from-teal-500 to-emerald-500',
                    'bg-gradient-to-r from-blue-500 to-indigo-500',
                  ];
                  return (
                    <div
                      key={grp.monthKey}
                      className={`${colors[idx % colors.length]} rounded-full transition-all cursor-pointer hover:opacity-90`}
                      style={{ width: `${Math.max(pct, 5)}%` }}
                      title={`${grp.monthName}: KES ${grp.totalSpent.toLocaleString()} (${Math.round(pct)}%)`}
                      onClick={() => setSelectedMonth(grp.monthKey)}
                    />
                  );
                })}
              </div>

              {/* Monthly breakdown legend */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-stone-300">
                {monthlyGroups.map((grp, idx) => {
                  const pct = overallMetrics.totalSpent > 0 ? Math.round((grp.totalSpent / overallMetrics.totalSpent) * 100) : 0;
                  const dots = ['bg-orange-500', 'bg-rose-500', 'bg-teal-500', 'bg-blue-500'];
                  return (
                    <button
                      key={grp.monthKey}
                      type="button"
                      onClick={() => setSelectedMonth(grp.monthKey)}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md hover:bg-stone-800 transition-colors cursor-pointer ${
                        selectedMonth === grp.monthKey ? 'ring-1 ring-orange-400 bg-stone-800' : ''
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${dots[idx % dots.length]}`} />
                      <span className="font-medium">{grp.monthName}:</span>
                      <span className="text-stone-400">KES {grp.totalSpent.toLocaleString()} ({pct}%)</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Month Filter Selector Tabs */}
          <div className="pt-2 border-t border-stone-800 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-stone-400 font-semibold mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              Filter:
            </span>

            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setSelectedMonth('all');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedMonth === 'all'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 shadow-sm'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-700/80 hover:text-white border border-stone-700/50'
              }`}
            >
              All Months ({filteredOrders.length})
            </button>

            {monthlyGroups.map((grp) => (
              <button
                key={grp.monthKey}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setSelectedMonth(grp.monthKey);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedMonth === grp.monthKey
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 shadow-sm'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-700/80 hover:text-white border border-stone-700/50'
                }`}
              >
                <span>{grp.monthName}</span>
                <span className="text-[10px] opacity-75 font-normal">
                  (KES {grp.totalSpent.toLocaleString()})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Categorized Monthly Groups Section */}
        <div className="space-y-6">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-3.5 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-100">
                <Search className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-stone-800 text-base">No historical orders match your search</h4>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  We couldn&apos;t find any orders matching your selected dish name, date range, or price criteria. Try adjusting or clearing your filters.
                </p>
              </div>
              <button
                type="button"
                data-testid="past-orders-clear-filters-btn"
                onClick={handleClearAllFilters}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : displayedGroups.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-stone-200 p-6 space-y-3">
              <Calendar className="w-10 h-10 text-stone-400 mx-auto" />
              <h4 className="font-bold text-stone-800 text-base">No orders found for this selected month</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                No orders match your active search criteria in this specific month.
              </p>
              <button
                type="button"
                onClick={() => setSelectedMonth('all')}
                className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 transition-colors cursor-pointer"
              >
                View All Matching Months ({filteredOrders.length})
              </button>
            </div>
          ) : (
            displayedGroups.map((grp) => {
              const isMonthCollapsed = !!collapsedMonths[grp.monthKey];
              const isCurrentMonth = grp.monthKey === currentMonthKey;

              return (
                <div
                  key={grp.monthKey}
                  className="space-y-3 bg-stone-50/70 p-4 sm:p-5 rounded-2xl border border-stone-200/90 shadow-2xs"
                  data-testid={`month-category-${grp.monthKey}`}
                >
                  {/* Monthly Category Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-stone-200 shadow-2xs">
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="w-10 h-10 rounded-xl bg-orange-100/80 border border-orange-200/90 text-orange-700 flex items-center justify-center font-bold">
                        <CalendarDays className="w-5 h-5 text-orange-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-base sm:text-lg text-stone-900 font-display">
                            {grp.monthName}
                          </h4>
                          {isCurrentMonth && (
                            <span className="text-[10px] font-extrabold text-orange-800 bg-orange-100 px-2 py-0.5 rounded-full border border-orange-300">
                              Current Month
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-500">
                          {grp.totalOrders} {grp.totalOrders === 1 ? 'order' : 'orders'} placed · {grp.totalMeals} total meals enjoyed
                        </p>
                      </div>
                    </div>

                    {/* Monthly Summary Badges & Collapse Toggle */}
                    <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="bg-emerald-50 text-emerald-800 font-bold px-2.5 py-1 rounded-lg border border-emerald-200">
                          KES {grp.totalSpent.toLocaleString()} spent
                        </span>
                        <span className="bg-stone-100 text-stone-700 font-medium px-2.5 py-1 rounded-lg border border-stone-200 hidden md:inline">
                          Avg: KES {grp.averageSpent}/visit
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleMonthCollapse(grp.monthKey)}
                        className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                        title={isMonthCollapsed ? 'Show orders for this month' : 'Hide orders for this month'}
                      >
                        <span>{isMonthCollapsed ? `Show (${grp.orders.length})` : 'Collapse'}</span>
                        {isMonthCollapsed ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronUp className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Orders belonging to this month */}
                  {!isMonthCollapsed ? (
                    <div className="space-y-3">
                      {grp.orders.map((ord) => {
                        const isReordered = reorderedOrderId === ord.id;
                        const isExpanded = !!expandedOrderIds[ord.id];
                        const itemCount = ord.items.reduce((acc, i) => acc + i.quantity, 0);

                        return (
                          <div
                            key={ord.id}
                            className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-2xs hover:shadow-xs transition-all"
                          >
                            {/* Main Card Header & Action Bar */}
                            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-extrabold text-sm sm:text-base text-stone-900 font-display">
                                    Token #{ord.tokenNumber}
                                  </span>
                                  <span className="text-stone-300">·</span>
                                  <span className="text-xs text-stone-500 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                                    {formatOrderDate(ord.createdAt)}
                                  </span>
                                  <span className="text-stone-300">·</span>
                                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    {ord.paymentMethod === 'mpesa' ? 'M-Pesa Till' : 'Cash at Counter'}
                                  </span>
                                  {ord.hasFeedback && ord.feedbackRating && (
                                    <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                      <span>Rated {ord.feedbackRating}/5</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 text-xs text-stone-600">
                                  <span className="flex items-center gap-1 text-stone-500">
                                    <MapPin className="w-3 h-3 text-orange-500" />
                                    {ord.locationName}
                                  </span>
                                  <span className="text-stone-300">·</span>
                                  <span className="font-medium text-stone-700">
                                    {itemCount} meal{itemCount > 1 ? 's' : ''} (KES {ord.totalAmount})
                                  </span>
                                </div>

                                {/* Summary of dish names with search highlight */}
                                <p className="text-xs text-stone-500 line-clamp-1">
                                  {ord.items.map((i, itemIdx) => {
                                    const q = searchQuery.toLowerCase().trim();
                                    const isMatch = Boolean(
                                      q &&
                                        (i.menuItem.name.toLowerCase().includes(q) ||
                                          i.menuItem.description?.toLowerCase().includes(q) ||
                                          i.customizations?.some((c) => c.name.toLowerCase().includes(q)))
                                    );
                                    return (
                                      <span key={i.id || itemIdx}>
                                        {itemIdx > 0 && ', '}
                                        <span
                                          className={
                                            isMatch
                                              ? 'font-bold text-orange-700 bg-orange-100/90 px-1 py-0.5 rounded'
                                              : ''
                                          }
                                        >
                                          {i.quantity}x {i.menuItem.name}
                                        </span>
                                      </span>
                                    );
                                  })}
                                </p>
                              </div>

                              {/* Actions: WhatsApp Share, Quick Reorder button & Details expand toggle */}
                              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 flex-wrap sm:flex-nowrap">
                                <WhatsAppShareButton
                                  order={ord}
                                  variant="compact"
                                  label="Share"
                                />

                                <button
                                  type="button"
                                  onClick={() => toggleOrderDetails(ord.id)}
                                  className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                                  title="View order meals"
                                >
                                  <span>{isExpanded ? 'Hide' : 'Details'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  data-testid="quick-reorder-btn"
                                  aria-label="Quick Reorder"
                                  onClick={() => handleReorderClick(ord)}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95 ${
                                    isReordered
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-gradient-to-r from-orange-600 via-rose-600 to-amber-600 hover:from-orange-500 hover:to-rose-500 text-white shadow-orange-950/20'
                                  }`}
                                  title="Quick Reorder: Automatically populate cart with items from this order"
                                >
                                  {isReordered ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                                      <span>Added to Cart!</span>
                                    </>
                                  ) : (
                                    <>
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>Quick Reorder</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Expandable Order Breakdown */}
                            {isExpanded && (
                              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-stone-100 bg-stone-50/60 space-y-3 animate-in fade-in">
                                <div className="space-y-2">
                                  {ord.items.map((item) => (
                                    <div
                                      key={item.id}
                                      className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-stone-200 text-xs"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <img
                                          src={item.menuItem.image}
                                          alt={item.menuItem.name}
                                          className="w-10 h-10 rounded-lg object-cover bg-stone-100"
                                        />
                                        <div>
                                          <div className="font-bold text-stone-900">
                                            {item.quantity}x {item.menuItem.name}
                                          </div>
                                          {item.customizations.length > 0 && (
                                            <div className="text-[11px] text-stone-500">
                                              +{item.customizations.map((c) => c.name).join(', ')}
                                            </div>
                                          )}
                                          {item.specialInstructions && (
                                            <div className="text-[10px] text-amber-700 italic">
                                              &ldquo;{item.specialInstructions}&rdquo;
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                      <div className="font-bold text-stone-900">
                                        KES {item.unitPrice * item.quantity}
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {(ord.notes || ord.allergyNotes || ord.deliveryNotes) && (
                                  <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200/80 text-[11px] text-amber-950 flex items-start gap-2">
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <div>
                                      <span className="font-bold text-amber-900">Allergy &amp; Custom Delivery Notes: </span>
                                      <span className="text-amber-900/90">{ord.notes || ord.allergyNotes || ord.deliveryNotes}</span>
                                    </div>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center justify-between text-xs text-stone-600 pt-2 border-t border-stone-200">
                                  <span>Pickup Counter: {ord.locationName}</span>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    {ord.pointsEarned > 0 && (
                                      <span className="text-amber-700 font-semibold flex items-center gap-1 text-[11px]">
                                        <Sparkles className="w-3 h-3 text-orange-500" />
                                        Earned +{ord.pointsEarned} Chapo Pts
                                      </span>
                                    )}
                                    <span className="font-black text-stone-900 text-sm font-display">
                                      Total: KES {ord.totalAmount}
                                    </span>
                                    <WhatsAppShareButton
                                      order={ord}
                                      variant="compact"
                                      label="Share to WhatsApp"
                                    />
                                    <button
                                      type="button"
                                      data-testid="quick-reorder-btn"
                                      aria-label="Quick Reorder"
                                      onClick={() => handleReorderClick(ord)}
                                      className={`ml-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-2xs ${
                                        isReordered
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 text-white'
                                      }`}
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                      <span>Quick Reorder</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3 bg-stone-100/80 rounded-xl text-center text-xs text-stone-500">
                      {grp.orders.length} {grp.orders.length === 1 ? 'order' : 'orders'} hidden. Click &ldquo;Show&rdquo; to view meals.
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
