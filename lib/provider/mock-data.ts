import type {
  AvailabilityConfig,
  ChartPoint,
  DailyMenuEntry,
  Payout,
  ProviderCustomer,
  ProviderFoodItem,
  ProviderNotification,
  ProviderOffer,
  ProviderOrder,
  ProviderPayment,
  ProviderPlan,
  ProviderReview,
  ProviderSubscription,
  ServiceArea,
  SupportTicket,
  TimingsConfig,
  VerificationDoc,
  WeeklyMenuEntry,
} from "@/types/provider";
import type { BusinessProfile } from "@/types/provider";

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const d = (offset: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - offset);
  return dt.toISOString().slice(0, 10);
};
const dISO = (offset: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + offset);
  return dt.toISOString().slice(0, 10);
};

/* ---------------------------------- profile ---------------------------------- */

export const providerProfile: BusinessProfile = {
  id: "biz1",
  ownerName: "Aarti Patel",
  businessName: "Aarti's Kitchen",
  email: "aarti.kitchen@example.com",
  phone: "+91 98250 12345",
  businessType: "home_kitchen",
  description:
    "Homestyle Gujarati thalis cooked fresh every morning in my Satellite home kitchen. Rotli pressed daily, dal simmered for hours, and every thali ends on a sweet note.",
  address: "B-204, Sunshine Heights, Near ORN Hotel",
  city: "Ahmedabad",
  state: "Gujarat",
  pincode: "380015",
  foodCategories: ["Gujarati", "Jain", "Snacks"],
  cuisines: ["Gujarati", "Rajasthani"],
  isVerified: true,
};

export const serviceAreasSeed: ServiceArea[] = [
  { id: "sa1", name: "Satellite", deliveryAvailable: true, deliveryCharge: 20, minOrder: 99 },
  { id: "sa2", name: "Vastrapur", deliveryAvailable: true, deliveryCharge: 25, minOrder: 99 },
  { id: "sa3", name: "Thaltej", deliveryAvailable: true, deliveryCharge: 30, minOrder: 149 },
  { id: "sa4", name: "Jodhpur", deliveryAvailable: true, deliveryCharge: 25, minOrder: 99 },
  { id: "sa5", name: "Bopal", deliveryAvailable: false, deliveryCharge: 0, minOrder: 99 },
];

