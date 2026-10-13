import { Order, Review, ChefBooking, Message, MenuItem, PickupLocation } from '../types';
import { INITIAL_MENU_ITEMS, PICKUP_LOCATIONS, REVIEWS_DATA, INITIAL_CALENDAR_SLOTS } from '../data/mockData';

const STORAGE_KEYS = {
  MENU_CACHE: 'kb_cached_menu_v1',
  LOCATIONS_CACHE: 'kb_cached_locations_v1',
  ORDERS: 'kb_orders_history_v1',
  ACTIVE_ORDER: 'kb_active_order_v1',
  OFFLINE_QUEUE: 'kb_offline_order_queue_v1',
  LOYALTY_POINTS: 'kb_loyalty_points_v1',
  REVIEWS: 'kb_reviews_v1',
  CHEF_BOOKINGS: 'kb_chef_bookings_v1',
  MESSAGES: 'kb_chef_messages_v1',
  SELECTED_LOCATION: 'kb_selected_location_v1',
  CALENDAR_SLOTS: 'kb_calendar_slots_v1',
};

// Pre-populate defaults if empty
export const initializeStorage = () => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem(STORAGE_KEYS.MENU_CACHE)) {
    localStorage.setItem(STORAGE_KEYS.MENU_CACHE, JSON.stringify(INITIAL_MENU_ITEMS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOCATIONS_CACHE)) {
    localStorage.setItem(STORAGE_KEYS.LOCATIONS_CACHE, JSON.stringify(PICKUP_LOCATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOYALTY_POINTS)) {
    localStorage.setItem(STORAGE_KEYS.LOYALTY_POINTS, '380'); // Starting loyalty balance for demonstration
  }
  if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(REVIEWS_DATA));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SELECTED_LOCATION)) {
    localStorage.setItem(STORAGE_KEYS.SELECTED_LOCATION, PICKUP_LOCATIONS[0].id);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CALENDAR_SLOTS)) {
    localStorage.setItem(STORAGE_KEYS.CALENDAR_SLOTS, JSON.stringify(INITIAL_CALENDAR_SLOTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    const samplePreviousOrder: Order = {
      id: 'ord-sample-prev-1',
      tokenNumber: 'KB-192',
      items: [
        {
          id: 'kb-01-opt-avo',
          menuItem: INITIAL_MENU_ITEMS[0],
          quantity: 1,
          customizations: [
            { id: 'opt-avo', name: 'Fresh Hass Avocado Slice', price: 30 },
          ],
          unitPrice: 160,
        },
        {
          id: 'kb-02-opt-mayo',
          menuItem: INITIAL_MENU_ITEMS[1],
          quantity: 1,
          customizations: [
            { id: 'opt-mayo', name: 'House Herb Garlic Mayo', price: 15 },
          ],
          unitPrice: 155,
        },
      ],
      totalAmount: 315,
      discountAmount: 0,
      paymentMethod: 'mpesa',
      paymentStatus: 'completed',
      mpesaReceipt: 'QJD8291KL0',
      mpesaPhone: '0712***445',
      locationId: PICKUP_LOCATIONS[0].id,
      locationName: PICKUP_LOCATIONS[0].name,
      status: 'ready',
      createdAt: Date.now() - 3600 * 1000 * 3,
      readyEtaMinutes: 0,
      pointsEarned: 35,
      hasFeedback: true,
      feedbackRating: 5,
      feedbackText: 'Flaky chapos and super fresh avocado, ready in 4 minutes!',
    };
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([samplePreviousOrder]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
    const defaultMessages: Message[] = [
      {
        id: 'msg-init-1',
        sender: 'chef',
        chefId: 'chef-01',
        text: 'Niaje! I am Chef Juma. Welcome to Kibandaksi Private Dining. Planning a campus sherehe, graduation party, or intimate Swahili feast? Tell me your date, crowd size, and favorite spices!',
        timestamp: '10:15 AM',
        read: true,
      },
      {
        id: 'msg-init-2',
        sender: 'chef',
        chefId: 'chef-02',
        text: 'Habari! Chef Brenda here. I specialize in organic Kienyeji chicken, wild greens, and healthy heritage banquets. Let me know your dietary preferences or team event details!',
        timestamp: '09:30 AM',
        read: true,
      },
      {
        id: 'msg-init-3',
        sender: 'chef',
        chefId: 'chef-03',
        text: 'Sasa bro! Chef Brian on the grill. Ready to bring the mobile charcoal pit and oak-smoked mbuzi ribs to your backyard. How many meat lovers are attending?',
        timestamp: '11:00 AM',
        read: true,
      },
    ];
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(defaultMessages));
  }
};

export const getCachedMenu = (): MenuItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MENU_CACHE);
    return raw ? JSON.parse(raw) : INITIAL_MENU_ITEMS;
  } catch {
    return INITIAL_MENU_ITEMS;
  }
};

