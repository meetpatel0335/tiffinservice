import type {
  AppNotification,
  FoodCategory,
  FoodItem,
  MenuItem,
  MenuSection,
  Order,
  Subscription,
  SubscriptionPlan,
  Testimonial,
  TiffinProvider,
} from "@/types";

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/* ---------------------------------- helpers ---------------------------------- */

let itemSeq = 0;
const mi = (
  name: string,
  description: string,
  price: number,
  imageId: string,
  vegType: MenuItem["vegType"] = "veg",
  isPopular = false
): MenuItem => ({
  id: `mi-${++itemSeq}`,
  name,
  description,
  price,
  image: img(imageId),
  vegType,
  isPopular,
});

const section = (title: string, subtitle: string, items: MenuItem[]): MenuSection => ({
  id: title.toLowerCase().replace(/\s+/g, "-"),
  title,
  subtitle,
  items,
});

const plan = (
  name: string,
  description: string,
  mealsPerDay: number,
  daysPerWeek: number,
  pricePerMeal: number,
  features: string[],
  popular = false
): SubscriptionPlan => ({
  id: `plan-${name.toLowerCase().replace(/\s+/g, "-")}`,
  name,
  description,
  mealsPerDay,
  daysPerWeek,
  pricePerMeal,
  features,
  popular,
});

/* --------------------------------- providers --------------------------------- */

const gujaratiThali = section("Gujarati Thali", "Rotli, shaak, dal, rice & more", [
  mi("Classic Gujarati Thali", "Rotli, dal, shaak, rice, salad, papad & sweet", 149, "photo-1585937421612-70a008356fbe", "veg", true),
  mi("Kathiyawadi Thali", "Spicy kadhi, bajra rotla, ringan no olo & chutneys", 129, "photo-1631452180519-c014fe946bc7"),
  mi("Rajbhog Thali", "Premium thali with shrikhand, fafda & jalebi", 179, "photo-1601050690597-df0568f70950", "veg", true),
  mi("Ghari Thali (Mini)", "Light thali for light eaters", 99, "photo-1546833999-b9f581a1996d"),
]);

const northIndian = section("North Indian", "Butter chicken, dal makhani & more", [
  mi("Butter Chicken + Naan", "Creamy tomato gravy with 2 butter naans", 199, "photo-1585937421612-70a008356fbe", "non-veg", true),
  mi("Dal Makhani + Roti", "Slow-cooked black dal with butter", 149, "photo-1546833999-b9f581a1996d"),
  mi("Paneer Butter Masala", "Cottage cheese in rich gravy", 169, "photo-1631452180519-c014fe946bc7", "veg", true),
  mi("Chole Bhature", "Amritsari chole with fluffy bhature", 139, "photo-1565557623262-b51c2513a641"),
]);

const southIndian = section("South Indian", "Dosa, idli & sambar", [
  mi("Masala Dosa", "Crispy dosa with potato filling & sambar", 119, "photo-1630383249896-424e482df921", "veg", true),
  mi("Idli Sambar", "Steamed idlis with hot sambar & chutney", 89, "photo-1589302168068-964664d93dc0"),
  mi("Pongal", "Pepper-jeera pongal with coconut chutney", 99, "photo-1512058564366-18510be2db19"),
]);

const snacksSection = section("Snacks & Street Food", "Evening favourites", [
  mi("Dhokla Plate", "Steamed gram-flour cakes with chutney", 79, "photo-1601050690597-df0568f70950"),
  mi("Khandvi", "Bengali-style steamed snack rolls", 89, "photo-1546833999-b9f581a1996d"),
  mi("Samosa Chaat", "Crushed samosas with yogurt & chutneys", 69, "photo-1606491956689-2ea866880c84"),
]);

const lunchMenu = section("Lunch Menu", "Today's lunch options", [
  mi("Rajma Chawal", "Kashmiri rajma with jeera rice", 119, "photo-1547592180-85f173990554", "veg", true),
  mi("Palak Paneer + Roti", "Spinach curry with 3 rotis", 139, "photo-1567188040759-fb8a883dc6d9", "veg", true),
  mi("Veg Biryani", "Fragrant basmati biryani with raita", 149, "photo-1563379091339-03b21ab4a4f8", "veg"),
  mi("Chicken Biryani", "Hyderabadi-style chicken dum biryani", 189, "photo-1589302168068-964664d93dc0", "non-veg", true),
  mi("Aloo Gobi + Roti", "Home-style dry curry", 109, "photo-1512058564366-18510be2db19"),
  mi("Dal Tadka + Rice", "Comfort food classic", 99, "photo-1547595628-c61a29f496f0"),
]);

