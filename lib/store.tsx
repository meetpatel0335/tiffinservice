"use client";

import {
  CheckCircle2,
  Info,
  XCircle,
} from "lucide-react";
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
  notificationsSeed,
  ordersSeed,
  subscriptionsSeed,
} from "@/lib/mock-data";
import type {
  AppNotification,
  CartItem,
  FoodItem,
  Order,
  Subscription,
} from "@/types";

/* ----------------------------------- toasts ---------------------------------- */

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

interface ToastContextValue {
  toasts: Toast[];
  toast: (message: string, type?: Toast["type"]) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, toast }}>
      {children}
      <ToastViewport toasts={toasts} />
    </ToastContext.Provider>
  );
}

function ToastViewport({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-lg animate-in slide-in-from-bottom-4"
        >
          {t.type === "success" && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
          {t.type === "info" && <Info className="h-5 w-5 shrink-0 text-sky-600" />}
          {t.type === "error" && <XCircle className="h-5 w-5 shrink-0 text-red-600" />}
          <p className="text-sm font-medium text-zinc-800">{t.message}</p>
        </div>
      ))}
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

/* ------------------------------------ cart ------------------------------------ */

interface CartContextValue {
  items: CartItem[];
  addItem: (food: FoodItem, quantity?: number, mealType?: CartItem["mealType"], date?: string) => void;
  updateQuantity: (foodId: string, quantity: number) => void;
  removeItem: (foodId: string) => void;
  clearProvider: (providerId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  fulfillment: "delivery" | "pickup";
  setFulfillment: (f: "delivery" | "pickup") => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = "tiffinwala-cart";
const FULFILL_KEY = "tiffinwala-fulfillment";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [fulfillment, setFulfillmentState] = useState<"delivery" | "pickup">("delivery");
  const hydrated = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(CART_KEY);
        if (raw) setItems(JSON.parse(raw));
        const f = localStorage.getItem(FULFILL_KEY);
        if (f === "delivery" || f === "pickup") setFulfillmentState(f);
      } catch {}
      hydrated.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(FULFILL_KEY, fulfillment);
  }, [fulfillment]);

  const addItem = useCallback(
    (food: FoodItem, quantity = 1, mealType: CartItem["mealType"] = "lunch", date = new Date().toISOString().slice(0, 10)) => {
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.food.id === food.id && i.mealType === mealType && i.date === date
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [...prev, { food, quantity, mealType, date }];
      });
    },
    []
  );

  const updateQuantity = useCallback((foodId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.food.id !== foodId)
        : prev.map((i) => (i.food.id === foodId ? { ...i, quantity } : i))
    );
  }, []);

  const removeItem = useCallback((foodId: string) => {
    setItems((prev) => prev.filter((i) => i.food.id !== foodId));
  }, []);

  const clearProvider = useCallback((providerId: string) => {
    setItems((prev) => prev.filter((i) => i.food.providerId !== providerId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.food.price * i.quantity, 0);
    return {
      items,
      addItem,
      updateQuantity,
      removeItem,
      clearProvider,
      clearCart,
      itemCount,
      subtotal,
      fulfillment,
      setFulfillment: setFulfillmentState,
    };
  }, [items, addItem, updateQuantity, removeItem, clearProvider, clearCart, fulfillment]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

/* --------------------------------- favorites --------------------------------- */

interface FavoritesContextValue {
  favorites: string[];
  toggleFavorite: (providerId: string) => void;
  isFavorite: (providerId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);
const FAV_KEY = "tiffinwala-favorites";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(FAV_KEY);
        if (raw) setFavorites(JSON.parse(raw));
      } catch {}
      hydrated.current = true;
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (hydrated.current) localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = useCallback((providerId: string) => {
    setFavorites((prev) =>
      prev.includes(providerId) ? prev.filter((id) => id !== providerId) : [...prev, providerId]
    );
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const value = useMemo(() => ({ favorites, toggleFavorite, isFavorite }), [favorites, toggleFavorite, isFavorite]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}

/* ---------------------------------- orders ----------------------------------- */

interface OrdersContextValue {
  orders: Order[];
  placeOrder: (order: Omit<Order, "id" | "placedAt" | "status">) => Order;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(ordersSeed);

  const placeOrder = useCallback((data: Omit<Order, "id" | "placedAt" | "status">) => {
    const order: Order = {
      ...data,
      id: `o-${Date.now().toString(36)}`,
      status: "confirmed",
      placedAt: new Date().toISOString(),
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const updateOrderStatus = useCallback((id: string, status: Order["status"]) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  const value = useMemo(() => ({ orders, placeOrder, updateOrderStatus }), [orders, placeOrder, updateOrderStatus]);
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}

/* ------------------------------- subscriptions ------------------------------- */

interface SubscriptionsContextValue {
  subscriptions: Subscription[];
  setSubscriptionStatus: (id: string, status: Subscription["status"]) => void;
  toggleSkipDate: (id: string, date: string) => void;
  subscribe: (data: Omit<Subscription, "id" | "status" | "skippedDates">) => void;
}

const SubsContext = createContext<SubscriptionsContextValue | null>(null);

export function SubscriptionsProvider({ children }: { children: ReactNode }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(subscriptionsSeed);

  const setSubscriptionStatus = useCallback((id: string, status: Subscription["status"]) => {
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  }, []);

  const toggleSkipDate = useCallback((id: string, date: string) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              skippedDates: s.skippedDates.includes(date)
                ? s.skippedDates.filter((d) => d !== date)
                : [...s.skippedDates, date],
            }
          : s
      )
    );
  }, []);

  const subscribe = useCallback((data: Omit<Subscription, "id" | "status" | "skippedDates">) => {
    setSubscriptions((prev) => [
      { ...data, id: `s-${Date.now().toString(36)}`, status: "active", skippedDates: [] },
      ...prev,
    ]);
  }, []);

  const value = useMemo(
    () => ({ subscriptions, setSubscriptionStatus, toggleSkipDate, subscribe }),
    [subscriptions, setSubscriptionStatus, toggleSkipDate, subscribe]
  );
  return <SubsContext.Provider value={value}>{children}</SubsContext.Provider>;
}

export function useSubscriptions() {
  const ctx = useContext(SubsContext);
  if (!ctx) throw new Error("useSubscriptions must be used within SubscriptionsProvider");
  return ctx;
}

/* ------------------------------- notifications ------------------------------- */

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

const NotifContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(notificationsSeed);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const value = useMemo(
    () => ({ notifications, unreadCount, markRead, markAllRead }),
    [notifications, unreadCount, markRead, markAllRead]
  );
  return <NotifContext.Provider value={value}>{children}</NotifContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotifContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}

/* ---------------------------------- combined --------------------------------- */

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <CartProvider>
        <FavoritesProvider>
          <OrdersProvider>
            <SubscriptionsProvider>
              <NotificationsProvider>{children}</NotificationsProvider>
            </SubscriptionsProvider>
          </OrdersProvider>
        </FavoritesProvider>
      </CartProvider>
    </ToastProvider>
  );
}
