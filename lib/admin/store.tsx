"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  adminCategoriesSeed,
  adminComplaintsSeed,
  adminCustomersSeed,
  adminLocationsSeed,
  adminNotificationsSeed,
  adminOffersSeed,
  adminOrdersSeed,
  adminPaymentsSeed,
  adminPayoutsSeed,
  adminProvidersSeed,
  adminReviewsSeed,
  adminSubscriptionsSeed,
  adminUsersSeed,
  commissionRulesSeed,
  contentSectionsSeed,
  providerApplicationsSeed,
} from "@/lib/admin/mock-data";
import type {
  AccountStatus,
  AdminCategory,
  AdminComplaint,
  AdminCustomer,
  AdminLocation,
  AdminNotification,
  AdminOffer,
  AdminOrder,
  AdminPayment,
  AdminPayout,
  AdminProvider,
  AdminReview,
  AdminSubscription,
  AdminUser,
  CommissionRule,
  ContentSection,
  PayoutStatus,
  ProviderApplication,
} from "@/types/admin";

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

interface AdminStoreValue {
  customers: AdminCustomer[];
  setCustomerStatus: (id: string, status: AccountStatus) => void;
  updateCustomerNotes: (id: string, notes: string) => void;
  providers: AdminProvider[];
  setProviderStatus: (id: string, status: AdminProvider["status"]) => void;
  setProviderVerification: (id: string, v: AdminProvider["verification"]) => void;
  updateProviderNotes: (id: string, notes: string) => void;
  applications: ProviderApplication[];
  setApplicationStatus: (id: string, status: ProviderApplication["status"]) => void;
  orders: AdminOrder[];
  updateOrderStatus: (id: string, status: AdminOrder["status"]) => void;
  updateOrderNotes: (id: string, notes: string) => void;
  subscriptions: AdminSubscription[];
  setSubscriptionStatus: (id: string, status: AdminSubscription["status"]) => void;
  updateSubscriptionNotes: (id: string, notes: string) => void;
  payments: AdminPayment[];
  payouts: AdminPayout[];
  setPayoutStatus: (id: string, status: PayoutStatus) => void;
  reviews: AdminReview[];
  setReviewStatus: (id: string, status: AdminReview["status"]) => void;
  complaints: AdminComplaint[];
  setComplaintStatus: (id: string, status: AdminComplaint["status"], assignedTo?: string) => void;
  addComplaintNote: (id: string, note: string) => void;
  offers: AdminOffer[];
  addOffer: (o: AdminOffer) => void;
  updateOffer: (id: string, patch: Partial<AdminOffer>) => void;
  deleteOffer: (id: string) => void;
  notifications: AdminNotification[];
  addNotification: (n: AdminNotification) => void;
  updateNotification: (id: string, patch: Partial<AdminNotification>) => void;
  deleteNotification: (id: string) => void;
  categories: AdminCategory[];
  addCategory: (c: AdminCategory) => void;
  updateCategory: (id: string, patch: Partial<AdminCategory>) => void;
  deleteCategory: (id: string) => void;
  locations: AdminLocation[];
  addLocation: (l: AdminLocation) => void;
  updateLocation: (id: string, patch: Partial<AdminLocation>) => void;
  deleteLocation: (id: string) => void;
  commissionRules: CommissionRule[];
  addCommissionRule: (r: CommissionRule) => void;
  updateCommissionRule: (id: string, patch: Partial<CommissionRule>) => void;
  deleteCommissionRule: (id: string) => void;
  adminUsers: AdminUser[];
  setAdminStatus: (id: string, status: AccountStatus) => void;
  addAdmin: (u: AdminUser) => void;
  updateAdmin: (id: string, patch: Partial<AdminUser>) => void;
  deleteAdmin: (id: string) => void;
  contentSections: ContentSection[];
  updateContentSection: (id: string, patch: Partial<ContentSection>) => void;
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

const K = {
  customers: "tw-admin-customers",
  providers: "tw-admin-providers",
  applications: "tw-admin-applications",
  orders: "tw-admin-orders",
  subs: "tw-admin-subs",
  payments: "tw-admin-payments",
  payouts: "tw-admin-payouts",
  reviews: "tw-admin-reviews",
  complaints: "tw-admin-complaints",
  offers: "tw-admin-offers",
  notifications: "tw-admin-notifications",
  categories: "tw-admin-categories",
  locations: "tw-admin-locations",
  commissions: "tw-admin-commissions",
  adminUsers: "tw-admin-users",
  content: "tw-admin-content",
};

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = usePersistentState<AdminCustomer[]>(K.customers, adminCustomersSeed);
  const [providers, setProviders] = usePersistentState<AdminProvider[]>(K.providers, adminProvidersSeed);
  const [applications, setApplications] = usePersistentState<ProviderApplication[]>(K.applications, providerApplicationsSeed);
  const [orders, setOrders] = usePersistentState<AdminOrder[]>(K.orders, adminOrdersSeed);
  const [subscriptions, setSubscriptions] = usePersistentState<AdminSubscription[]>(K.subs, adminSubscriptionsSeed);
  const [payments] = usePersistentState(K.payments, adminPaymentsSeed);
  const [payouts, setPayouts] = usePersistentState<AdminPayout[]>(K.payouts, adminPayoutsSeed);
  const [reviews, setReviews] = usePersistentState<AdminReview[]>(K.reviews, adminReviewsSeed);
  const [complaints, setComplaints] = usePersistentState<AdminComplaint[]>(K.complaints, adminComplaintsSeed);
  const [offers, setOffers] = usePersistentState<AdminOffer[]>(K.offers, adminOffersSeed);
  const [notifications, setNotifications] = usePersistentState<AdminNotification[]>(K.notifications, adminNotificationsSeed);
  const [categories, setCategories] = usePersistentState<AdminCategory[]>(K.categories, adminCategoriesSeed);
  const [locations, setLocations] = usePersistentState<AdminLocation[]>(K.locations, adminLocationsSeed);
  const [commissionRules, setCommissionRules] = usePersistentState<CommissionRule[]>(K.commissions, commissionRulesSeed);
  const [adminUsers, setAdminUsers] = usePersistentState<AdminUser[]>(K.adminUsers, adminUsersSeed);
  const [contentSections, setContentSections] = usePersistentState<ContentSection[]>(K.content, contentSectionsSeed);

