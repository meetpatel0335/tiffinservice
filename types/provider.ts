/* ---------------------------------- profile ---------------------------------- */

export type BusinessType = "home_kitchen" | "cloud_kitchen" | "restaurant" | "caterer";

export interface BusinessProfile {
  id: string;
  ownerName: string;
  businessName: string;
  email: string;
  phone: string;
  businessType: BusinessType;
  description: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  logoUrl?: string;
  coverUrl?: string;
  foodCategories: string[];
  cuisines: string[];
  isVerified: boolean;
}

export interface ServiceArea {
  id: string;
  name: string;
  deliveryAvailable: boolean;
  deliveryCharge: number;
  minOrder: number;
}

export interface OperatingHours {
  day: string;
  open: boolean;
  lunchStart: string;
  lunchEnd: string;
  dinnerStart: string;
  dinnerEnd: string;
}

export interface TimingsConfig {
  weekly: OperatingHours[];
  holidays: string[];
  prepTimeMinutes: number;
}

export interface AvailabilityConfig {
  isOpen: boolean;
  ordersPaused: boolean;
  unavailableDates: string[];
  lunchAvailable: boolean;
  dinnerAvailable: boolean;
  maxOrdersPerDay: number;
  maxOrdersPerSlot: number;
}

/* ----------------------------------- orders ---------------------------------- */

export type ProviderOrderStatus =
  | "new"
  | "accepted"
  | "rejected"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface ProviderOrderItem {
  id: string;
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  notes?: string;
}

export interface ProviderOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: ProviderOrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  fulfillment: "delivery" | "pickup";
  address?: string;
  scheduledDate: string;
  scheduledTime: string;
  slot: string;
  paymentMethod: string;
  paymentStatus: "paid" | "pending" | "refunded";
  status: ProviderOrderStatus;
  specialInstructions?: string;
  placedAt: string;
  assignedDelivery?: string;
}

/* ---------------------------------- customers --------------------------------- */

export interface ProviderCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  area: string;
  totalOrders: number;
  totalSpent: number;
  activeSubscriptions: number;
  lastOrderDate: string;
  notes?: string;
  addresses: { label: string; address: string }[];
}

/* --------------------------------- menu items --------------------------------- */

export interface ProviderFoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  foodType: "veg" | "non-veg" | "jain" | "egg";
  ingredients: string[];
  prepTimeMinutes: number;
  availableLunch: boolean;
  availableDinner: boolean;
  isAvailable: boolean;
  isPopular?: boolean;
}

/* ------------------------------ daily / weekly menu --------------------------- */

export interface DailyMenuEntry {
  date: string; // ISO
  lunchItemIds: string[];
  dinnerItemIds: string[];
  lunchAvailable: boolean;
  dinnerAvailable: boolean;
  published: boolean;
}

export interface WeeklyMenuEntry {
  day: string; // Monday..Sunday
  lunchItemIds: string[];
  dinnerItemIds: string[];
}

/* ------------------------------- subscription plans --------------------------- */

export interface ProviderPlan {
  id: string;
  name: string;
  description: string;
  duration: "weekly" | "monthly" | "custom";
  durationDays: number;
  mealsPerDay: number;
  totalMeals: number;
  mealTypes: ("lunch" | "dinner" | "both")[];
  price: number;
  includedServices: string[];
  skipMealPolicy: string;
  pausePolicy: string;
  fulfillment: ("delivery" | "pickup")[];
  isActive: boolean;
}

export interface ProviderSubscription {
  id: string;
  planId: string;
  planName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  startDate: string;
  endDate: string;
  mealsPerDay: number;
  daysPerWeek: number;
  pricePerMeal: number;
  status: "active" | "paused" | "expired" | "pending" | "cancelled";
  skippedDates: string[];
  pausedDates: string[];
  fulfillment: "delivery" | "pickup";
  nextDelivery?: string;
}

/* ----------------------------------- payments ---------------------------------- */

export interface ProviderPayment {
  id: string;
  transactionId: string;
  orderId?: string;
  subscriptionId?: string;
  customerName: string;
  amount: number;
  method: string;
  status: "paid" | "pending" | "failed" | "refunded";
  type: "order" | "subscription";
  date: string;
}

export interface Payout {
  id: string;
  amount: number;
  status: "completed" | "pending" | "processing";
  period: string;
  date: string;
  method: string;
}

/* ------------------------------------ reviews ---------------------------------- */

export interface ProviderReview {
  id: string;
  customerName: string;
  rating: number;
  date: string;
  foodItem?: string;
  text: string;
  reply?: string;
}

/* ----------------------------------- offers ------------------------------------ */

export interface ProviderOffer {
  id: string;
  title: string;
  description: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder?: number;
  startDate: string;
  endDate: string;
  status: "active" | "scheduled" | "expired";
  code?: string;
}

/* -------------------------------- notifications -------------------------------- */

export type ProviderNotificationType = "order" | "subscription" | "payment" | "review" | "system";

export interface ProviderNotification {
  id: string;
  type: ProviderNotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

/* ------------------------------------ misc ------------------------------------- */

export interface ChartPoint {
  label: string;
  value: number;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  lastUpdate: string;
}

export interface VerificationDoc {
  id: string;
  name: string;
  description: string;
  required: boolean;
  uploaded: boolean;
  fileName?: string;
}