const dinnerMenu = section("Dinner Menu", "Lighter evening meals", [
  mi("Khichdi", "Moong dal khichdi with ghee", 89, "photo-1512058564366-18510be2db19", "veg", true),
  mi("Methi Thepla + Curd", "Fenugreek flatbreads", 99, "photo-1585937421612-70a008356fbe"),
  mi("Veg Pulao", "Vegetable rice with fried onions", 129, "photo-1512621776951-a57141f2eefd"),
  mi("Egg Curry + Roti", "Home-style egg curry", 119, "photo-1547592180-85f173990554", "egg"),
]);

export const categories: { name: FoodCategory; image: string; count: number }[] = [
  { name: "Gujarati", image: img("photo-1585937421612-70a008356fbe"), count: 4 },
  { name: "North Indian", image: img("photo-1589302168068-964664d93dc0"), count: 3 },
  { name: "South Indian", image: img("photo-1630383249896-424e482df921"), count: 2 },
  { name: "Jain", image: img("photo-1512621776951-a57141f2eefd"), count: 2 },
  { name: "Snacks", image: img("photo-1606491956689-2ea866880c84"), count: 3 },
  { name: "Healthy", image: img("photo-1540189549336-e6e99c3679fe"), count: 2 },
  { name: "Biryani", image: img("photo-1563379091339-03b21ab4a4f8"), count: 3 },
  { name: "Desserts", image: img("photo-1567620905732-2d1ec7ab7445"), count: 2 },
];

