import type {
  AdminCategory,
  AdminComplaint,
  AdminCustomer,
  AdminLocation,
  AdminNotification,
  AdminOffer,
  AdminOrder,
  AdminPayout,
  AdminPayment,
  AdminProvider,
  AdminReview,
  AdminSubscription,
  AdminUser,
  ChartPoint,
  CommissionRule,
  ContentSection,
  DashboardStats,
  ProviderApplication,
  SupportTicket,
} from "@/types/admin";
import type { AdminProfile } from "@/types/admin";

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/* --------------------------------- dashboard ----------------------------------- */

export const adminProfile: AdminProfile = {
  id: "adm1",
  name: "Aarav Patel",
  email: "aarav@tiffinwala.com",
  role: "super_admin",
  phone: "+91 98765 00001",
};

export const dashboardStatsSeed: DashboardStats = {
  totalCustomers: 1284,
  totalProviders: 86,
  pendingApprovals: 7,
  totalOrders: 15420,
  activeSubscriptions: 342,
  totalRevenue: 4826000,
  platformCommission: 723900,
  pendingPayouts: 184500,
};

export const revenueChartSeed: ChartPoint[] = [
  { label: "Jul", value: 312000 },
  { label: "Aug", value: 348000 },
  { label: "Sep", value: 389000 },
  { label: "Oct", value: 421000 },
  { label: "Nov", value: 458000 },
  { label: "Dec", value: 512000 },
];

export const ordersChartSeed: ChartPoint[] = [
  { label: "Jul", value: 980 },
  { label: "Aug", value: 1120 },
  { label: "Sep", value: 1240 },
  { label: "Oct", value: 1380 },
  { label: "Nov", value: 1510 },
  { label: "Dec", value: 1690 },
];

export const customerGrowthSeed: ChartPoint[] = [
  { label: "Jul", value: 720 },
  { label: "Aug", value: 840 },
  { label: "Sep", value: 960 },
  { label: "Oct", value: 1050 },
  { label: "Nov", value: 1160 },
  { label: "Dec", value: 1284 },
];

export const providerGrowthSeed: ChartPoint[] = [
  { label: "Jul", value: 48 },
  { label: "Aug", value: 55 },
  { label: "Sep", value: 61 },
  { label: "Oct", value: 68 },
  { label: "Nov", value: 76 },
  { label: "Dec", value: 86 },
];

export const categoryPopularitySeed: { name: string; orders: number }[] = [
  { name: "Gujarati Thali", orders: 4210 },
  { name: "North Indian", orders: 3180 },
  { name: "Healthy Meals", orders: 2140 },
  { name: "South Indian", orders: 1560 },
  { name: "Snacks", orders: 980 },
  { name: "Jain Food", orders: 620 },
];

/* ---------------------------------- customers ---------------------------------- */

const custNames = [
  "Priya Shah", "Rohan Mehta", "Kavita Desai", "Vikram Singh", "Anjali Rao",
  "Deepa Nair", "Hiral Thakor", "Bhavesh Oza", "Nisha Patel", "Karan Joshi",
  "Meera Iyer", "Arjun Reddy", "Sneha Kulkarni", "Rahul Verma", "Divya Menon",
];

export const adminCustomersSeed: AdminCustomer[] = Array.from({ length: 15 }, (_, i) => ({
  id: `ac${i + 1}`,
  name: custNames[i % custNames.length],
  email: `${custNames[i % custNames.length].split(" ")[0].toLowerCase()}${i + 1}@example.com`,
  phone: `98${String(70000000 + i * 7919).slice(0, 8)}`,
  registeredAt: `2026-${String(1 + (i % 11)).padStart(2, "0")}-${String(1 + ((i * 3) % 28)).padStart(2, "0")}`,
  totalOrders: 2 + ((i * 7) % 40),
  totalSpent: 800 + ((i * 613) % 15000),
  status: i === 4 ? "deactivated" : i === 9 ? "suspended" : "active",
  area: ["Satellite", "Vastrapur", "Maninagar", "SG Highway", "Thaltej", "Navrangpura", "Bopal", "Naroda"][i % 8],
  addresses: [
    { label: "Home", address: `${201 + i}, Sunshine Heights, Satellite, Ahmedabad 380015` },
    ...(i % 3 === 0 ? [{ label: "Office", address: `WeWork CG Road, Ahmedabad 380009` }] : []),
  ],
  adminNotes: i === 0 ? "VIP customer — high order frequency" : undefined,
}));