  const patch = <T extends { id: string }>(setter: (fn: (prev: T[]) => T[]) => void, id: string, p: Partial<T>) =>
    setter((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const value = useMemo<AdminStoreValue>(() => ({
    customers,
    setCustomerStatus: (id, status) => patch(setCustomers, id, { status }),
    updateCustomerNotes: (id, notes) => patch(setCustomers, id, { adminNotes: notes }),
    providers,
    setProviderStatus: (id, status) => patch(setProviders, id, { status }),
    setProviderVerification: (id, verification) => patch(setProviders, id, { verification }),
    updateProviderNotes: (id, notes) => patch(setProviders, id, { adminNotes: notes }),
    applications,
    setApplicationStatus: (id, status) => {
      patch(setApplications, id, { status });
      const app = applications.find((a) => a.id === id);
      if (app && (status === "approved" || status === "rejected")) {
        setProviders((prev) => prev.map((p) => (p.id === app.providerId ? { ...p, status: status === "approved" ? "approved" : "rejected", verification: status === "approved" ? "verified" : p.verification } : p)));
      }
    },
    orders,
    updateOrderStatus: (id, status) => patch(setOrders, id, { status }),
    updateOrderNotes: (id, notes) => patch(setOrders, id, { adminNotes: notes }),
    subscriptions,
    setSubscriptionStatus: (id, status) => patch(setSubscriptions, id, { status }),
    updateSubscriptionNotes: (id, notes) => patch(setSubscriptions, id, { adminNotes: notes }),
    payments,
    payouts,
    setPayoutStatus: (id, status) => patch(setPayouts, id, { status }),
    reviews,
    setReviewStatus: (id, status) => patch(setReviews, id, { status }),
    complaints,
    setComplaintStatus: (id, status, assignedTo) =>
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status, assignedTo: assignedTo ?? c.assignedTo } : c))),
    addComplaintNote: (id, note) =>
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, internalNotes: [...c.internalNotes, note] } : c))),
    offers,
    addOffer: (o) => setOffers((prev) => [o, ...prev]),
    updateOffer: (id, p) => patch(setOffers, id, p),
    deleteOffer: (id) => setOffers((prev) => prev.filter((o) => o.id !== id)),
    notifications,
    addNotification: (n) => setNotifications((prev) => [n, ...prev]),
    updateNotification: (id, p) => patch(setNotifications, id, p),
    deleteNotification: (id) => setNotifications((prev) => prev.filter((n) => n.id !== id)),
    categories,
    addCategory: (c) => setCategories((prev) => [c, ...prev]),
    updateCategory: (id, p) => patch(setCategories, id, p),
    deleteCategory: (id) => setCategories((prev) => prev.filter((c) => c.id !== id)),
    locations,
    addLocation: (l) => setLocations((prev) => [l, ...prev]),
    updateLocation: (id, p) => patch(setLocations, id, p),
    deleteLocation: (id) => setLocations((prev) => prev.filter((l) => l.id !== id)),
    commissionRules,
    addCommissionRule: (r) => setCommissionRules((prev) => [r, ...prev]),
    updateCommissionRule: (id, p) => patch(setCommissionRules, id, p),
    deleteCommissionRule: (id) => setCommissionRules((prev) => prev.filter((r) => r.id !== id)),
    adminUsers,
    setAdminStatus: (id, status) => patch(setAdminUsers, id, { status }),
    addAdmin: (u) => setAdminUsers((prev) => [u, ...prev]),
    updateAdmin: (id, p) => patch(setAdminUsers, id, p),
    deleteAdmin: (id) => setAdminUsers((prev) => prev.filter((u) => u.id !== id)),
    contentSections,
    updateContentSection: (id, p) => patch(setContentSections, id, p),
  }), [
    customers, setCustomers, providers, setProviders, applications, setApplications,
    orders, setOrders, subscriptions, setSubscriptions, payments, payouts, setPayouts,
    reviews, setReviews, complaints, setComplaints, offers, setOffers,
    notifications, setNotifications, categories, setCategories, locations, setLocations,
    commissionRules, setCommissionRules, adminUsers, setAdminUsers, contentSections, setContentSections,
  ]);

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) throw new Error("useAdminStore must be used within AdminStoreProvider");
  return ctx;
}