export const providers: TiffinProvider[] = [
  {
    id: "p1",
    slug: "aarti-kitchen",
    name: "Aarti's Kitchen",
    tagline: "Homestyle Gujarati thalis, cooked with love",
    description:
      "Run by Aarti ben from her home kitchen in Satellite, Aarti's Kitchen serves authentic Gujarati thalis made the way they were in her grandmother's house. Rotli pressed fresh every morning, dal simmered for hours, and arot always ends on a sweet note.",
    coverImage: img("photo-1585937421612-70a008356fbe", 1400),
    rating: 4.8,
    totalReviews: 342,
    location: "Satellite, Ahmedabad",
    serviceAreas: ["Satellite", "Vastrapur", "Thaltej", "Jodhpur"],
    deliveryMode: "both",
    deliveryFee: 20,
    minOrder: 99,
    foodTypes: ["Gujarati", "Jain"],
    vegTypes: ["veg"],
    cuisines: ["Gujarati", "Rajasthani"],
    phone: "+91 98250 12345",
    whatsapp: "+91 98250 12345",
    isOpen: true,
    deliveryTimeMinutes: 30,
    establishedYear: 2019,
    homeCook: true,
    todayMenu: gujaratiThali,
    lunchMenu,
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Mon–Sat home-style meals", [
      ...lunchMenu.items.slice(0, 4),
      ...dinnerMenu.items.slice(0, 2),
    ]),
    plans: [
      plan("Lunch Only", "One meal, Monday to Saturday", 1, 6, 109, ["Rotli + shaak + dal", "Salad & papad", "No delivery fee"], true),
      plan("Lunch + Snack", "Lunch plus evening snack", 2, 6, 159, ["Lunch thali", "Evening snack", "Free delivery"]),
      plan("Full Day", "Lunch, snack & dinner", 3, 6, 229, ["All meals covered", "Weekend treats", "Priority delivery"]),
    ],
    reviews: [
      { id: "r1", author: "Priya Shah", rating: 5, date: "2026-11-28", text: "The rotli is always soft and the dal tastes like home. Best Gujarati tiffin in Satellite!" },
      { id: "r2", author: "Rohan Mehta", rating: 4, date: "2026-11-20", text: "Very consistent quality. Portion sizes are generous for the price." },
      { id: "r3", author: "Kavita Desai", rating: 5, date: "2026-11-15", text: "I subscribed for a month and never missed a single meal. Highly recommended." },
    ],
  },
  {
    id: "p2",
    slug: "punjabi-da-dhaba",
    name: "Punjabi Da Dhaba",
    tagline: "Rich North Indian curries & tandoori specials",
    description:
      "Amritsari flavours in Ahmedabad. Punjabi Da Dhaba brings dal makhani, butter chicken and tandoori breads to your doorstep, cooked in small batches through the day.",
    coverImage: img("photo-1589302168068-964664d93dc0", 1400),
    rating: 4.6,
    totalReviews: 218,
    location: "Maninagar, Ahmedabad",
    serviceAreas: ["Maninagar", "Naranpura", "Navrangpura", "Paldi"],
    deliveryMode: "delivery",
    deliveryFee: 30,
    minOrder: 149,
    foodTypes: ["North Indian", "Snacks"],
    vegTypes: ["veg", "non-veg", "egg"],
    cuisines: ["Punjabi", "North Indian"],
    phone: "+91 98980 23456",
    isOpen: true,
    deliveryTimeMinutes: 40,
    establishedYear: 2021,
    homeCook: true,
    todayMenu: northIndian,
    lunchMenu: section("Lunch Menu", "Hearty North Indian lunch", [
      ...northIndian.items.slice(0, 3),
      mi("Rajma + Rice", "Classic combo", 129, "photo-1547592180-85f173990554", "veg"),
      mi("Egg Bhurji + Toast", "Desi scrambled eggs", 99, "photo-1482049016688-2d3e1b311543", "egg"),
    ]),
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Mon–Sat Punjabi specials", [
      ...northIndian.items,
      ...dinnerMenu.items.slice(0, 2),
    ]),
    plans: [
      plan("Lunch Special", "One hearty lunch, Mon–Sat", 1, 6, 139, ["Rotis unlimited", "Choice of curry", "Rice included"]),
      plan("Lunch + Dinner", "Both meals covered", 2, 6, 249, ["Lunch + dinner", "Weekend upgrade", "Free delivery"]),
    ],
    reviews: [
      { id: "r4", author: "Amit Patel", rating: 5, date: "2026-11-25", text: "Butter chicken here is unreal. Tastes exactly like the dhabas in Amritsar." },
      { id: "r5", author: "Sneha Joshi", rating: 4, date: "2026-11-18", text: "Portions are big. Delivery was on time both times I ordered." },
    ],
  },
  {
    id: "p3",
    slug: "dosa-district",
    name: "Dosa District",
    tagline: "Crispy dosas & filter coffee, delivered fresh",
    description:
      "A tiny kitchen obsessed with fermented batters. Every dosa is made to order — crisp edges, soft centre, and sambhar that has been boiling since morning.",
    coverImage: img("photo-1630383249896-424e482df921", 1400),
    rating: 4.9,
    totalReviews: 156,
    location: "CG Road, Ahmedabad",
    serviceAreas: ["CG Road", "Navrangpura", "Maninagar", "Ashram Road"],
    deliveryMode: "both",
    deliveryFee: 25,
    minOrder: 79,
    foodTypes: ["South Indian", "Snacks"],
    vegTypes: ["veg"],
    cuisines: ["South Indian", "Tamil"],
    phone: "+91 97250 34567",
    isOpen: true,
    deliveryTimeMinutes: 25,
    establishedYear: 2022,
    homeCook: true,
    todayMenu: southIndian,
    lunchMenu: section("Lunch Menu", "South Indian thali", [
      mi("Curd Rice", "Comforting tempered rice", 89, "photo-1512058564366-18510be2db19"),
      mi("Lemon Rice", "Tangy, light lunch", 99, "photo-1512621776951-a57141f2eefd"),
      mi("Vegetable Pulao", "Fragrant rice bowl", 119, "photo-1546069901-ba9599a7e63c"),
    ]),
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Mon–Sat meals", [...southIndian.items, ...dinnerMenu.items.slice(0, 2)]),
    plans: [
      plan("Dosa Everyday", "One dosa meal daily, Mon–Sat", 1, 6, 99, ["Masala dosa or idli", "Sambar & chutneys", "Filter coffee add-on"]),
    ],
    reviews: [
      { id: "r6", author: "Vikram Singh", rating: 5, date: "2026-11-29", text: "The masala dosa is the crispest I've had outside Chennai." },
      { id: "r7", author: "Anjali Rao", rating: 5, date: "2026-11-22", text: "Ordered for office lunch every day this week. Zero complaints." },
    ],
  },
  {
    id: "p4",
    slug: "jain-rasoi",
    name: "Jain Rasoi",
    tagline: "Strictly Jain Gujarati food, no onion no garlic",
    description:
      "Certified Jain kitchen run by a Jain family. Every dish is prepared without onion, garlic, potato or other prohibited ingredients — pure, sattvik Gujarati cooking.",
    coverImage: img("photo-1512621776951-a57141f2eefd", 1400),
    rating: 4.7,
    totalReviews: 98,
    location: "Jodhpur, Ahmedabad",
    serviceAreas: ["Jodhpur", "Satellite", "Bopal"],
    deliveryMode: "both",
    deliveryFee: 15,
    minOrder: 99,
    foodTypes: ["Gujarati", "Jain"],
    vegTypes: ["veg"],
    cuisines: ["Gujarati", "Jain"],
    phone: "+91 98985 45678",
    isOpen: true,
    deliveryTimeMinutes: 30,
    establishedYear: 2020,
    homeCook: true,
    todayMenu: gujaratiThali,
    lunchMenu: section("Lunch Menu", "Jain-friendly meals", [
      mi("Jain Dal", "No onion-garlic dal", 109, "photo-1547595628-c61a29f496f0", "veg", true),
      mi("Mixed Veg Shaak", "Root-free vegetable curry", 129, "photo-1512621776951-a57141f2eefd", "veg"),
      mi("Jain Khichdi", "Satvik khichdi", 119, "photo-1512058564366-18510be2db19"),
    ]),
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Mon–Sat Jain thalis", [
      ...lunchMenu.items.slice(0, 2),
      ...dinnerMenu.items.slice(0, 2),
    ]),
    plans: [
      plan("Jain Lunch", "Daily Jain lunch, Mon–Sat", 1, 6, 115, ["Strictly Jain", "Rotli + shaak + dal", "Free delivery above ₹99"]),
    ],
    reviews: [
      { id: "r8", author: "Meera Jain", rating: 5, date: "2026-11-27", text: "Finally a Jain tiffin I can trust. Taste is authentic." },
    ],
  },
  {
    id: "p5",
    slug: "biryani-blues",
    name: "Biryani Blues",
    tagline: "Dum biryanis cooked low & slow, all day",
    description:
      "One biryani a day, cooked in a handi over slow charcoal. Choose from Hyderabadi chicken, veg dum or egg biryani — always with mirchi ka salan and raita.",
    coverImage: img("photo-1563379091339-03b21ab4a4f8", 1400),
    rating: 4.5,
    totalReviews: 187,
    location: "Vastrapur, Ahmedabad",
    serviceAreas: ["Vastrapur", "Satellite", "Prahlad Nagar", "Thaltej"],
    deliveryMode: "delivery",
    deliveryFee: 40,
    minOrder: 149,
    foodTypes: ["Biryani", "North Indian"],
    vegTypes: ["veg", "non-veg", "egg"],
    cuisines: ["Hyderabadi", "Biryani"],
    phone: "+91 98240 56789",
    isOpen: true,
    deliveryTimeMinutes: 45,
    establishedYear: 2023,
    homeCook: true,
    todayMenu: section("Today's Specials", "Slow-cooked biryanis", [
      mi("Chicken Dum Biryani", "Half portion, handi-cooked", 179, "photo-1563379091339-03b21ab4a4f8", "non-veg", true),
      mi("Veg Dum Biryani", "Garden vegetables & saffron", 139, "photo-1631452180519-c014fe946bc7", "veg", true),
      mi("Egg Biryani", "Masala-fried eggs layered with rice", 129, "photo-1589302168068-964664d93dc0", "egg"),
    ]),
    lunchMenu,
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Biryani of the day", [
      mi("Chicken Biryani", "Monday special", 189, "photo-1589302168068-964664d93dc0", "non-veg", true),
      mi("Mutton Biryani", "Friday special", 249, "photo-1546833999-b9f581a1996d", "non-veg"),
      mi("Veg Biryani", "Daily", 139, "photo-1631452180519-c014fe946bc7", "veg"),
    ]),
    plans: [
      plan("Biryani Weekday", "Weekday biryani lunch", 1, 5, 149, ["One biryani daily", "Raita included", "Weekend off"]),
      plan("Biryani Weekend", "7-day biryani plan", 1, 7, 159, ["Every day biryani", "Free delivery", "Priority slots"]),
    ],
    reviews: [
      { id: "r9", author: "Farhan Ali", rating: 5, date: "2026-11-30", text: "Dum ki khushboo! Best biryani tiffin in Vastrapur." },
      { id: "r10", author: "Deepa Nair", rating: 4, date: "2026-11-21", text: "Veg biryani is surprisingly good. Portions generous." },
    ],
  },
  {
    id: "p6",
    slug: "the-healthy-bowl",
    name: "The Healthy Bowl",
    tagline: "Nutritionist-designed meals & salad bowls",
    description:
      "Balanced meals designed with a nutritionist. High-protein, low-oil options with macros on every menu. Perfect for office-goers watching their diet.",
    coverImage: img("photo-1540189549336-e6e99c3679fe", 1400),
    rating: 4.4,
    totalReviews: 76,
    location: "Bodakdev, Ahmedabad",
    serviceAreas: ["Bodakdev", "Thaltej", "Vastrapur", "Jodhpur"],
    deliveryMode: "both",
    deliveryFee: 20,
    minOrder: 129,
    foodTypes: ["Healthy", "South Indian"],
    vegTypes: ["veg", "non-veg", "egg"],
    cuisines: ["Fusion", "Healthy"],
    phone: "+91 99090 67890",
    isOpen: true,
    deliveryTimeMinutes: 30,
    establishedYear: 2024,
    homeCook: false,
    todayMenu: section("Today's Bowls", "Macro-balanced meals", [
      mi("Chicken Quinoa Bowl", "Grilled chicken, quinoa & greens", 189, "photo-1546069901-ba9599a7e63c", "non-veg", true),
      mi("Paneer Protein Bowl", "Paneer tikka, brown rice, veggies", 169, "photo-1512621776951-a57141f2eefd", "veg", true),
      mi("Egg Salad Bowl", "Boiled eggs, greens & seeds", 139, "photo-1540189549336-e6e99c3679fe", "egg"),
    ]),
    lunchMenu: section("Lunch Menu", "Balanced lunch bowls", [
      mi("Rajma Salad Bowl", "High-fibre protein bowl", 149, "photo-1512621776951-a57141f2eefd", "veg"),
      mi("Grilled Chicken Salad", "Lean protein greens", 179, "photo-1546069901-ba9599a7e63c", "non-veg"),
    ]),
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Mon–Sat balanced meals", [
      mi("Chicken Quinoa Bowl", "Monday", 189, "photo-1546069901-ba9599a7e63c", "non-veg", true),
      mi("Paneer Protein Bowl", "Tuesday", 169, "photo-1512621776951-a57141f2eefd", "veg"),
      mi("Egg Salad Bowl", "Wednesday", 139, "photo-1540189549336-e6e99c3679fe", "egg"),
      mi("Veg Khichdi Bowl", "Thursday", 129, "photo-1512058564366-18510be2db19", "veg"),
    ]),
    plans: [
      plan("Protein Plan", "High-protein lunch, Mon–Sat", 1, 6, 159, ["30g+ protein per meal", "Macros on menu", "Weekly diet chart"]),
      plan("Detox Week", "Light meals for a week", 2, 7, 279, ["Lunch + snack", "Juice cleanse options", "Nutritionist chat"]),
    ],
    reviews: [
      { id: "r11", author: "Zoya Merchant", rating: 4, date: "2026-11-26", text: "Lost 3kg in a month on the Protein Plan. Tastes good too." },
    ],
  },
  {
    id: "p7",
    slug: "street-snack-station",
    name: "Street Snack Station",
    tagline: "Evening snacks, chaats & farsan delivered hot",
    description:
      "Your evening chai partner. Hot samosas, kachoris, pav bhaji and fresh farsan — delivered while they're still crispy.",
    coverImage: img("photo-1606491956689-2ea866880c84", 1400),
    rating: 4.3,
    totalReviews: 64,
    location: "Lal Darwaja, Ahmedabad",
    serviceAreas: ["Lal Darwaja", "Manek Chowk", "Raopur", "Kalupur"],
    deliveryMode: "delivery",
    deliveryFee: 15,
    minOrder: 79,
    foodTypes: ["Snacks"],
    vegTypes: ["veg"],
    cuisines: ["Street Food", "Gujarati Farsan"],
    phone: "+91 98790 12345",
    isOpen: true,
    deliveryTimeMinutes: 20,
    establishedYear: 2024,
    homeCook: true,
    todayMenu: snacksSection,
    lunchMenu: section("Lunch Menu", "Quick lunches", [
      mi("Pav Bhaji", "Mumbai-style pav bhaji", 119, "photo-1565299507177-b0ac66763828", "veg", true),
      mi("Kadhi Chawal", "Gujarati kadhi with rice", 99, "photo-1547595628-c61a29f496f0"),
    ]),
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Snack specials", snacksSection.items),
    plans: [
      plan("Evening Snack Pack", "Daily evening snack", 1, 6, 69, ["One snack daily", "Chai pairing tips", "Festive specials"]),
    ],
    reviews: [
      { id: "r12", author: "Hiral Thakor", rating: 5, date: "2026-11-24", text: "Samosas arrive piping hot every single time." },
    ],
  },
  {
    id: "p8",
    slug: "meera-sweets",
    name: "Meera Sweets & Thali",
    tagline: "Ghevar, jalebi & festive thalis",
    description:
      "A family halwai shop that also cooks daily thalis. Famous for authentic Gujarati sweets and festive specials during Uttarayan and Diwali.",
    coverImage: img("photo-1567620905732-2d1ec7ab7445", 1400),
    rating: 4.6,
    totalReviews: 203,
    location: "Astodia, Ahmedabad",
    serviceAreas: ["Astodia", "Maninagar", "Naranpura"],
    deliveryMode: "pickup",
    deliveryFee: 0,
    minOrder: 99,
    foodTypes: ["Gujarati", "Desserts"],
    vegTypes: ["veg"],
    cuisines: ["Gujarati", "Sweets"],
    phone: "+91 98250 98765",
    isOpen: true,
    deliveryTimeMinutes: 15,
    establishedYear: 2015,
    homeCook: false,
    todayMenu: section("Today's Specials", "Sweets & thali", [
      mi("Ghevar", "Saffron ghevar with rabri", 149, "photo-1567620905732-2d1ec7ab7445", "veg", true),
      mi("Jalebi Fafda", "Classic Gujarati combo", 99, "photo-1606491956689-2ea866880c84"),
      mi("Gujarati Thali + Mithai", "Thali with two sweets", 199, "photo-1585937421612-70a008356fbe", "veg"),
    ]),
    lunchMenu,
    dinnerMenu,
    weeklyMenu: section("Weekly Menu", "Festive specials", [
      mi("Undhiyu", "Winter speciality", 179, "photo-1546069901-ba9599a7e63c", "veg"),
      mi("Churma Ladoo Thali", "Winter festive", 169, "photo-1567620905732-2d1ec7ab7445", "veg"),
    ]),
    plans: [
      plan("Festive Thali", "Special thali on festivals", 1, 1, 149, ["Festival specials", "Pickup only", "Pre-order required"]),
    ],
    reviews: [
      { id: "r13", author: "Bhavesh Oza", rating: 5, date: "2026-11-19", text: "Ghevar is authentic. Pickup is quick and organised." },
    ],
  },
];

