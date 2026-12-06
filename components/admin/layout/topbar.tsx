"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  CircleUserRound,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  User,
} from "lucide-react";
import { useToast } from "@/lib/store";
import { cn } from "@/lib/utils";
import { adminProfile } from "@/lib/admin/mock-data";
import { AdminSidebar } from "@/components/admin/layout/sidebar";
import { Avatar } from "@/components/shared/avatar";

const pageTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/customers": "Customers",
  "/admin/providers": "Providers",
  "/admin/provider-approvals": "Provider Approvals",
  "/admin/provider-verification": "Provider Verification",
  "/admin/administrators": "Administrators",
  "/admin/categories": "Categories",
  "/admin/locations": "Locations",
  "/admin/orders": "Orders",
  "/admin/subscriptions": "Subscriptions",
  "/admin/payments": "Payments",
  "/admin/commissions": "Commissions",
  "/admin/payouts": "Payouts",
  "/admin/reviews": "Reviews",
  "/admin/complaints": "Complaints",
  "/admin/offers": "Coupons & Offers",
  "/admin/notifications": "Notifications",
  "/admin/content": "Content Management",
  "/admin/reports": "Reports & Analytics",
  "/admin/settings": "Platform Settings",
  "/admin/profile": "Admin Profile",
  "/admin/support": "Help & Support",
};

function titleFor(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  for (const [base, title] of Object.entries(pageTitles)) {
    if (pathname.startsWith(base + "/")) return title;
  }
  return "Admin";
}

export function AdminTopbar({
  collapsed,
  onToggleSidebar,
  onOpenMobileNav,
}: {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileNav: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const title = titleFor(pathname);
  const unreadCount = 3;

  const logout = () => {
    toast("Logged out (mock)", "info");
    router.push("/admin/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-white/90 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onOpenMobileNav}
        className="rounded-lg p-2 text-zinc-500 hover:bg-muted lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>
      <button
        onClick={onToggleSidebar}
        className="hidden rounded-lg p-2 text-zinc-500 hover:bg-muted lg:block"
        aria-label="Toggle sidebar"
      >
        {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-bold text-zinc-900 sm:text-lg">{title}</h1>
        <nav className="hidden items-center gap-1 text-xs text-zinc-400 sm:flex">
          <Link href="/admin/dashboard" className="hover:text-zinc-600">Admin</Link>
          <span>/</span>
          <span className="text-zinc-500">{title}</span>
        </nav>
      </div>

      {/* Search */}
      <div className="relative hidden md:block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          placeholder="Search admin..."
          className="h-9 w-52 rounded-lg border border-border bg-muted/50 pl-9 pr-3 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 lg:w-64"
        />
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="relative rounded-lg p-2 text-zinc-500 hover:bg-muted"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
        {notifOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-border bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">Notifications</p>
                <button className="flex items-center gap-1 text-xs text-brand-600 hover:underline" onClick={() => { setNotifOpen(false); }}>
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {[
                  { title: "New provider application", body: "Suresh Kitchen applied for onboarding", time: "10m ago" },
                  { title: "Payout request", body: "Punjabi Da Dhaba requested ₹48,250 payout", time: "1h ago" },
                  { title: "Complaint escalated", body: "High-priority complaint #CMP-1001", time: "3h ago" },
                ].map((n, i) => (
                  <div key={i} className="border-b border-border px-4 py-3 last:border-0 hover:bg-muted/50">
                    <p className="text-sm font-medium text-zinc-800">{n.title}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{n.body}</p>
                    <p className="mt-1 text-[10px] text-zinc-400">{n.time}</p>
                  </div>
                ))}
              </div>
              <Link href="/admin/notifications" onClick={() => setNotifOpen(false)} className="block border-t border-border px-4 py-2.5 text-center text-xs font-medium text-brand-600 hover:bg-muted/50">
                View all notifications
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative">
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted"
        >
          <Avatar name={adminProfile.name} size="sm" />
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-tight text-zinc-900">{adminProfile.name}</p>
            <p className="text-[10px] capitalize leading-tight text-zinc-400">{adminProfile.role.replace("_", " ")}</p>
          </div>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </button>
        {profileOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-white py-1 shadow-lg">
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">{adminProfile.name}</p>
                <p className="text-xs text-zinc-500">{adminProfile.email}</p>
              </div>
              <Link href="/admin/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-muted">
                <User className="h-4 w-4" /> My profile
              </Link>
              <Link href="/admin/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-700 hover:bg-muted">
                <CircleUserRound className="h-4 w-4" /> Settings
              </Link>
              <button onClick={logout} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

export function AdminDashboardShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <div className="fixed inset-y-0 left-0 z-40">
          <AdminSidebar collapsed={collapsed} />
        </div>
        <div className={cn("shrink-0 transition-all duration-200", collapsed ? "w-[68px]" : "w-64")} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 shadow-xl">
            <AdminSidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
