export type Category = 
  | 'all'
  | 'budget-student' // Under KES 200
  | 'power-bowls'    // For young pros
  | 'rolex-bites'    // Fast street snacks
  | 'kienyeji-soul'  // Healthy traditional greens & wet fry
  | 'drinks-chai';   // Sugarcane, spiced chai, fresh blends

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  swahiliName?: string;
  tagline: string;
  price: number;
  category: Category;
  image: string;
  description: string;
  isPopular?: boolean;
  isStudentFavorite?: boolean;
  simmeringMinutes?: number; // Real-time batch timing
  stockLeft: number; // Real-time live inventory
  calories?: number;
  spiceLevel: 1 | 2 | 3; // 1: Mild, 2: Medium, 3: Moto (Hot)
  prepTimeMinutes: number;
  tags: string[];
  customizations: CustomizationOption[];
}

export interface CartCustomization {
  [optionId: string]: boolean;
}

export interface CartItem {
  id: string; // unique cart instance id
  menuItem: MenuItem;
  quantity: number;
  customizations: CustomizationOption[];
  specialInstructions?: string;
  unitPrice: number;
}

export type PaymentMethod = 'mpesa' | 'cash';

export interface PickupLocation {
  id: string;
  name: string;
  nickname: string;
  address: string;
  hub: 'CBD / University Way' | 'Westlands Tech Hub' | 'Kilimani Pros' | 'Juja Campus' | 'Ngong Rd Hub';
  coords: { x: number; y: number }; // Relative coordinates for interactive SVG map
  lat: number;
  lng: number;
  distanceKm: number;
  walkMinutes: number;
  operatingHours: string;
  crowdLevel: 'Low' | 'Moderate' | 'Brisk (5 min wait)';
  isOpen: boolean;
  phone: string;
  popularWith: string;
}

export type OrderStatus = 'received' | 'cooking' | 'packing' | 'ready' | 'picked_up';

export interface Order {
  id: string;
  tokenNumber: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'completed' | 'cash_on_pickup';
  mpesaReceipt?: string;
  mpesaPhone?: string;
  locationId: string;
  locationName: string;
  status: OrderStatus;
  createdAt: number;
  readyEtaMinutes: number;
  isOfflineQueued?: boolean;
  synced?: boolean;
  pointsEarned: number;
  hasFeedback?: boolean;
  feedbackRating?: number;
  feedbackText?: string;
  notes?: string;
  allergyNotes?: string;
  deliveryNotes?: string;
}

export interface Review {
  id: string;
  userName: string;
  userType: 'Uni Student' | 'Young Professional' | 'Campus Lecturer' | 'Techie';
  affiliation: string; // e.g. "UoN Chiromo Campus", "Fintech Dev @ Westlands"
  avatar: string;
  rating: number; // 1-5
  dishName: string;
  date: string;
  comment: string;
  metrics: {
    taste: number;
    portion: number;
    value: number;
    hygiene: number;
  };
  likes: number;
  isVerifiedDiner: boolean;
  tags: string[];
}

export interface Chef {
  id: string;
  name: string;
  title: string;
  alias: string;
  avatar: string;
  coverImage: string;
  bio: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  specialties: string[];
  signatureDishes: string[];
  startingPrice: number; // KES per event
  pricePerHead: number; // KES
  minGuests: number;
  maxGuests: number;
  badges: string[];
  packages: {
    id: string;
    name: string;
    description: string;
    pricePerPerson: number;
    minGuests: number;
    courseCount: number;
    includes: string[];
  }[];
}

export interface CalendarSlot {
  date: string; // YYYY-MM-DD
  timeSlot: 'lunch' | 'dinner' | 'all-day';
  label: string;
  isBooked: boolean;
  bookedBy?: string;
}

export interface ChefBooking {
  id: string;
  chefId: string;
  chefName: string;
  customerName: string;
  customerPhone: string;
  date: string;
  timeSlot: 'lunch' | 'dinner' | 'all-day';
  packageId: string;
  packageName: string;
  guestCount: number;
  totalPrice: number;
  notes: string;
  status: 'confirmed' | 'pending';
  createdAt: number;
}

export interface Message {
  id: string;
  sender: 'user' | 'chef';
  chefId: string;
  text: string;
  timestamp: string;
  read: boolean;
  attachments?: {
    type: 'dish' | 'quote';
    title: string;
    subtitle: string;
  }[];
}

export interface LoyaltyReward {
  id: string;
  title: string;
  pointsCost: number;
  description: string;
  category: 'free-item' | 'discount' | 'vip-perk';
  icon: string;
}