/* ---------------------------------- food items --------------------------------- */

const food = (
  name: string,
  description: string,
  price: number,
  imageId: string,
  category: FoodCategory,
  provider: TiffinProvider,
  extras?: Partial<FoodItem>
): FoodItem => ({
  id: `f-${slug(name)}`,
  slug: slug(name),
  providerId: provider.id,
  providerSlug: provider.slug,
  providerName: provider.name,
  name,
  description,
  price,
  vegType: "veg",
  category,
  image: img(imageId),
  ingredients: [],
  ...extras,
});

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const aarti = providers[0];
const punjabi = providers[1];
const dosa = providers[2];
const jain = providers[3];
const biryani = providers[4];
const healthy = providers[5];
const snacks = providers[6];
const sweets = providers[7];

export const foodItems: FoodItem[] = [
  food("Classic Gujarati Thali", "Rotli, dal, shaak, rice, salad, papad & a sweet. The complete Gujarati experience.", 149, "photo-1585937421612-70a008356fbe", "Gujarati", aarti, {
    isPopular: true,
    isBestSeller: true,
    ingredients: ["Whole wheat rotli", "Arhar dal", "Seasonal shaak", "Jeera rice", "Kachumber", "Papad", "Shreekhand"],
    availableDates: ["2026-12-07", "2026-12-08", "2026-12-09"],
  }),
  food("Rajbhog Thali", "Premium thali with fafda, jalebi and extra sweets.", 179, "photo-1601050690597-df0568f70950", "Gujarati", aarti, {
    isPopular: true,
    ingredients: ["Rotli", "Dal", "Shaak", "Fafda", "Jalebi", "Shreekhand"],
  }),
  food("Kathiyawadi Thali", "Spicy kadhi, bajra rotla and traditional relishes.", 129, "photo-1631452180519-c014fe946bc7", "Gujarati", aarti, {
    ingredients: ["Kadhi", "Bajra rotla", "Ringan no olo", "Chutneys"],
  }),
  food("Butter Chicken + Naan", "Creamy tomato gravy with two butter naans.", 199, "photo-1585937421612-70a008356fbe", "North Indian", punjabi, {
    vegType: "non-veg",
    isPopular: true,
    isBestSeller: true,
    ingredients: ["Chicken", "Tomato gravy", "Cream", "Butter", "Naan"],
  }),
  food("Dal Makhani + Roti", "Slow-cooked black dal tempered with butter.", 149, "photo-1546833999-b9f581a1996d", "North Indian", punjabi, {
    ingredients: ["Black urad dal", "Butter", "Cream", "Roti"],
  }),
  food("Paneer Butter Masala", "Cottage cheese cubes in rich makhani gravy.", 169, "photo-1631452180519-c014fe946bc7", "North Indian", punjabi, {
    ingredients: ["Paneer", "Tomato-onion gravy", "Cashew paste", "Roti"],
  }),
  food("Masala Dosa", "Crispy fermented dosa with potato masala, sambar and chutneys.", 119, "photo-1630383249896-424e482df921", "South Indian", dosa, {
    isPopular: true,
    isBestSeller: true,
    ingredients: ["Rice-lentil batter", "Potato masala", "Sambar", "Coconut chutney"],
    availableDates: ["2026-12-07", "2026-12-08"],
  }),
  food("Idli Sambar", "Soft steamed idlis with hot sambar and double chutney.", 89, "photo-1589302168068-964664d93dc0", "South Indian", dosa, {
    ingredients: ["Idli batter", "Sambar", "Tomato chutney", "Coconut chutney"],
  }),
  food("Jain Dal + Rotli", "No onion-garlic dal with rotli and shaak.", 109, "photo-1547595628-c61a29f496f0", "Jain", jain, {
    ingredients: ["Arhar dal", "Rotli", "Jain shaak"],
  }),
  food("Chicken Dum Biryani", "Handi-cooked biryani with mirchi ka salan and raita.", 179, "photo-1563379091339-03b21ab4a4f8", "Biryani", biryani, {
    vegType: "non-veg",
    isPopular: true,
    isBestSeller: true,
    ingredients: ["Chicken", "Basmati rice", "Saffron", "Fried onions", "Mint"],
  }),
  food("Veg Dum Biryani", "Saffron rice layered with garden vegetables.", 139, "photo-1631452180519-c014fe946bc7", "Biryani", biryani, {
    ingredients: ["Basmati rice", "Mixed vegetables", "Saffron", "Ghee"],
  }),
  food("Chicken Quinoa Bowl", "Grilled chicken, quinoa, greens and tahini dressing.", 189, "photo-1546069901-ba9599a7e63c", "Healthy", healthy, {
    vegType: "non-veg",
    isPopular: true,
    ingredients: ["Chicken breast", "Quinoa", "Greens", "Tahini", "Seeds"],
  }),
  food("Paneer Protein Bowl", "Paneer tikka, brown rice and roasted vegetables.", 169, "photo-1512621776951-a57141f2eefd", "Healthy", healthy, {
    ingredients: ["Paneer", "Brown rice", "Vegetables", "Yogurt dip"],
  }),
  food("Samosa Chaat", "Crushed samosas with yogurt, tamarind and mint chutneys.", 69, "photo-1606491956689-2ea866880c84", "Snacks", snacks, {
    isPopular: true,
    ingredients: ["Samosa", "Yogurt", "Tamarind chutney", "Sev"],
  }),
  food("Ghevar", "Saffron ghevar soaked in rabri — a Rajasthani classic.", 149, "photo-1567620905732-2d1ec7ab7445", "Desserts", sweets, {
    ingredients: ["Maida", "Ghee", "Saffron", "Rabri", "Pistachio"],
  }),
  food("Jalebi Fafda", "Crisp jalebis with Gujarati fafda.", 99, "photo-1606491956689-2ea866880c84", "Desserts", sweets, {
    ingredients: ["Besan", "Sugar syrup", "Fafda"],
  }),
];