/* ---------------------------------- providers ---------------------------------- */

const providerNames = [
  "Aarti's Kitchen", "Punjabi Da Dhaba", "South Spice House", "Green Bowl Salads",
  "Gujarati Rasoi", "Mughlai Nights", "Continental Cafe", "Jain Bites",
  "Healthy Tiffin Co", "Rajasthani Rasoi", "South Indian Delights", "Snack Box",
];

const businessTypes: AdminProvider["businessType"][] = ["home_kitchen", "cloud_kitchen", "restaurant", "caterer"];
const verifications: AdminProvider["verification"][] = ["verified", "verified", "pending", "verified", "rejected", "unsubmitted"];
const pStatuses: AdminProvider["status"][] = ["approved", "approved", "pending", "approved", "suspended", "pending"];

export const adminProvidersSeed: AdminProvider[] = Array.from({ length: 12 }, (_, i) => ({
  id: `ap${i + 1}`,
  ownerName: custNames[(i * 2 + 3) % custNames.length],
  businessName: providerNames[i % providerNames.length],
  email: `owner${i + 1}@example.com`,
  phone: `98${String(60000000 + i * 137913).slice(0, 8)}`,
  businessType: businessTypes[i % businessTypes.length],
  address: `${101 + i}, Green Meadows, Satellite, Ahmedabad`,
  city: "Ahmedabad",
  area: ["Satellite", "Vastrapur", "Maninagar", "SG Highway", "Thaltej"][i % 5],
  pincode: "380015",
  foodCategories: [["Gujarati Thali"], ["North Indian"], ["South Indian"], ["Healthy Meals"], ["Gujarati Thali", "Jain Food"], ["Snacks"]][i % 6],
  cuisines: [["Gujarati"], ["Punjabi"], ["South Indian"], ["Continental"], ["Rajasthani"], ["Multi-cuisine"]][i % 6],
  serviceAreas: [["Satellite", "Vastrapur"], ["Maninagar", "Naranpura"], ["SG Highway", "Thaltej"], ["Navrangpura", "Paldi"]][i % 4],
  registeredAt: `2026-${String(2 + (i % 10)).padStart(2, "0")}-${String(1 + ((i * 5) % 27)).padStart(2, "0")}`,
  status: pStatuses[i % pStatuses.length],
  verification: verifications[i % verifications.length],
  rating: 3.5 + ((i * 7) % 15) / 10,
  totalOrders: 20 + ((i * 31) % 200),
  totalEarnings: 15000 + ((i * 4211) % 120000),
  coverImage: img(
    [
      "photo-1504674900247-0877df9cc836",
      "photo-1565557623262-b51c2513a641",
      "photo-1546069901-ba9599a7e63c",
      "photo-1567620905732-2d1ec7ab7445",
    ][i % 4],
    600
  ),
  rejectionReason: i === 4 ? "Address proof document was unclear" : undefined,
  adminNotes: i === 0 ? "Top-rated provider — featured on homepage" : undefined,
}));

export const providerApplicationsSeed: ProviderApplication[] = Array.from({ length: 6 }, (_, i) => ({
  id: `app${i + 1}`,
  providerId: `ap${13 + i}`,
  submittedAt: `2026-12-0${1 + (i % 5)}`,
  status: (["pending", "pending", "info_requested", "pending", "approved", "rejected"] as const)[i],
  documents: [
    { name: "Aadhaar Card", status: i === 3 ? "missing" : "uploaded" },
    { name: "Address Proof", status: i === 4 ? "rejected" : "uploaded" },
    { name: "FSSAI License", status: i === 2 ? "missing" : "uploaded" },
    { name: "Menu & Price List", status: "uploaded" },
  ],
}));

/* ----------------------------------- orders ------------------------------------ */

const orderStatuses: AdminOrder["status"][] = [
  "delivered", "delivered", "out_for_delivery", "preparing", "confirmed", "placed",
  "delivered", "cancelled", "delivered", "ready", "delivered", "refunded",
];

