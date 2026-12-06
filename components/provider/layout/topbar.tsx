"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  LogOut,
  Menu,
  Pause,
  Play,
  Search,
  Settings,
  UserCircle,
} from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import type { ProviderNotificationType } from "@/types/provider";
import { cn } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/button";

const pageTitles: Record<string, string> = {
  "/provider/dashboard": "Dashboard",
  "/provider/profile": "Business Profile",
  "/provider/location": "Business Location",
  "/provider/service-areas": "Service Areas",
  "/provider/timings": "Business Timings",
  "/provider/availability": "Availability",
  "/provider/menu": "Menu Management",
  "/provider/menu/add": "Add Food Item",
  "/provider/daily-menu": "Daily Menu",
  "/provider/weekly-menu": "Weekly Menu",
  "/provider/subscription-plans": "Subscription Plans",
  "/provider/subscription-plans/add": "Add Plan",
  "/provider/orders": "Orders",
  "/provider/pickup": "Pickup Management",
  "/provider/delivery": "Delivery Management",
  "/provider/customers": "Customers",
  "/provider/subscriptions": "Subscriptions",
  "/provider/payments": "Payments",
  "/provider/earnings": "Earnings & Payouts",
  "/provider/reviews": "Reviews & Ratings",
  "/provider/offers": "Offers & Discounts",
  "/provider/notifications": "Notifications",
  "/provider/reports": "Reports & Analytics",
  "/provider/settings": "Business Settings",
  "/provider/support": "Help & Support",
  "/provider/verification": "Business Verification",
};

function titleFor(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith("/provider/orders/")) return "Order Details";
  if (pathname.startsWith("/provider/customers/")) return "Customer Details";
  if (pathname.startsWith("/provider/subscriptions/")) return "Subscription Details";
  if (pathname.startsWith("/provider/menu/") && pathname.endsWith("/edit")) return "Edit Food Item";
  return "Provider Panel";
}

const notifIcon: Record<ProviderNotificationType, string> = {
  order: "bg-blue-50 text-blue-600",
  subscription: "bg-emerald-50 text-emerald-600",
  payment: "bg-violet-50 text-violet-600",
  review: "bg-amber-50 text-amber-600",
  system: "bg-zinc-100 text-zinc-600",
};

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { profile, availability, setAvailability, notifications, markAllNotificationsRead, markNotificationRead } = useProviderStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6">
      <button onClick={onMenuClick} className="rounded-lg p-2 text-zinc-600 hover:bg-muted lg:hidden" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0">
        <h1 className="truncate text-base font-bold text-zinc-900 sm:text-lg">{titleFor(pathname)}</h1>
        <p className="hidden text-xs text-zinc-400 sm:block">{profile.businessName} · Ahmedabad</p>
      </div>

      {/* Search */}
      <div className="relative ml-auto hidden w-64 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          placeholder="Search orders, customers..."
          className="h-9 w-full rounded-full border border-border bg-muted/50 pl-9 pr-3 text-sm outline-none focus:border-brand-400 focus:bg-white"
          onKeyDown={(e) => {
            if (e.key === "Enter") router.push("/provider/orders");
          }}
        />
      </div>

      {/* Availability toggle */}
      <button
        onClick={() => {
          setAvailability({ ...availability, isOpen: !availability.isOpen, ordersPaused: availability.isOpen ? availability.ordersPaused : false });
          toast(availability.isOpen ? "Your store is now marked closed" : "Your store is now open", "info");
        }}
        className={cn(
          "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold sm:flex",
          availability.isOpen && !availability.ordersPaused
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-amber-200 bg-amber-50 text-amber-700"
        )}
      >
        {availability.isOpen && !availability.ordersPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
        {availability.isOpen && !availability.ordersPaused ? "Open" : "Closed"}
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative rounded-lg p-2 text-zinc-600 hover:bg-muted"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </button>
        {notifOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            <div className="absolute right-0 top-11 z-50 w-80 rounded-xl border border-border bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">Notifications</p>
                <button onClick={markAllNotificationsRead} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.slice(0, 8).map((n) => (
                  <button
                    key={n.id}
                    onClick={() => { markNotificationRead(n.id); if (n.link) { setNotifOpen(false); router.push(n.link); } }}
                    className={cn("flex w-full gap-3 px-4 py-3 text-left hover:bg-muted/50", !n.read && "bg-brand-50/40")}
                  >
                    <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full", notifIcon[n.type])}>
                      <Bell className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-zinc-900">{n.title}</span>
                      <span className="block truncate text-xs text-zinc-500">{n.body}</span>
                      <span className="text-[10px] text-zinc-400">{formatDateTime(n.createdAt)}</span>
                    </span>
                  </button>
                ))}
              </div>
              <Link href="/provider/notifications" onClick={() => setNotifOpen(false)} className={cn(buttonClasses({ variant: "ghost", size: "sm" }), "w-full border-t border-border rounded-none")}>
                View all
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative">
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 hover:bg-muted"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            {profile.ownerName.split(" ").map((n) => n[0]).join("")}
          </span>
          <span className="hidden max-w-[120px] truncate text-sm font-medium text-zinc-800 md:inline">{profile.ownerName}</span>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </button>
        {profileOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
            <div className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-border bg-white py-1.5 shadow-xl">
              <div className="border-b border-border px-4 py-2.5">
                <p className="truncate text-sm font-semibold text-zinc-900">{profile.businessName}</p>
                <p className="truncate text-xs text-zinc-500">{profile.phone}</p>
              </div>
              <Link href="/provider/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-muted">
                <UserCircle className="h-4 w-4" /> Business profile
              </Link>
              <Link href="/provider/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-muted">
                <Settings className="h-4 w-4" /> Settings
              </Link>
              <button
                onClick={() => { toast("Logged out (demo)", "info"); router.push("/provider/login"); }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