/* ------------------------------- other mock data ------------------------------ */

export const testimonials: Testimonial[] = [
  { id: "t1", name: "Priya Shah", location: "Satellite", avatarInitials: "PS", rating: 5, text: "I haven't cooked lunch in months. TiffinWala's Gujarati thalis taste exactly like my mother's kitchen.", providerName: "Aarti's Kitchen" },
  { id: "t2", name: "Rohan Mehta", location: "Maninagar", avatarInitials: "RM", rating: 5, text: "The weekly subscription saved me so much time. Delivery is always on time, food always hot.", providerName: "Punjabi Da Dhaba" },
  { id: "t3", name: "Sneha Joshi", location: "Vastrapur", avatarInitials: "SJ", rating: 4, text: "Found Jain-friendly options I thought didn't exist in Ahmedabad. Great discovery.", providerName: "Jain Rasoi" },
  { id: "t4", name: "Farhan Ali", location: "Bodakdev", avatarInitials: "FA", rating: 5, text: "Biryani Blues is my Friday ritual. The dum biryani is restaurant-quality at half the price.", providerName: "Biryani Blues" },
  { id: "t5", name: "Kavita Desai", location: "Jodhpur", avatarInitials: "KD", rating: 5, text: "As a working mom, this service is a lifesaver. My kids actually look forward to lunch now.", providerName: "Aarti's Kitchen" },
];