export const adminOrdersSeed: AdminOrder[] = Array.from({ length: 20 }, (_, i) => {
  const subtotal = 250 + ((i * 173) % 900);
  const deliveryFee = i % 4 === 0 ? 0 : 20 + (i % 3) * 5;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;
  const commission = Math.round(total * 0.15);
  return {
    id: `ao${i + 1}`,
    orderNumber: `TW-${2000 + i}`,
    customerId: `ac${(i % 15) + 1}`,
    customerName: custNames[i % custNames.length],
    providerId: `ap${(i % 12) + 1}`,
    providerName: providerNames[i % providerNames.length],
    items: [
      { name: ["Classic Gujarati Thali", "Rajbhog Thali", "Khichdi", "Aloo Gobi + Roti"][i % 4], quantity: 1 + (i % 3), price: 99 + ((i * 13) % 120) },
      ...(i % 2 === 0 ? [{ name: "Gulab Jamun (2 pc)", quantity: 1, price: 40 }] : []),
    ],
    subtotal,
    deliveryFee,
    tax,
    total,
    commission,
    providerEarning: total - commission,
    fulfillment: i % 3 === 0 ? "pickup" : "delivery",
    paymentMethod: ["UPI", "Card", "COD", "Wallet"][i % 4],
    paymentStatus: orderStatuses[i % orderStatuses.length] === "cancelled" ? "refunded" : "paid",
    status: orderStatuses[i % orderStatuses.length],
    orderDate: `2026-12-${String(1 + (i % 6)).padStart(2, "0")}T${["10:15", "12:30", "19:00"][i % 3]}:00`,
    scheduledDate: `2026-12-${String(2 + (i % 6)).padStart(2, "0")}`,
    address: i % 3 === 0 ? undefined : `${201 + i}, Sunshine Heights, Satellite, Ahmedabad 380015`,
    cancellationReason: orderStatuses[i % orderStatuses.length] === "cancelled" ? "Customer requested cancellation" : undefined,
    adminNotes: i === 0 ? "Large order — flagged for review" : undefined,
  };
});

/* -------------------------------- subscriptions --------------------------------- */

export const adminSubscriptionsSeed: AdminSubscription[] = Array.from({ length: 10 }, (_, i) => ({
  id: `as${i + 1}`,
  customerId: `ac${(i % 15) + 1}`,
  customerName: custNames[(i * 2) % custNames.length],
  providerId: `ap${(i % 12) + 1}`,
  providerName: providerNames[(i * 2) % providerNames.length],
  planName: ["Lunch Only", "Lunch + Snack", "Full Day"][i % 3],
  startDate: `2026-${String(10 + (i % 2)).padStart(2, "0")}-0${1 + (i % 9)}`,
  endDate: `2026-12-${String(10 + (i % 15)).padStart(2, "0")}`,
  totalPrice: 1500 + i * 300,
  mealsPerDay: 1 + (i % 2),
  daysPerWeek: 6,
  status: (["active", "active", "active", "paused", "expired", "pending", "cancelled"] as const)[i % 7],
  paymentStatus: i % 7 === 5 ? "pending" : "paid",
  skippedDates: i === 1 ? ["2026-12-03"] : [],
  pausedDates: i === 3 ? ["2026-12-01", "2026-12-02"] : [],
  duration: i % 3 === 0 ? "weekly" : "monthly",
  totalMeals: (i % 3 === 0 ? 14 : 60) + (i % 4) * 2,
  completedMeals: 10 + ((i * 3) % 40),
  skippedMeals: i === 1 ? 1 : i % 5 === 0 ? 2 : 0,
  pausedDays: i === 3 ? 2 : 0,
  price: 1500 + i * 300,
  paymentMethod: ["UPI", "Card", "COD"][i % 3],
  adminNotes: i === 0 ? "Long-term customer — priority support" : undefined,
}));

/* ---------------------------------- payments ------------------------------------ */

export const adminPaymentsSeed: AdminPayment[] = Array.from({ length: 15 }, (_, i) => {
  const amount = 200 + i * 140;
  return {
    id: `apay${i + 1}`,
    transactionId: `TXN${String(700000 + i * 7331).padStart(8, "0")}`,
    orderId: i % 4 === 3 ? undefined : `ao${(i % 20) + 1}`,
    subscriptionId: i % 4 === 3 ? `as${(i % 10) + 1}` : undefined,
    customerName: custNames[i % custNames.length],
    providerName: providerNames[i % providerNames.length],
    amount,
    commission: Math.round(amount * 0.15),
    method: ["UPI", "Card", "COD", "Wallet"][i % 4],
    status: (["paid", "paid", "paid", "pending", "refunded", "failed"] as const)[i % 6],
    type: i % 4 === 3 ? "subscription" : "order",
    date: `2026-12-0${1 + (i % 6)}T${["10:20", "13:45", "19:05"][i % 3]}:00`,
    refundStatus: i % 6 === 4 ? "processed" : "none",
  };
});

