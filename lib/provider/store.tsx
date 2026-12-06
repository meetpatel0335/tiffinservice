"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  availabilitySeed,
  dailyMenuSeed,
  providerMenuSeed,
  providerNotificationsSeed,
  providerOffersSeed,
  providerOrdersSeed,
  providerPlansSeed,
  providerProfile,
  providerReviewsSeed,
  providerSubsSeed,
  serviceAreasSeed,
  timingsSeed,
  weeklyMenuSeed,
} from "@/lib/provider/mock-data";
import type {
  AvailabilityConfig,
  BusinessProfile,
  DailyMenuEntry,
  ProviderFoodItem,
  ProviderNotification,
  ProviderOffer,
  ProviderOrder,
  ProviderOrderStatus,
  ProviderPlan,
  ProviderReview,
  ProviderSubscription,
  ServiceArea,
  TimingsConfig,
  WeeklyMenuEntry,
} from "@/types/provider";

function usePersistentState<T>(key: string, seed: T) {
  const [value, setValue] = useState<T>(seed);
  const hydrated = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) setValue(JSON.parse(raw));
      } catch {}
      hydrated.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, [key]);

  useEffect(() => {
    if (hydrated.current) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    }
  }, [key, value]);

  return [value, setValue] as const;
}

interface ProviderStoreValue {
  profile: BusinessProfile;
  updateProfile: (p: Partial<BusinessProfile>) => void;
  serviceAreas: ServiceArea[];
  setServiceAreas: (a: ServiceArea[]) => void;
  timings: TimingsConfig;
  setTimings: (t: TimingsConfig) => void;
  availability: AvailabilityConfig;
  setAvailability: (a: AvailabilityConfig) => void;
  menuItems: ProviderFoodItem[];
  addMenuItem: (item: ProviderFoodItem) => void;
  updateMenuItem: (id: string, patch: Partial<ProviderFoodItem>) => void;
  deleteMenuItem: (id: string) => void;
  dailyMenus: DailyMenuEntry[];
  setDailyMenus: (m: DailyMenuEntry[]) => void;
  weeklyMenu: WeeklyMenuEntry[];
  setWeeklyMenu: (m: WeeklyMenuEntry[]) => void;
  plans: ProviderPlan[];
  addPlan: (p: ProviderPlan) => void;
  updatePlan: (id: string, patch: Partial<ProviderPlan>) => void;
  deletePlan: (id: string) => void;
  orders: ProviderOrder[];
  updateOrderStatus: (id: string, status: ProviderOrderStatus) => void;
  assignDelivery: (id: string, agent: string) => void;
  subscriptions: ProviderSubscription[];
  setSubscriptionStatus: (id: string, status: ProviderSubscription["status"]) => void;
  reviews: ProviderReview[];
  replyToReview: (id: string, reply: string) => void;
  offers: ProviderOffer[];
  addOffer: (o: ProviderOffer) => void;
  updateOffer: (id: string, patch: Partial<ProviderOffer>) => void;
  deleteOffer: (id: string) => void;
  notifications: ProviderNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const ProviderStoreContext = createContext<ProviderStoreValue | null>(null);

const K = {
  orders: "tw-provider-orders",
  menu: "tw-provider-menu",
  plans: "tw-provider-plans",
  offers: "tw-provider-offers",
  notifs: "tw-provider-notifs",
  daily: "tw-provider-daily-menu",
  weekly: "tw-provider-weekly-menu",
  subs: "tw-provider-subs",
  reviews: "tw-provider-reviews",
  avail: "tw-provider-availability",
  profile: "tw-provider-profile",
  areas: "tw-provider-areas",
  timings: "tw-provider-timings",
};

export function ProviderStoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = usePersistentState<BusinessProfile>(K.profile, providerProfile);
  const [serviceAreas, setServiceAreas] = usePersistentState<ServiceArea[]>(K.areas, serviceAreasSeed);
  const [timings, setTimings] = usePersistentState<TimingsConfig>(K.timings, timingsSeed);
  const [availability, setAvailability] = usePersistentState<AvailabilityConfig>(K.avail, availabilitySeed);
  const [menuItems, setMenuItems] = usePersistentState<ProviderFoodItem[]>(K.menu, providerMenuSeed);
  const [dailyMenus, setDailyMenus] = usePersistentState<DailyMenuEntry[]>(K.daily, dailyMenuSeed);
  const [weeklyMenu, setWeeklyMenu] = usePersistentState<WeeklyMenuEntry[]>(K.weekly, weeklyMenuSeed);
  const [plans, setPlans] = usePersistentState<ProviderPlan[]>(K.plans, providerPlansSeed);
  const [orders, setOrders] = usePersistentState<ProviderOrder[]>(K.orders, providerOrdersSeed);
  const [subscriptions, setSubscriptions] = usePersistentState<ProviderSubscription[]>(K.subs, providerSubsSeed);
  const [reviews, setReviews] = usePersistentState<ProviderReview[]>(K.reviews, providerReviewsSeed);
  const [offers, setOffers] = usePersistentState<ProviderOffer[]>(K.offers, providerOffersSeed);
  const [notifications, setNotifications] = usePersistentState<ProviderNotification[]>(K.notifs, providerNotificationsSeed);

