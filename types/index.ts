export type VegType = "veg" | "non-veg" | "egg";

export type FoodCategory =
  | "Gujarati"
  | "North Indian"
  | "South Indian"
  | "Jain"
  | "Snacks"
  | "Healthy"
  | "Biryani"
  | "Desserts";

export type DeliveryMode = "delivery" | "pickup" | "both";

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  vegType: VegType;
  image: string;
  isPopular?: boolean;
}

export interface MenuSection {
  id: string;
  title: string;
  subtitle?: string;
  items: MenuItem[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  mealsPerDay: number;
  daysPerWeek: number;
  pricePerMeal: number;
  currency?: string;
  features: string[];
  popular?: boolean;
}

export interface TiffinProvider {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  coverImage: string;
  logoImage?: string;
  rating: number;
  totalReviews: number;
  location: string;
  serviceAreas: string[];
  deliveryMode: DeliveryMode;
  deliveryFee: number;
  minOrder: number;
  foodTypes: FoodCategory[];
  vegTypes: VegType[];
  cuisines: string[];
  phone: string;
  whatsapp?: string;
  isOpen: boolean;
  deliveryTimeMinutes: number;
  establishedYear: number;
  homeCook: boolean;
  todayMenu: MenuSection;
  lunchMenu: MenuSection;
  dinnerMenu: MenuSection;
  weeklyMenu: MenuSection;
  plans: SubscriptionPlan[];
  reviews: Review[];
}

export interface FoodItem {
  id: string;
  slug: string;
  providerId: string;
  providerSlug: string;
  providerName: string;
  name: string;
  description: string;
  price: number;
  vegType: VegType;
  category: FoodCategory;
  image: string;
  ingredients: string[];
  isPopular?: boolean;
  isBestSeller?: boolean;
  availableDates?: string[];
}

export interface CartItem {
  food: FoodItem;
  quantity: number;
  mealType: "lunch" | "dinner";
  date: string; // ISO date
}

export type OrderStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  providerId: string;
  providerName: string;
  providerSlug: string;
  providerImage: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  fulfillment: "delivery" | "pickup";
  address?: Address;
  scheduledDate: string;
  scheduledTime: string;
  paymentMethod: string;
  status: OrderStatus;
  placedAt: string;
  estimatedReady?: string;
}

export interface Subscription {
  id: string;
  planId: string;
  planName: string;
  providerId: string;
  providerName: string;
  providerSlug: string;
  providerImage: string;
  status: "active" | "paused" | "expired" | "cancelled";
  startDate: string;
  endDate?: string;
  mealsPerDay: number;
  daysPerWeek: number;
  pricePerMeal: number;
  nextDelivery?: string;
  skippedDates: string[];
}

export type NotificationType = "order" | "subscription" | "announcement" | "promo";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatarInitials: string;
  rating: number;
  text: string;
  providerName?: string;
}