/* ----------------------------------- payouts ------------------------------------ */

export const adminPayoutsSeed: AdminPayout[] = Array.from({ length: 10 }, (_, i) => {
  const gross = 40000 + i * 6500;
  const commission = Math.round(gross * 0.15);
  return {
    id: `po${i + 1}`,
    providerId: `ap${(i % 12) + 1}`,
    providerName: providerNames[i % providerNames.length],
    amount: gross,
    commission,
    netAmount: gross - commission,
    status: (["completed", "completed", "completed", "processing", "pending", "pending", "failed"] as const)[i % 7],
    period: `Nov ${1 + (i % 28)} – Nov ${5 + (i % 25)}, 2026`,
    periodStart: `2026-11-${String(1 + (i % 28)).padStart(2, "0")}`,
    periodEnd: `2026-11-${String(5 + (i % 25)).padStart(2, "0")}`,
    requestedDate: `2026-12-0${1 + (i % 5)}`,
    payoutDate: i % 7 === 0 || i % 7 === 1 || i % 7 === 2 ? `2026-12-0${2 + (i % 4)}` : undefined,
    method: "Bank transfer (HDFC ••4521)",
    grossAmount: gross,
    accountNumber: `HDFC ••${4521 + i * 111}`,
  };
});

/* ----------------------------------- reviews ------------------------------------ */

export const adminReviewsSeed: AdminReview[] = [
  { id: "ar1", customerName: "Priya Shah", providerName: "Aarti's Kitchen", foodItem: "Classic Gujarati Thali", rating: 5, text: "The rotli is always soft and the dal tastes like home.", date: "2026-12-04", status: "visible", reply: "Thank you Priya! 🙏" },
  { id: "ar2", customerName: "Rohan Mehta", providerName: "Punjabi Da Dhaba", foodItem: "Rajbhog Thali", rating: 4, text: "Very consistent quality. Generous portions.", date: "2026-12-03", status: "visible" },
  { id: "ar3", customerName: "Kavita Desai", providerName: "Gujarati Rasoi", foodItem: "Lunch Only plan", rating: 5, text: "Subscribed for a month, never missed a meal.", date: "2026-12-02", status: "visible" },
  { id: "ar4", customerName: "Vikram Singh", providerName: "Snack Box", foodItem: "Momos (8 pc)", rating: 2, text: "Momos arrived cold and the chutney was missing.", date: "2026-12-01", status: "visible" },
  { id: "ar5", customerName: "Anjali Rao", providerName: "Mughlai Nights", foodItem: "Butter Chicken + Naan", rating: 1, text: "Very spicy despite marking less spicy. Awful experience.", date: "2026-11-30", status: "hidden" },
  { id: "ar6", customerName: "Deepa Nair", providerName: "South Spice House", foodItem: "Masala Dosa", rating: 4, text: "Crispy dosa, good sambar. Delivery was on time.", date: "2026-11-29", status: "visible" },
  { id: "ar7", customerName: "Hiral Thakor", providerName: "Aarti's Kitchen", foodItem: "Methi Thepla", rating: 5, text: "Thepla with curd is my office lunch favourite.", date: "2026-11-28", status: "visible" },
  { id: "ar8", customerName: "Bhavesh Oza", providerName: "Green Bowl Salads", foodItem: "Quinoa Salad", rating: 3, text: "Healthy but portion is small for the price.", date: "2026-11-27", status: "visible" },
];

/* ---------------------------------- complaints ---------------------------------- */