export const notificationsSeed: AppNotification[] = [
  { id: "n1", type: "order", title: "Order confirmed", body: "Your order #TW-1042 from Aarti's Kitchen has been confirmed.", createdAt: "2026-12-05T18:30:00", read: false, link: "/orders/o1" },
  { id: "n2", type: "subscription", title: "Subscription renewed", body: "Your Lunch Only plan with Aarti's Kitchen renews on Dec 10.", createdAt: "2026-12-04T09:15:00", read: false, link: "/subscriptions" },
  { id: "n3", type: "promo", title: "50% off first order", body: "Use code WELCOME50 on your first order above ₹199.", createdAt: "2026-12-03T12:00:00", read: true },
  { id: "n4", type: "announcement", title: "New providers in Bodakdev", body: "3 new tiffin providers just joined near Bodakdev.", createdAt: "2026-12-01T10:00:00", read: true, link: "/explore" },
];

export const ordersSeed: Order[] = [
  {
    id: "o1",
    providerId: "p1",
    providerName: "Aarti's Kitchen",
    providerSlug: "aarti-kitchen",
    providerImage: providers[0].coverImage,
    items: [
      { foodId: "f-classic-gujarati-thali", name: "Classic Gujarati Thali", price: 149, quantity: 5, image: foodItems[0].image },
      { foodId: "f-ghevar", name: "Ghevar", price: 149, quantity: 1, image: foodItems[14].image },
    ],
    subtotal: 894,
    deliveryFee: 20,
    tax: 44,
    total: 958,
    fulfillment: "delivery",
    address: { id: "a1", label: "Home", line1: "201, Sunshine Heights", line2: "Near ORN Hotel", city: "Ahmedabad", state: "Gujarat", pincode: "380015", phone: "9876543210" },
    scheduledDate: "2026-12-07",
    scheduledTime: "12:30 PM",
    paymentMethod: "UPI",
    status: "confirmed",
    placedAt: "2026-12-05T18:30:00",
    estimatedReady: "2026-12-07T12:45:00",
  },
  {
    id: "o2",
    providerId: "p5",
    providerName: "Biryani Blues",
    providerSlug: "biryani-blues",
    providerImage: providers[4].coverImage,
    items: [{ foodId: "f-chicken-dum-biryani", name: "Chicken Dum Biryani", price: 179, quantity: 2, image: foodItems[10].image }],
    subtotal: 358,
    deliveryFee: 40,
    tax: 18,
    total: 416,
    fulfillment: "delivery",
    address: { id: "a1", label: "Home", line1: "201, Sunshine Heights", line2: "Near ORN Hotel", city: "Ahmedabad", state: "Gujarat", pincode: "380015", phone: "9876543210" },
    scheduledDate: "2026-12-05",
    scheduledTime: "01:00 PM",
    paymentMethod: "Cash on Delivery",
    status: "delivered",
    placedAt: "2026-12-04T20:00:00",
  },
  {
    id: "o3",
    providerId: "p2",
    providerName: "Punjabi Da Dhaba",
    providerSlug: "punjabi-da-dhaba",
    providerImage: providers[1].coverImage,
    items: [{ foodId: "f-butter-chicken-+-naan", name: "Butter Chicken + Naan", price: 199, quantity: 3, image: foodItems[4].image }],
    subtotal: 597,
    deliveryFee: 30,
    tax: 29,
    total: 656,
    fulfillment: "pickup",
    scheduledDate: "2026-12-03",
    scheduledTime: "12:45 PM",
    paymentMethod: "UPI",
    status: "delivered",
    placedAt: "2026-12-02T21:15:00",
  },
];

