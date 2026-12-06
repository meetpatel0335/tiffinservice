"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  Bell,
  Bike,
  Calendar,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  CreditCard,
  Crown,
  HandCoins,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Menu as MenuIcon,
  Package,
  Settings,
  Star,
  Store,
  Tag,
  UserCircle,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProviderStore } from "@/lib/provider/store";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  label: string;
  icon: typeof LayoutDashboard;
  items: NavItem[];
}

const nav: (NavItem | NavGroup)[] = [
  { href: "/provider/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    label: "Business",
    icon: Store,
    items: [
      { href: "/provider/profile", label: "Business Profile", icon: UserCircle },
      { href: "/provider/location", label: "Location", icon: MapPin },
      { href: "/provider/service-areas", label: "Service Areas", icon: MapPin },
      { href: "/provider/timings", label: "Timings", icon: Clock },
      { href: "/provider/availability", label: "Availability", icon: Package },
    ],
  },
  {
    label: "Menu",
    icon: MenuIcon,
    items: [
      { href: "/provider/menu", label: "Menu Management", icon: ClipboardList },
      { href: "/provider/daily-menu", label: "Daily Menu", icon: Calendar },
      { href: "/provider/weekly-menu", label: "Weekly Menu", icon: CalendarDays },
    ],
  },
  {
    label: "Sales",
    icon: Package,
    items: [
      { href: "/provider/orders", label: "Orders", icon: ClipboardList },
      { href: "/provider/pickup", label: "Pickup", icon: Store },
      { href: "/provider/delivery", label: "Delivery", icon: Bike },
    ],
  },
  {
    label: "Customers",
    icon: Users,
    items: [
      { href: "/provider/customers", label: "Customers", icon: Users },
      { href: "/provider/subscriptions", label: "Subscriptions", icon: Crown },
    ],
  },
  {
    label: "Money",
    icon: Wallet,
    items: [
      { href: "/provider/payments", label: "Payments", icon: CreditCard },
      { href: "/provider/earnings", label: "Earnings & Payouts", icon: HandCoins },
    ],
  },
  {
    label: "Growth",
    icon: BarChart3,
    items: [
      { href: "/provider/reviews", label: "Reviews", icon: Star },
      { href: "/provider/offers", label: "Offers", icon: Tag },
      { href: "/provider/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    icon: Settings,
    items: [
      { href: "/provider/notifications", label: "Notifications", icon: Bell },
      { href: "/provider/settings", label: "Settings", icon: Settings },
      { href: "/provider/support", label: "Help & Support", icon: HelpCircle },
    ],
  },
];

function isGroup(item: NavItem | NavGroup): item is NavGroup {
  return "items" in item;
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { availability } = useProviderStore();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (label: string) =>
    setOpenGroups((g) => ({ ...g, [label]: !g[label] }));

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const groupHasActive = (g: NavGroup) => g.items.some((i) => isActive(i.href));

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link href="/provider/dashboard" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
              <Store className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight">
              Tiffin<span className="text-brand-500">Wala</span>
              <span className="ml-1.5 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500">PROVIDER</span>
            </span>
          </Link>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 hover:bg-muted lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {nav.map((item) => {
              if (!isGroup(item)) {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active ? "bg-brand-50 text-brand-700" : "text-zinc-600 hover:bg-muted hover:text-zinc-900"
                      )}
                    >
                      <item.icon className="h-4.5 w-4.5 shrink-0" />
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const expanded = openGroups[item.label] ?? groupHasActive(item);
              return (
                <li key={item.label}>
                  <button
                    onClick={() => toggleGroup(item.label)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      groupHasActive(item) ? "text-zinc-900" : "text-zinc-600 hover:bg-muted hover:text-zinc-900"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <item.icon className="h-4.5 w-4.5 shrink-0" />
                      {item.label}
                    </span>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
                  </button>
                  {expanded && (
                    <ul className="ml-4 mt-1 space-y-0.5 border-l border-border pl-3">
                      {item.items.map((sub) => {
                        const active = isActive(sub.href);
                        return (
                          <li key={sub.href}>
                            <Link
                              href={sub.href}
                              onClick={onClose}
                              className={cn(
                                "block rounded-lg px-3 py-2 text-sm transition-colors",
                                active ? "bg-brand-50 font-semibold text-brand-700" : "text-zinc-500 hover:bg-muted hover:text-zinc-800"
                              )}
                            >
                              {sub.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer status */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2.5">
            <span className={cn("h-2 w-2 rounded-full", availability.isOpen && !availability.ordersPaused ? "bg-emerald-500" : "bg-amber-500")} />
            <span className="text-xs font-medium text-zinc-600">
              {availability.isOpen && !availability.ordersPaused ? "Accepting orders" : "Orders paused"}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