export const adminComplaintsSeed: AdminComplaint[] = [
  { id: "cmp1", customerName: "Anjali Rao", providerName: "Mughlai Nights", from: "customer", category: "order_quality", description: "Food was extremely spicy despite 'less spicy' instruction. Asked for refund.", date: "2026-12-01", status: "open", priority: "high", assignedTo: "Support Team A", internalNotes: ["Contacted provider for explanation"] },
  { id: "cmp2", customerName: "Vikram Singh", providerName: "Snack Box", from: "customer", category: "late_delivery", description: "Order arrived 45 minutes after scheduled time.", date: "2026-11-30", status: "in_progress", priority: "medium", internalNotes: ["Rider verified — traffic delay"] },
  { id: "cmp3", customerName: "Healthy Tiffin Co", providerName: "—", from: "provider", category: "payment", description: "Payout for Nov 15-30 period is delayed by 5 days.", date: "2026-11-29", status: "open", priority: "high", assignedTo: "Finance Team", internalNotes: [] },
  { id: "cmp4", customerName: "Priya Shah", providerName: "Gujarati Rasoi", from: "customer", category: "other", description: "App showed wrong delivery address on order tracking.", date: "2026-11-28", status: "resolved", priority: "low", internalNotes: ["Fixed address sync bug"] },
  { id: "cmp5", customerName: "Continental Cafe", providerName: "—", from: "provider", category: "behavior", description: "Customer was abusive to delivery partner on Dec 1 order.", date: "2026-12-02", status: "in_progress", priority: "medium", internalNotes: [] },
];

/* ------------------------------------ offers ------------------------------------ */

export const adminOffersSeed: AdminOffer[] = [
  { id: "ao1", title: "Welcome Offer 20% Off", code: "WELCOME20", discountType: "percent", discountValue: 20, minOrder: 199, maxDiscount: 100, startDate: "2026-11-01", endDate: "2026-12-31", usageLimit: 5000, usedCount: 1240, status: "active" },
  { id: "ao2", title: "Weekend Feast", code: "FEAST20", discountType: "percent", discountValue: 20, minOrder: 299, startDate: "2026-12-05", endDate: "2026-12-07", usageLimit: 1000, usedCount: 340, status: "active" },
  { id: "ao3", title: "Flat ₹100 Off", code: "FLAT100", discountType: "flat", discountValue: 100, minOrder: 499, startDate: "2026-12-10", endDate: "2026-12-20", usageLimit: 500, usedCount: 0, status: "scheduled" },
  { id: "ao4", title: "Diwali Special", code: "DIWALI15", discountType: "percent", discountValue: 15, minOrder: 249, startDate: "2026-10-01", endDate: "2026-11-15", usageLimit: 3000, usedCount: 2980, status: "expired" },
  { id: "ao5", title: "Student Discount", code: "STUDENT15", discountType: "percent", discountValue: 15, minOrder: 149, startDate: "2026-09-01", endDate: "2026-12-31", usedCount: 890, status: "paused" },
];

/* -------------------------------- notifications --------------------------------- */

export const adminNotificationsSeed: AdminNotification[] = [
  { id: "an1", title: "Festive Menu Week", message: "Explore special festival thalis from top providers this week!", type: "announcement", audience: "all", createdAt: "2026-12-05", status: "sent" },
  { id: "an2", title: "Payout Schedule Update", message: "Payouts will now be processed every Friday instead of Monday.", type: "provider", audience: "providers", createdAt: "2026-12-03", status: "sent" },
  { id: "an3", title: "Scheduled Maintenance", message: "App will be under maintenance on Dec 15, 2-4 AM.", type: "system", audience: "all", createdAt: "2026-12-04", status: "scheduled" },
  { id: "an4", title: "New Provider Onboarding Tips", message: "Tips to get your first 10 orders faster.", type: "provider", audience: "providers", createdAt: "2026-12-02", status: "draft" },
  { id: "an5", title: "Loyalty Rewards Launch", message: "Earn points on every order — redeem for discounts!", type: "announcement", audience: "customers", createdAt: "2026-11-28", status: "sent" },
];

/* ---------------------------------- categories ---------------------------------- */