export const subscriptionsSeed: Subscription[] = [
  {
    id: "s1",
    planId: "plan-lunch-only",
    planName: "Lunch Only",
    providerId: "p1",
    providerName: "Aarti's Kitchen",
    providerSlug: "aarti-kitchen",
    providerImage: providers[0].coverImage,
    status: "active",
    startDate: "2026-11-10",
    endDate: "2026-12-10",
    mealsPerDay: 1,
    daysPerWeek: 6,
    pricePerMeal: 109,
    nextDelivery: "2026-12-07",
    skippedDates: ["2026-12-05"],
  },
  {
    id: "s2",
    planId: "plan-biryani-weekday",
    planName: "Biryani Weekday",
    providerId: "p5",
    providerName: "Biryani Blues",
    providerSlug: "biryani-blues",
    providerImage: providers[4].coverImage,
    status: "paused",
    startDate: "2026-10-01",
    endDate: "2026-11-30",
    mealsPerDay: 1,
    daysPerWeek: 5,
    pricePerMeal: 149,
    skippedDates: [],
  },
  {
    id: "s3",
    planId: "plan-dosa-everyday",
    planName: "Dosa Everyday",
    providerId: "p3",
    providerName: "Dosa District",
    providerSlug: "dosa-district",
    providerImage: providers[2].coverImage,
    status: "expired",
    startDate: "2026-08-01",
    endDate: "2026-09-30",
    mealsPerDay: 1,
    daysPerWeek: 6,
    pricePerMeal: 99,
    skippedDates: [],
  },
];

export const DEFAULT_LOCATION = "Ahmedabad, Gujarat";

/* ---------------------------------- lookups ----------------------------------- */

export const getProviderBySlug = (slug: string) =>
  providers.find((p) => p.slug === slug);

export const getFoodBySlug = (slug: string) =>
  foodItems.find((f) => f.slug === slug);

export const getProviderFoods = (providerId: string) =>
  foodItems.filter((f) => f.providerId === providerId);

export const getAllMenuItems = (provider: TiffinProvider): MenuItem[] => {
  const seen = new Set<string>();
  const all = [
    ...provider.todayMenu.items,
    ...provider.lunchMenu.items,
    ...provider.dinnerMenu.items,
    ...provider.weeklyMenu.items,
  ];
  return all.filter((item) => {
    const key = `${item.name}-${item.price}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