export const timingsSeed: TimingsConfig = {
  prepTimeMinutes: 30,
  holidays: ["2026-12-25", "2026-01-26"],
  weekly: [
    { day: "Monday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Tuesday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Wednesday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Thursday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Friday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Saturday", open: true, lunchStart: "11:30", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:30" },
    { day: "Sunday", open: true, lunchStart: "12:00", lunchEnd: "15:00", dinnerStart: "19:00", dinnerEnd: "21:00" },
  ],
};

export const availabilitySeed: AvailabilityConfig = {
  isOpen: true,
  ordersPaused: false,
  unavailableDates: [dISO(3)],
  lunchAvailable: true,
  dinnerAvailable: true,
  maxOrdersPerDay: 60,
  maxOrdersPerSlot: 20,
};

/* ---------------------------------- menu items --------------------------------- */

export const providerMenuSeed: ProviderFoodItem[] = [
  { id: "m1", name: "Classic Gujarati Thali", description: "Rotli, dal, shaak, rice, salad, papad & sweet", price: 149, image: img("photo-1585937421612-70a008356fbe"), category: "Thali", foodType: "veg", ingredients: ["Rotli", "Arhar dal", "Shaak", "Jeera rice", "Kachumber", "Papad", "Shreekhand"], prepTimeMinutes: 30, availableLunch: true, availableDinner: true, isAvailable: true, isPopular: true },
  { id: "m2", name: "Rajbhog Thali", description: "Premium thali with fafda, jalebi & extra sweets", price: 179, image: img("photo-1601050690597-df0568f70950"), category: "Thali", foodType: "veg", ingredients: ["Rotli", "Dal", "Shaak", "Fafda", "Jalebi", "Shreekhand"], prepTimeMinutes: 35, availableLunch: true, availableDinner: true, isAvailable: true, isPopular: true },
  { id: "m3", name: "Kathiyawadi Thali", description: "Spicy kadhi, bajra rotla & relishes", price: 129, image: img("photo-1631452180519-c014fe946bc7"), category: "Thali", foodType: "veg", ingredients: ["Kadhi", "Bajra rotla", "Ringan no olo", "Chutneys"], prepTimeMinutes: 25, availableLunch: true, availableDinner: false, isAvailable: true },
  { id: "m4", name: "Ghari Thali (Mini)", description: "Light thali for light eaters", price: 99, image: img("photo-1546833999-b9f581a1996d"), category: "Thali", foodType: "veg", ingredients: ["Rotli", "Dal", "Shaak", "Rice"], prepTimeMinutes: 20, availableLunch: true, availableDinner: true, isAvailable: true },
  { id: "m5", name: "Rajma Chawal", description: "Kashmiri rajma with jeera rice", price: 119, image: img("photo-1547592180-85f173990554"), category: "Curry", foodType: "veg", ingredients: ["Rajma", "Jeera rice", "Onion-tomato gravy"], prepTimeMinutes: 30, availableLunch: true, availableDinner: true, isAvailable: true, isPopular: true },
  { id: "m6", name: "Palak Paneer + Roti", description: "Spinach curry with 3 rotis", price: 139, image: img("photo-1567188040759-fb8a883dc6d9"), category: "Curry", foodType: "veg", ingredients: ["Palak", "Paneer", "Roti"], prepTimeMinutes: 30, availableLunch: true, availableDinner: true, isAvailable: true },
  { id: "m7", name: "Aloo Gobi + Roti", description: "Home-style dry curry", price: 109, image: img("photo-1512058564366-18510be2db19"), category: "Curry", foodType: "veg", ingredients: ["Aloo", "Gobi", "Roti"], prepTimeMinutes: 25, availableLunch: true, availableDinner: false, isAvailable: true },
  { id: "m8", name: "Dal Tadka + Rice", description: "Comfort food classic", price: 99, image: img("photo-1547595628-c61a29f496f0"), category: "Curry", foodType: "veg", ingredients: ["Arhar dal", "Jeera rice", "Ghee tadka"], prepTimeMinutes: 20, availableLunch: true, availableDinner: true, isAvailable: true },
  { id: "m9", name: "Khichdi", description: "Moong dal khichdi with ghee", price: 89, image: img("photo-1512058564366-18510be2db19"), category: "Rice", foodType: "veg", ingredients: ["Moong dal", "Rice", "Ghee", "Turmeric"], prepTimeMinutes: 25, availableLunch: true, availableDinner: true, isAvailable: true, isPopular: true },
  { id: "m10", name: "Methi Thepla + Curd", description: "Fenugreek flatbreads with fresh curd", price: 99, image: img("photo-1585937421612-70a008356fbe"), category: "Snacks", foodType: "veg", ingredients: ["Thepla", "Curd"], prepTimeMinutes: 20, availableLunch: false, availableDinner: true, isAvailable: true },
  { id: "m11", name: "Dhokla Plate", description: "Steamed gram-flour cakes with chutney", price: 79, image: img("photo-1601050690597-df0568f70950"), category: "Snacks", foodType: "veg", ingredients: ["Besan", "Curd", "Mustard tempering", "Chutney"], prepTimeMinutes: 30, availableLunch: false, availableDinner: false, isAvailable: false },
  { id: "m12", name: "Ghevar", description: "Saffron ghevar soaked in rabri", price: 149, image: img("photo-1567620905732-2d1ec7ab7445"), category: "Dessert", foodType: "veg", ingredients: ["Maida", "Ghee", "Saffron", "Rabri"], prepTimeMinutes: 45, availableLunch: false, availableDinner: true, isAvailable: true },
  { id: "m13", name: "Jain Dal + Rotli", description: "No onion-garlic dal with rotli & shaak", price: 109, image: img("photo-1547595628-c61a29f496f0"), category: "Thali", foodType: "jain", ingredients: ["Arhar dal", "Rotli", "Jain shaak"], prepTimeMinutes: 25, availableLunch: true, availableDinner: true, isAvailable: true },
  { id: "m14", name: "Veg Pulao", description: "Fragrant vegetable rice with fried onions", price: 129, image: img("photo-1512621776951-a57141f2eefd"), category: "Rice", foodType: "veg", ingredients: ["Basmati rice", "Mixed vegetables", "Fried onions"], prepTimeMinutes: 30, availableLunch: true, availableDinner: true, isAvailable: true },
];

/* ----------------------------------- orders ----------------------------------- */

const custNames = ["Priya Shah", "Rohan Mehta", "Kavita Desai", "Vikram Singh", "Anjali Rao", "Deepa Nair", "Hiral Thakor", "Bhavesh Oza", "Zoya Merchant", "Farhan Ali"];
const areas = ["Satellite", "Vastrapur", "Thaltej", "Jodhpur", "Bopal"];

const statuses: ProviderOrder["status"][] = ["new", "accepted", "preparing", "ready", "out_for_delivery", "delivered", "delivered", "delivered", "cancelled", "delivered"];

const itemsFor = (i: number): ProviderOrder["items"] => {
  const pool = providerMenuSeed;
  const count = 1 + (i % 3);
  const chosen = [pool[i % pool.length], pool[(i + 4) % pool.length], pool[(i + 7) % pool.length]].slice(0, count);
  return chosen.map((m, j) => ({
    id: `oi-${i}-${j}`,
    foodId: m.id,
    name: m.name,
    price: m.price,
    quantity: 1 + ((i + j) % 3),
    image: m.image,
  }));
};

export const providerOrdersSeed: ProviderOrder[] = Array.from({ length: 18 }, (_, i) => {
  const items = itemsFor(i);
  const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
  const fulfillment = i % 3 === 0 ? "pickup" : "delivery";
  const status = statuses[i % statuses.length];
  const dayOffset = i < 5 ? 0 : i < 10 ? 1 : i < 14 ? 2 : 3 + (i % 4);
  return {
    id: `po${i + 1}`,
    orderNumber: `TW-${1040 + i}`,
    customerId: `c${(i % 10) + 1}`,
    customerName: custNames[i % custNames.length],
    customerPhone: `98${String(70000000 + i * 137913).slice(0, 8)}`,
    items,
    subtotal,
    deliveryFee: fulfillment === "delivery" ? 20 + (i % 3) * 5 : 0,
    tax: Math.round(subtotal * 0.05),
    total: subtotal + (fulfillment === "delivery" ? 20 + (i % 3) * 5 : 0) + Math.round(subtotal * 0.05),
    fulfillment,
    address: fulfillment === "delivery" ? `${201 + i}, Sunshine Heights, ${areas[i % areas.length]}, Ahmedabad 380015` : undefined,
    scheduledDate: dayOffset === 0 ? d(0) : dISO(dayOffset - 1),
    scheduledTime: ["12:00 PM", "12:30 PM", "01:00 PM", "07:00 PM"][i % 4],
    slot: ["Lunch", "Lunch", "Dinner"][i % 3],
    paymentMethod: ["UPI", "Card", "COD"][i % 3],
    paymentStatus: status === "cancelled" ? "refunded" : "paid",
    status,
    specialInstructions: i % 5 === 0 ? "Less spicy please" : undefined,
    placedAt: `${d(dayOffset)}T${["10:15", "11:02", "18:40", "19:22"][i % 4]}:00`,
    assignedDelivery: fulfillment === "delivery" ? ["Ramesh (TW-01)", "Suresh (TW-02)", "Unassigned"][i % 3] : undefined,
  };
});

/* ---------------------------------- customers --------------------------------- */

export const providerCustomersSeed: ProviderCustomer[] = Array.from({ length: 12 }, (_, i) => ({
  id: `c${i + 1}`,
  name: custNames[i % custNames.length],
  phone: `98${String(70000000 + i * 7919).slice(0, 8)}`,
  email: i % 2 === 0 ? `${custNames[i % custNames.length].split(" ")[0].toLowerCase()}@example.com` : undefined,
  area: areas[i % areas.length],
  totalOrders: 3 + ((i * 7) % 25),
  totalSpent: 1200 + ((i * 613) % 9000),
  activeSubscriptions: i % 4 === 0 ? 1 : 0,
  lastOrderDate: d(i % 10),
  notes: i === 0 ? "Prefers less spicy food. Always orders thali." : undefined,
  addresses: [
    { label: "Home", address: `${201 + i}, Sunshine Heights, ${areas[i % areas.length]}, Ahmedabad 380015` },
    ...(i % 3 === 0 ? [{ label: "Office", address: `WeWork CG Road, Ahmedabad 380009` }] : []),
  ],
}));

/* -------------------------------- subscriptions -------------------------------- */

export const providerPlansSeed: ProviderPlan[] = [
  { id: "pp1", name: "Lunch Only", description: "One wholesome Gujarati lunch, Monday to Saturday", duration: "monthly", durationDays: 30, mealsPerDay: 1, totalMeals: 24, mealTypes: ["lunch"], price: 2616, includedServices: ["Rotli + shaak + dal", "Salad & papad", "Free delivery"], skipMealPolicy: "Skip up to 2 meals/week with 12h notice", pausePolicy: "Pause up to 7 days/month", fulfillment: ["delivery", "pickup"], isActive: true },
  { id: "pp2", name: "Lunch + Snack", description: "Lunch plus evening snack", duration: "monthly", durationDays: 30, mealsPerDay: 2, totalMeals: 48, mealTypes: ["lunch"], price: 3816, includedServices: ["Lunch thali", "Evening snack", "Free delivery"], skipMealPolicy: "Skip any meal with 12h notice", pausePolicy: "Pause up to 7 days/month", fulfillment: ["delivery", "pickup"], isActive: true },
  { id: "pp3", name: "Full Day", description: "Lunch, snack and dinner covered", duration: "monthly", durationDays: 30, mealsPerDay: 3, totalMeals: 72, mealTypes: ["lunch", "dinner"], price: 5496, includedServices: ["All meals covered", "Weekend treats", "Priority delivery"], skipMealPolicy: "Skip any meal with 6h notice", pausePolicy: "Pause up to 14 days/month", fulfillment: ["delivery"], isActive: true },
  { id: "pp4", name: "Weekend Special", description: "Sat-Sun festive thali", duration: "weekly", durationDays: 7, mealsPerDay: 1, totalMeals: 4, mealTypes: ["lunch"], price: 596, includedServices: ["Festive thali", "Sweet included"], skipMealPolicy: "No skips on weekends", pausePolicy: "Pause anytime", fulfillment: ["pickup"], isActive: false },
];

export const providerSubsSeed: ProviderSubscription[] = [
  { id: "ps1", planId: "pp1", planName: "Lunch Only", customerId: "c1", customerName: "Priya Shah", customerPhone: "9876500001", startDate: "2026-11-10", endDate: "2026-12-10", mealsPerDay: 1, daysPerWeek: 6, pricePerMeal: 109, status: "active", skippedDates: [d(2)], pausedDates: [], fulfillment: "delivery", nextDelivery: dISO(1) },
  { id: "ps2", planId: "pp3", planName: "Full Day", customerId: "c2", customerName: "Rohan Mehta", customerPhone: "9876500002", startDate: "2026-11-15", endDate: "2026-12-15", mealsPerDay: 3, daysPerWeek: 6, pricePerMeal: 229, status: "active", skippedDates: [], pausedDates: [], fulfillment: "delivery", nextDelivery: dISO(1) },
  { id: "ps3", planId: "pp1", planName: "Lunch Only", customerId: "c3", customerName: "Kavita Desai", customerPhone: "9876500003", startDate: "2026-12-01", endDate: "2027-01-01", mealsPerDay: 1, daysPerWeek: 6, pricePerMeal: 109, status: "active", skippedDates: [], pausedDates: [], fulfillment: "pickup", nextDelivery: dISO(1) },
  { id: "ps4", planId: "pp2", planName: "Lunch + Snack", customerId: "c4", customerName: "Vikram Singh", customerPhone: "9876500004", startDate: "2026-10-20", endDate: "2026-11-20", mealsPerDay: 2, daysPerWeek: 6, pricePerMeal: 159, status: "paused", skippedDates: [], pausedDates: [d(1), d(0), dISO(1)], fulfillment: "delivery" },
  { id: "ps5", planId: "pp1", planName: "Lunch Only", customerId: "c5", customerName: "Anjali Rao", customerPhone: "9876500005", startDate: "2026-09-01", endDate: "2026-10-01", mealsPerDay: 1, daysPerWeek: 6, pricePerMeal: 109, status: "expired", skippedDates: [], pausedDates: [], fulfillment: "delivery" },
  { id: "ps6", planId: "pp3", planName: "Full Day", customerId: "c6", customerName: "Deepa Nair", customerPhone: "9876500006", startDate: "2026-12-05", endDate: "2027-01-05", mealsPerDay: 3, daysPerWeek: 6, pricePerMeal: 229, status: "pending", skippedDates: [], pausedDates: [], fulfillment: "delivery", nextDelivery: dISO(2) },
];

/* ---------------------------------- payments ----------------------------------- */

export const providerPaymentsSeed: ProviderPayment[] = Array.from({ length: 14 }, (_, i) => ({
  id: `pay${i + 1}`,
  transactionId: `TXN${String(900000 + i * 137).padStart(8, "0")}`,
  orderId: i % 3 === 2 ? undefined : `po${(i % 18) + 1}`,
  subscriptionId: i % 3 === 2 ? `ps${(i % 6) + 1}` : undefined,
  customerName: custNames[i % custNames.length],
  amount: i % 3 === 2 ? 2616 + i * 400 : 200 + i * 60,
  method: ["UPI", "Card", "COD", "Wallet"][i % 4],
  status: (["paid", "paid", "paid", "pending", "refunded"] as const)[i % 5],
  type: i % 3 === 2 ? "subscription" : "order",
  date: `${d(i)}T${["10:20", "13:45", "19:05"][i % 3]}:00`,
}));

export const payoutsSeed: Payout[] = [
  { id: "po1", amount: 48250, status: "completed", period: "Nov 1 – Nov 30, 2026", date: "2026-12-01", method: "Bank transfer (HDFC ••4521)" },
  { id: "po2", amount: 31580, status: "completed", period: "Oct 1 – Oct 31, 2026", date: "2026-11-01", method: "Bank transfer (HDFC ••4521)" },
  { id: "po3", amount: 22940, status: "completed", period: "Sep 1 – Sep 30, 2026", date: "2026-10-01", method: "Bank transfer (HDFC ••4521)" },
  { id: "po4", amount: 52810, status: "processing", period: "Dec 1 – Dec 31, 2026", date: "2027-01-01", method: "Bank transfer (HDFC ••4521)" },
];

/* ----------------------------------- reviews ----------------------------------- */

export const providerReviewsSeed: ProviderReview[] = [
  { id: "rv1", customerName: "Priya Shah", rating: 5, date: d(2), foodItem: "Classic Gujarati Thali", text: "The rotli is always soft and the dal tastes like home. Best Gujarati tiffin in Satellite!", reply: "Thank you Priya! Your kind words keep me cooking. 🙏" },
  { id: "rv2", customerName: "Rohan Mehta", rating: 4, date: d(5), foodItem: "Rajbhog Thali", text: "Very consistent quality. Portion sizes are generous for the price." },
  { id: "rv3", customerName: "Kavita Desai", rating: 5, date: d(9), foodItem: "Lunch Only plan", text: "Subscribed for a month and never missed a single meal. Highly recommended." },
  { id: "rv4", customerName: "Vikram Singh", rating: 5, date: d(12), foodItem: "Khichdi", text: "Khichdi is perfectly tempered. Comfort food at its best." },
  { id: "rv5", customerName: "Anjali Rao", rating: 3, date: d(15), foodItem: "Aloo Gobi + Roti", text: "Food was good but delivery was 15 min late today." },
  { id: "rv6", customerName: "Deepa Nair", rating: 4, date: d(18), foodItem: "Palak Paneer + Roti", text: "Paneer was fresh and the rotis were warm. Would order again." },
  { id: "rv7", customerName: "Hiral Thakor", rating: 5, date: d(21), foodItem: "Methi Thepla + Curd", text: "Thepla with curd is my new office lunch favourite." },
  { id: "rv8", customerName: "Bhavesh Oza", rating: 4, date: d(25), foodItem: "Classic Gujarati Thali", text: "Good food, reasonable prices. Delivery partners are polite." },
];

/* ----------------------------------- offers ------------------------------------ */

export const providerOffersSeed: ProviderOffer[] = [
  { id: "of1", title: "Weekend Feast 20% Off", description: "20% off all thalis on Saturday & Sunday", discountType: "percent", discountValue: 20, minOrder: 199, startDate: dISO(-3), endDate: dISO(4), status: "active", code: "FEAST20" },
  { id: "of2", title: "First Order ₹50 Off", description: "Flat ₹50 off your first order above ₹199", discountType: "flat", discountValue: 50, minOrder: 199, startDate: dISO(-10), endDate: dISO(-1), status: "expired", code: "WELCOME50" },
  { id: "of3", title: "Diwali Special Thali", description: "Festive thali at special price", discountType: "percent", discountValue: 15, minOrder: 149, startDate: dISO(7), endDate: dISO(14), status: "scheduled" },
  { id: "of4", title: "Student Discount", description: "15% off for students with ID", discountType: "percent", discountValue: 15, startDate: dISO(-20), endDate: dISO(10), status: "active" },
];

/* -------------------------------- notifications -------------------------------- */

export const providerNotificationsSeed: ProviderNotification[] = [
  { id: "pn1", type: "order", title: "New order #TW-1055", body: "Priya Shah ordered 2 items for lunch tomorrow.", createdAt: `${d(0)}T09:12:00`, read: false, link: "/provider/orders/po15" },
  { id: "pn2", type: "order", title: "Order #TW-1052 ready", body: "Pickup order is ready for customer.", createdAt: `${d(0)}T08:45:00`, read: false, link: "/provider/pickup" },
  { id: "pn3", type: "subscription", title: "New subscription", body: "Deepa Nair subscribed to Full Day plan.", createdAt: `${d(1)}T19:30:00`, read: false, link: "/provider/subscriptions" },
  { id: "pn4", type: "payment", title: "Payout processed", body: "₹48,250 paid to your bank account.", createdAt: `${d(1)}T10:00:00`, read: true, link: "/provider/earnings" },
  { id: "pn5", type: "review", title: "New 5-star review", body: "Priya Shah reviewed Classic Gujarati Thali.", createdAt: `${d(2)}T14:20:00`, read: true, link: "/provider/reviews" },
  { id: "pn6", type: "system", title: "Menu reminder", body: "Publish tomorrow's daily menu before 8 PM.", createdAt: `${d(2)}T18:00:00`, read: true, link: "/provider/daily-menu" },
];

/* ------------------------------------ charts ------------------------------------ */

export const weeklyOrdersSeed: ChartPoint[] = [
  { label: "Mon", value: 42 }, { label: "Tue", value: 48 }, { label: "Wed", value: 51 },
  { label: "Thu", value: 47 }, { label: "Fri", value: 55 }, { label: "Sat", value: 62 }, { label: "Sun", value: 38 },
];

export const weeklyRevenueSeed: ChartPoint[] = [
  { label: "Mon", value: 6850 }, { label: "Tue", value: 7420 }, { label: "Wed", value: 7980 },
  { label: "Thu", value: 7640 }, { label: "Fri", value: 8900 }, { label: "Sat", value: 10250 }, { label: "Sun", value: 5410 },
];

export const monthlyRevenueSeed: ChartPoint[] = [
  { label: "Jul", value: 1.9 }, { label: "Aug", value: 2.1 }, { label: "Sep", value: 2.4 },
  { label: "Oct", value: 2.8 }, { label: "Nov", value: 3.2 }, { label: "Dec", value: 3.6 },
];

export const customerGrowthSeed: ChartPoint[] = [
  { label: "Jul", value: 68 }, { label: "Aug", value: 84 }, { label: "Sep", value: 102 },
  { label: "Oct", value: 121 }, { label: "Nov", value: 143 }, { label: "Dec", value: 168 },
];

/* ------------------------------- daily / weekly menu --------------------------- */

export const dailyMenuSeed: DailyMenuEntry[] = Array.from({ length: 7 }, (_, i) => {
  const date = dISO(i);
  return {
    date,
    lunchItemIds: ["m1", "m5", "m6", "m9", "m14"],
    dinnerItemIds: ["m4", "m8", "m10", "m12"],
    lunchAvailable: true,
    dinnerAvailable: i !== 6, // Sunday no dinner
    published: i <= 2,
  };
});

export const weeklyMenuSeed: WeeklyMenuEntry[] = [
  { day: "Monday", lunchItemIds: ["m1", "m5", "m9"], dinnerItemIds: ["m4", "m10"] },
  { day: "Tuesday", lunchItemIds: ["m2", "m6"], dinnerItemIds: ["m8", "m12"] },
  { day: "Wednesday", lunchItemIds: ["m3", "m7", "m14"], dinnerItemIds: ["m9", "m10"] },
  { day: "Thursday", lunchItemIds: ["m1", "m5", "m13"], dinnerItemIds: ["m4"] },
  { day: "Friday", lunchItemIds: ["m2", "m6", "m14"], dinnerItemIds: ["m10", "m12"] },
  { day: "Saturday", lunchItemIds: ["m1", "m2", "m9"], dinnerItemIds: ["m4", "m8"] },
  { day: "Sunday", lunchItemIds: ["m3", "m7"], dinnerItemIds: [] },
];

/* --------------------------------- verification -------------------------------- */

export const verificationDocsSeed: VerificationDoc[] = [
  { id: "vd1", name: "FSSAI License", description: "Food Safety and Standards Authority of India license", required: true, uploaded: true, fileName: "fssai-license.pdf" },
  { id: "vd2", name: "Aadhaar Card", description: "Owner's Aadhaar for identity verification", required: true, uploaded: true, fileName: "aadhaar.pdf" },
  { id: "vd3", name: "Address Proof", description: "Utility bill or rental agreement for business address", required: true, uploaded: true, fileName: "address-proof.pdf" },
  { id: "vd4", name: "Kitchen Photos", description: "Clear photos of your kitchen workspace", required: false, uploaded: false },
  { id: "vd5", name: "Menu Card", description: "Photo or PDF of your weekly menu", required: false, uploaded: false },
];

export const verificationStatus = {
  status: "verified" as "verified" | "pending" | "rejected" | "unsubmitted",
  submittedAt: "2026-10-15",
  verifiedAt: "2026-10-18",
  rejectionReason: null as string | null,
};

/* ---------------------------------- support ------------------------------------ */

export const supportTicketsSeed: SupportTicket[] = [
  { id: "st1", subject: "Delivery partner no-show on Dec 3", category: "Delivery", status: "resolved", createdAt: d(10), lastUpdate: d(8) },
  { id: "st2", subject: "Update bank account for payouts", category: "Payments", status: "in_progress", createdAt: d(3), lastUpdate: d(1) },
  { id: "st3", subject: "Question about commission rates", category: "General", status: "open", createdAt: d(0), lastUpdate: d(0) },
];

/* ------------------------------------ lookups ----------------------------------- */

export const getProviderOrder = (id: string) => providerOrdersSeed.find((o) => o.id === id);
export const getProviderCustomer = (id: string) => providerCustomersSeed.find((c) => c.id === id);
export const getProviderPlan = (id: string) => providerPlansSeed.find((p) => p.id === id);
export const getProviderSubscription = (id: string) => providerSubsSeed.find((s) => s.id === id);
export const getMenuItem = (id: string) => providerMenuSeed.find((m) => m.id === id);
export const getProviderSubByCustomer = (customerId: string) =>
  providerSubsSeed.filter((s) => s.customerId === customerId);
export const getProviderOrdersByCustomer = (customerId: string) =>
  providerOrdersSeed.filter((o) => o.customerId === customerId);
export const getPaymentsByCustomer = (name: string) =>
  providerPaymentsSeed.filter((p) => p.customerName === name);