export const adminCategoriesSeed: AdminCategory[] = [
  { id: "cat1", name: "Gujarati Thali", description: "Traditional Gujarati thalis with rotli, shaak, dal and rice", image: img("photo-1567188040759-fb8a883dc6d8", 400), status: "active", providerCount: 42 },
  { id: "cat2", name: "North Indian", description: "Punjabi, Mughlai and Delhi-style home food", image: img("photo-1585937421612-70a008356fbe", 400), status: "active", providerCount: 28 },
  { id: "cat3", name: "South Indian", description: "Dosas, idlis, vadas and Chettinad specials", image: img("photo-1630384060421-cb4d845609af", 400), status: "active", providerCount: 19 },
  { id: "cat4", name: "Punjabi Food", description: "Buttered naan, chole, rajma and tandoori items", image: img("photo-1565557623262-b51c2513a641", 400), status: "active", providerCount: 15 },
  { id: "cat5", name: "Jain Food", description: "Strict no-onion-garlic Jain preparations", image: img("photo-1512058564366-18510be2db19", 400), status: "active", providerCount: 8 },
  { id: "cat6", name: "Healthy Meals", description: "Low-oil, protein-rich and diet-friendly meals", image: img("photo-1546069901-ba9599a7e63c", 400), status: "active", providerCount: 22 },
  { id: "cat7", name: "Snacks", description: "Evening snacks, chaats and quick bites", image: img("photo-1601050690597-df0568f70950", 400), status: "active", providerCount: 31 },
  { id: "cat8", name: "Beverages", description: "Fresh juices, chaas and detox drinks", image: img("photo-1623065422900-c649d2aadd2f", 400), status: "inactive", providerCount: 0 },
];

/* ---------------------------------- locations ----------------------------------- */

export const adminLocationsSeed: AdminLocation[] = [
  { id: "loc1", type: "state", name: "Gujarat", status: "active" },
  { id: "loc2", type: "city", name: "Ahmedabad", parent: "Gujarat", status: "active" },
  { id: "loc3", type: "city", name: "Gandhinagar", parent: "Gujarat", status: "active" },
  { id: "loc4", type: "city", name: "Surat", parent: "Gujarat", status: "inactive" },
  { id: "loc5", type: "area", name: "Satellite", parent: "Ahmedabad", status: "active" },
  { id: "loc6", type: "area", name: "Vastrapur", parent: "Ahmedabad", status: "active" },
  { id: "loc7", type: "area", name: "Maninagar", parent: "Ahmedabad", status: "active" },
  { id: "loc8", type: "area", name: "SG Highway", parent: "Ahmedabad", status: "active" },
  { id: "loc9", type: "area", name: "Thaltej", parent: "Ahmedabad", status: "active" },
  { id: "loc10", type: "area", name: "Navrangpura", parent: "Ahmedabad", status: "active" },
  { id: "loc11", type: "area", name: "Bopal", parent: "Ahmedabad", status: "active" },
  { id: "loc12", type: "area", name: "Naroda", parent: "Ahmedabad", status: "inactive" },
  { id: "loc13", type: "pincode", name: "380015", parent: "Satellite", status: "active" },
  { id: "loc14", type: "pincode", name: "380052", parent: "Vastrapur", status: "active" },
  { id: "loc15", type: "pincode", name: "380007", parent: "Maninagar", status: "active" },
];

/* --------------------------------- commissions --------------------------------- */

export const commissionRulesSeed: CommissionRule[] = [
  { id: "cr1", scope: "global", percent: 15, status: "active" },
  { id: "cr2", providerId: "ap1", providerName: "Aarti's Kitchen", scope: "provider", percent: 10, status: "active" },
  { id: "cr3", providerId: "ap2", providerName: "Punjabi Da Dhaba", scope: "provider", percent: 12, status: "active" },
  { id: "cr4", scope: "category", category: "Jain Food", percent: 12, status: "active" },
  { id: "cr5", providerId: "ap5", providerName: "Gujarati Rasoi", scope: "provider", percent: 15, status: "inactive" },
];

export const commissionHistorySeed: { id: string; orderNumber: string; providerName: string; amount: number; percent: number; date: string }[] = Array.from({ length: 10 }, (_, i) => ({
  id: `ch${i + 1}`,
  orderNumber: `TW-${2000 + i}`,
  providerName: providerNames[i % providerNames.length],
  amount: 300 + i * 90,
  percent: i === 0 || i === 1 ? 10 : i === 2 || i === 3 ? 12 : 15,
  date: `2026-12-0${1 + (i % 5)}`,
}));

/* -------------------------------- administrators -------------------------------- */

