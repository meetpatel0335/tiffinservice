"use client";

import {
  BadgeCheck,
  BarChart3,
  Building2,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileText,
  FolderTree,
  HandCoins,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  MessageSquareWarning,
  Newspaper,
  Percent,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/providers", label: "Providers", icon: Building2 },
      { href: "/admin/provider-approvals", label: "Provider Approvals", icon: UserCheck },
      { href: "/admin/provider-verification", label: "Verification", icon: ShieldCheck },
      { href: "/admin/administrators", label: "Administrators", icon: UserCog },
    ],
  },
  {
    label: "Marketplace",
    items: [
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/locations", label: "Locations", icon: MapPin },
      { href: "/admin/orders", label: "Orders", icon: ClipboardList },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: BadgeCheck },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
      { href: "/admin/complaints", label: "Complaints", icon: MessageSquareWarning },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/admin/commissions", label: "Commissions", icon: Percent },
      { href: "/admin/payouts", label: "Payouts", icon: Wallet },
      { href: "/admin/offers", label: "Coupons & Offers", icon: Tag },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/admin/notifications", label: "Notifications", icon: Newspaper },
      { href: "/admin/content", label: "Content", icon: FileText },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      { href: "/admin/settings", label: "Settings", icon: Settings },
      { href: "/admin/support", label: "Help & Support", icon: LifeBuoy },
    ],
  },
];

export function AdminSidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Overview: true, People: true, Marketplace: true, Finance: true, Platform: true,
  });

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-white transition-all duration-200",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      {/* Logo */}
      <div className={cn("flex h-16 items-center border-b border-border", collapsed ? "justify-center px-2" : "gap-2 px-4")}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
          <ShieldCheck className="h-5 w-5" />
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-zinc-900">TiffinWala</p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {navGroups.map((group) => {
          const open = openGroups[group.label] ?? true;
          return (
            <div key={group.label} className="mb-1">
              {!collapsed && (
                <button
                  onClick={() => setOpenGroups((g) => ({ ...g, [group.label]: !open }))}
                  className="flex w-full items-center justify-between px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-600"
                >
                  {group.label}
                  <ChevronDown className={cn("h-3 w-3 transition-transform", !open && "-rotate-90")} />
                </button>
              )}
              {(collapsed || open) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          collapsed && "justify-center px-0",
                          active ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted hover:text-zinc-900"
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={cn("border-t border-border p-3", collapsed && "flex justify-center")}>
        <Link
          href="/provider/dashboard"
          className={cn(
            "flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-zinc-500 hover:bg-muted",
            collapsed && "justify-center"
          )}
          title="Switch to Provider Panel"
        >
          <HandCoins className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">Provider demo</span>}
        </Link>
      </div>
    </aside>
  );
}
