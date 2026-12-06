import type { ChartPoint } from "./provider";

/* ---------------------------------- customers --------------------------------- */

export type AccountStatus = "active" | "deactivated" | "suspended";

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  registeredAt: string;
  joinedAt?: string;
  totalOrders: number;
  totalSpent: number;
  status: AccountStatus;
  area: string;
  addresses: { label: string; address: string }[];
  adminNotes?: string;
}

/* ---------------------------------- providers --------------------------------- */

export type ProviderStatus = "pending" | "approved" | "rejected" | "suspended";
export type VerificationStatus = "unsubmitted" | "pending" | "verified" | "rejected";
export type BusinessType = "home_kitchen" | "cloud_kitchen" | "restaurant" | "caterer";

export interface AdminProvider {
  id: string;
  ownerName: string;
  businessName: string;
  email: string;
  phone: string;
  businessType: BusinessType;
  address: string;
  city: string;
  area: string;
  pincode: string;
  foodCategories: string[];
  cuisines: string[];
  serviceAreas: string[];
  registeredAt: string;
  status: ProviderStatus;
  verification: VerificationStatus;
  rating: number;
  totalOrders: number;
  totalEarnings: number;
  coverImage: string;
  rejectionReason?: string;
  adminNotes?: string;
}

export interface ProviderApplication {
  id: string;
  providerId: string;
  submittedAt: string;
  status: "pending" | "approved" | "rejected" | "info_requested";
  documents: { name: string; status: "uploaded" | "missing" | "rejected" }[];
}

/* ----------------------------------- orders ----------------------------------- */

export type AdminOrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "refunded";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  commission: number;
  providerEarning: number;
  fulfillment: "delivery" | "pickup";
  paymentMethod: string;
  paymentStatus: "paid" | "pending" | "failed" | "refunded";
  status: AdminOrderStatus;
  orderDate: string;
  scheduledDate: string;
  address?: string;
  cancellationReason?: string;
  adminNotes?: string;
}

/* -------------------------------- subscriptions -------------------------------- */

export interface AdminSubscription {
  id: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  planName: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  mealsPerDay: number;
  daysPerWeek: number;
  status: "active" | "paused" | "expired" | "pending" | "cancelled";
  paymentStatus: "paid" | "pending" | "failed";
  skippedDates: string[];
  pausedDates: string[];
  duration: "weekly" | "monthly";
  totalMeals: number;
  completedMeals: number;
  skippedMeals: number;
  pausedDays: number;
  price: number;
  paymentMethod: string;
  adminNotes?: string;
}

/* ---------------------------------- payments ----------------------------------- */

export interface AdminPayment {
  id: string;
  transactionId: string;
  orderId?: string;
  subscriptionId?: string;
  customerName: string;
  providerName?: string;
  amount: number;
  commission: number;
  method: string;
  status: "paid" | "pending" | "failed" | "refunded";
  type: "order" | "subscription";
  date: string;
  refundStatus?: "none" | "requested" | "processed";
}

/* ---------------------------------- payouts ------------------------------------ */

export type PayoutStatus = "pending" | "processing" | "completed" | "failed" | "rejected";

export interface AdminPayout {
  id: string;
  providerId: string;
  providerName: string;
  amount: number;
  grossAmount: number;
  commission: number;
  netAmount: number;
  status: PayoutStatus;
  period: string;
  periodStart: string;
  periodEnd: string;
  requestedDate: string;
  payoutDate?: string;
  method: string;
  accountNumber: string;
}

/* ---------------------------------- reviews ------------------------------------ */

export interface AdminReview {
  id: string;
  customerName: string;
  providerName: string;
  foodItem: string;
  rating: number;
  text: string;
  date: string;
  status: "visible" | "hidden";
  reply?: string;
}

/* --------------------------------- complaints ---------------------------------- */

export type ComplaintCategory = "order_quality" | "late_delivery" | "payment" | "behavior" | "other";
export type ComplaintStatus = "open" | "in_progress" | "resolved" | "rejected";
export type ComplaintPriority = "low" | "medium" | "high";
export type ComplaintFrom = "customer" | "provider";

export interface AdminComplaint {
  id: string;
  customerName: string;
  providerName: string;
  from: ComplaintFrom;
  category: ComplaintCategory;
  description: string;
  date: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  assignedTo?: string;
  internalNotes: string[];
}

/* ------------------------------------ offers ------------------------------------ */

export interface AdminOffer {
  id: string;
  title: string;
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  usedCount: number;
  status: "active" | "scheduled" | "expired" | "paused";
}

/* -------------------------------- notifications -------------------------------- */

export type AdminNotificationType = "announcement" | "customer" | "provider" | "system";
export type NotificationAudience = "all" | "customers" | "providers" | "specific";

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: AdminNotificationType;
  audience: NotificationAudience;
  createdAt: string;
  status: "draft" | "sent" | "scheduled";
}

/* ---------------------------------- categories ---------------------------------- */

export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  status: "active" | "inactive";
  providerCount: number;
}

/* ---------------------------------- locations ----------------------------------- */

export interface AdminLocation {
  id: string;
  type: "state" | "city" | "area" | "pincode";
  name: string;
  parent?: string;
  status: "active" | "inactive";
}

/* --------------------------------- commissions ---------------------------------- */

export interface CommissionRule {
  id: string;
  providerId?: string;
  providerName?: string;
  scope: "global" | "provider" | "category";
  category?: string;
  percent: number;
  status: "active" | "inactive";
}

/* -------------------------------- administrators -------------------------------- */

export type AdminRole = "super_admin" | "admin" | "support" | "finance";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  status: AccountStatus;
  lastLogin: string;
}

/* ----------------------------------- content ------------------------------------ */

export interface ContentSection {
  id: string;
  title: string;
  type: "hero" | "banner" | "featured_providers" | "featured_categories" | "static_page" | "faq";
  content: string;
  status: "published" | "draft";
  updatedAt: string;
}

/* ------------------------------------ misc -------------------------------------- */

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  phone?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  lastUpdate: string;
}

export interface DashboardStats {
  totalCustomers: number;
  totalProviders: number;
  pendingApprovals: number;
  totalOrders: number;
  activeSubscriptions: number;
  totalRevenue: number;
  platformCommission: number;
  pendingPayouts: number;
}

export type { ChartPoint };