export const adminUsersSeed: AdminUser[] = [
  { id: "au1", name: "Aarav Patel", email: "aarav@tiffinwala.com", role: "super_admin", permissions: ["All access"], status: "active", lastLogin: "2026-12-06T09:00:00" },
  { id: "au2", name: "Neha Gupta", email: "neha@tiffinwala.com", role: "admin", permissions: ["Customers", "Orders", "Complaints"], status: "active", lastLogin: "2026-12-05T18:30:00" },
  { id: "au3", name: "Karan Shah", email: "karan@tiffinwala.com", role: "support", permissions: ["Complaints", "Reviews", "Notifications"], status: "active", lastLogin: "2026-12-06T08:15:00" },
  { id: "au4", name: "Isha Raval", email: "isha@tiffinwala.com", role: "finance", permissions: ["Payments", "Payouts", "Commissions", "Reports"], status: "active", lastLogin: "2026-12-04T11:00:00" },
  { id: "au5", name: "Dev Joshi", email: "dev@tiffinwala.com", role: "support", permissions: ["Complaints"], status: "deactivated", lastLogin: "2026-10-12T14:00:00" },
];

/* ----------------------------------- content ------------------------------------ */

export const contentSectionsSeed: ContentSection[] = [
  { id: "cs1", title: "Homepage Hero Banner", type: "hero", content: "Homemade tiffin from local kitchens, delivered daily across Ahmedabad.", status: "published", updatedAt: "2026-12-01" },
  { id: "cs2", title: "Festive Week Promo Banner", type: "banner", content: "Special Diwali thalis — up to 20% off this weekend", status: "published", updatedAt: "2026-12-05" },
  { id: "cs3", title: "Featured Providers", type: "featured_providers", content: "Aarti's Kitchen, Punjabi Da Dhaba, Gujarati Rasoi", status: "published", updatedAt: "2026-12-02" },
  { id: "cs4", title: "Featured Categories", type: "featured_categories", content: "Gujarati Thali, Healthy Meals, South Indian", status: "published", updatedAt: "2026-12-02" },
  { id: "cs5", title: "About Us Page", type: "static_page", content: "TiffinWala connects home cooks with food lovers across Ahmedabad...", status: "published", updatedAt: "2026-11-20" },
  { id: "cs6", title: "Contact Page", type: "static_page", content: "Reach us at support@tiffinwala.com or +91 98765 43210", status: "draft", updatedAt: "2026-12-03" },
  { id: "cs7", title: "FAQ — Ordering", type: "faq", content: "Q: How do I order? A: Browse providers, add meals to cart, and checkout.", status: "published", updatedAt: "2026-11-15" },
];

/* ------------------------------------ support ----------------------------------- */

export const adminSupportTicketsSeed: SupportTicket[] = [
  { id: "tkt1", subject: "Cannot update payout bank details", category: "Payments", status: "in_progress", createdAt: "2026-12-05", lastUpdate: "2026-12-05" },
  { id: "tkt2", subject: "Order TW-1042 missing item", category: "Orders", status: "resolved", createdAt: "2026-12-03", lastUpdate: "2026-12-04" },
  { id: "tkt3", subject: "How to change subscription plan?", category: "General", status: "open", createdAt: "2026-12-06", lastUpdate: "2026-12-06" },
];

/* ------------------------------------ helpers ----------------------------------- */

export const getAdminCustomer = (id: string) => adminCustomersSeed.find((c) => c.id === id);
export const getAdminProvider = (id: string) => adminProvidersSeed.find((p) => p.id === id);
export const getAdminOrder = (id: string) => adminOrdersSeed.find((o) => o.id === id);
export const getAdminSubscription = (id: string) => adminSubscriptionsSeed.find((s) => s.id === id);
export const getAdminPayment = (id: string) => adminPaymentsSeed.find((p) => p.id === id);
export const getAdminPayout = (id: string) => adminPayoutsSeed.find((p) => p.id === id);
export const getAdminComplaint = (id: string) => adminComplaintsSeed.find((c) => c.id === id);
export const getAdminReview = (id: string) => adminReviewsSeed.find((r) => r.id === id);
export const getAdminOffer = (id: string) => adminOffersSeed.find((o) => o.id === id);
export const getAdminNotification = (id: string) => adminNotificationsSeed.find((n) => n.id === id);
export const getAdminCategory = (id: string) => adminCategoriesSeed.find((c) => c.id === id);
export const getAdminLocation = (id: string) => adminLocationsSeed.find((l) => l.id === id);
export const getAdminUser = (id: string) => adminUsersSeed.find((u) => u.id === id);
export const getContentSection = (id: string) => contentSectionsSeed.find((c) => c.id === id);
export const getProviderApplication = (id: string) => providerApplicationsSeed.find((a) => a.id === id);