  const updateProfile = useCallback((patch: Partial<BusinessProfile>) => {
    setProfile((p) => ({ ...p, ...patch }));
  }, [setProfile]);

  const addMenuItem = useCallback((item: ProviderFoodItem) => {
    setMenuItems((prev) => [item, ...prev]);
  }, [setMenuItems]);

  const updateMenuItem = useCallback((id: string, patch: Partial<ProviderFoodItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, [setMenuItems]);

  const deleteMenuItem = useCallback((id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  }, [setMenuItems]);

  const addPlan = useCallback((p: ProviderPlan) => setPlans((prev) => [p, ...prev]), [setPlans]);
  const updatePlan = useCallback((id: string, patch: Partial<ProviderPlan>) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, [setPlans]);
  const deletePlan = useCallback((id: string) => setPlans((prev) => prev.filter((p) => p.id !== id)), [setPlans]);

  const updateOrderStatus = useCallback((id: string, status: ProviderOrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, [setOrders]);

  const assignDelivery = useCallback((id: string, agent: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, assignedDelivery: agent } : o)));
  }, [setOrders]);

  const setSubscriptionStatus = useCallback((id: string, status: ProviderSubscription["status"]) => {
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  }, [setSubscriptions]);

  const replyToReview = useCallback((id: string, reply: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, reply } : r)));
  }, [setReviews]);

  const addOffer = useCallback((o: ProviderOffer) => setOffers((prev) => [o, ...prev]), [setOffers]);
  const updateOffer = useCallback((id: string, patch: Partial<ProviderOffer>) => {
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, [setOffers]);
  const deleteOffer = useCallback((id: string) => setOffers((prev) => prev.filter((o) => o.id !== id)), [setOffers]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, [setNotifications]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [setNotifications]);

  const value = useMemo<ProviderStoreValue>(() => ({
    profile, updateProfile, serviceAreas, setServiceAreas, timings, setTimings,
    availability, setAvailability, menuItems, addMenuItem, updateMenuItem, deleteMenuItem,
    dailyMenus, setDailyMenus, weeklyMenu, setWeeklyMenu,
    plans, addPlan, updatePlan, deletePlan,
    orders, updateOrderStatus, assignDelivery,
    subscriptions, setSubscriptionStatus,
    reviews, replyToReview,
    offers, addOffer, updateOffer, deleteOffer,
    notifications, markNotificationRead, markAllNotificationsRead,
  }), [
    profile, updateProfile, serviceAreas, setServiceAreas, timings, setTimings,
    availability, setAvailability, menuItems, addMenuItem, updateMenuItem, deleteMenuItem,
    dailyMenus, setDailyMenus, weeklyMenu, setWeeklyMenu,
    plans, addPlan, updatePlan, deletePlan,
    orders, updateOrderStatus, assignDelivery,
    subscriptions, setSubscriptionStatus,
    reviews, replyToReview,
    offers, addOffer, updateOffer, deleteOffer,
    notifications, markNotificationRead, markAllNotificationsRead,
  ]);

  return <ProviderStoreContext.Provider value={value}>{children}</ProviderStoreContext.Provider>;
}

export function useProviderStore() {
  const ctx = useContext(ProviderStoreContext);
  if (!ctx) throw new Error("useProviderStore must be used within ProviderStoreProvider");
  return ctx;
}