export const updateCachedMenu = (items: MenuItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.MENU_CACHE, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to cache menu', e);
  }
};

export const getLoyaltyPoints = (): number => {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.LOYALTY_POINTS);
    return val ? parseInt(val, 10) : 380;
  } catch {
    return 380;
  }
};

export const setLoyaltyPoints = (points: number) => {
  try {
    localStorage.setItem(STORAGE_KEYS.LOYALTY_POINTS, points.toString());
  } catch (e) {
    console.error('Failed to set points', e);
  }
};

export const getOrders = (): Order[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveOrder = (order: Order) => {
  try {
    const current = getOrders();
    const existingIndex = current.findIndex((o) => o.id === order.id);
    let updated: Order[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = order;
    } else {
      updated = [order, ...current];
    }
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER, JSON.stringify(order));
  } catch (e) {
    console.error('Failed to save order', e);
  }
};

export const getActiveOrder = (): Order | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearActiveOrder = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER);
  } catch {}
};

export const getOfflineQueue = (): Order[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const queueOfflineOrder = (order: Order) => {
  try {
    const queue = getOfflineQueue();
    queue.push(order);
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
    saveOrder(order);
  } catch (e) {
    console.error('Failed to queue offline order', e);
  }
};

export const clearOfflineQueue = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.OFFLINE_QUEUE);
  } catch {}
};

export const getStoredReviews = (): Review[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REVIEWS);
    return raw ? JSON.parse(raw) : REVIEWS_DATA;
  } catch {
    return REVIEWS_DATA;
  }
};

export const addReview = (review: Review) => {
  try {
    const current = getStoredReviews();
    const updated = [review, ...current];
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to add review', e);
  }
};

export const getChefBookings = (): ChefBooking[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHEF_BOOKINGS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveChefBooking = (booking: ChefBooking) => {
  try {
    const current = getChefBookings();
    localStorage.setItem(STORAGE_KEYS.CHEF_BOOKINGS, JSON.stringify([booking, ...current]));
  } catch (e) {
    console.error('Failed to save booking', e);
  }
};

export const getCalendarSlots = (chefId: string) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CALENDAR_SLOTS);
    const slotsMap = raw ? JSON.parse(raw) : INITIAL_CALENDAR_SLOTS;
    return slotsMap[chefId] || [];
  } catch {
    return INITIAL_CALENDAR_SLOTS[chefId] || [];
  }
};

export const bookCalendarSlot = (chefId: string, date: string, timeSlot: string, customerName: string) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CALENDAR_SLOTS);
    const slotsMap = raw ? JSON.parse(raw) : { ...INITIAL_CALENDAR_SLOTS };
    const chefSlots = slotsMap[chefId] || [];

    const existingIndex = chefSlots.findIndex((s: { date: string; timeSlot: string }) => s.date === date && s.timeSlot === timeSlot);
    if (existingIndex >= 0) {
      chefSlots[existingIndex].isBooked = true;
      chefSlots[existingIndex].bookedBy = customerName;
    } else {
      chefSlots.push({
        date,
        timeSlot,
        label: timeSlot === 'lunch' ? '11:30 AM - 3:00 PM' : '5:30 PM - 9:30 PM',
        isBooked: true,
        bookedBy: customerName,
      });
    }
    slotsMap[chefId] = chefSlots;
    localStorage.setItem(STORAGE_KEYS.CALENDAR_SLOTS, JSON.stringify(slotsMap));
  } catch (e) {
    console.error('Failed to book slot', e);
  }
};

export const getMessagesForChef = (chefId: string): Message[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    const all: Message[] = raw ? JSON.parse(raw) : [];
    return all.filter((m) => m.chefId === chefId);
  } catch {
    return [];
  }
};

export const saveMessage = (msg: Message) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    const all: Message[] = raw ? JSON.parse(raw) : [];
    all.push(msg);
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(all));
  } catch (e) {
    console.error('Failed to save message', e);
  }
};
