"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bike,
  CalendarDays,
  ClipboardList,
  Crown,
  IndianRupee,
  Package,
  Pause,
  Play,
  Plus,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import {
  providerCustomersSeed,
  providerSubsSeed,
  weeklyOrdersSeed,
  weeklyRevenueSeed,
} from "@/lib/provider/mock-data";
import { formatINR, formatDate } from "@/lib/utils";
import { PageHeader, StatCard, StatusBadge, BarChart, LineChart } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toISODate } from "@/lib/utils";

export default function ProviderDashboardPage() {
  const { orders, availability, setAvailability, profile, menuItems } = useProviderStore();
  const { toast } = useToast();

  const today = toISODate(new Date());
  const todayOrders = orders.filter((o) => o.scheduledDate === today);
  const pendingOrders = orders.filter((o) => ["new", "accepted", "preparing"].includes(o.status));
  const completedToday = todayOrders.filter((o) => o.status === "delivered").length;
  const todayEarnings = todayOrders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0);
  const monthlyEarnings = 48650;
  const activeSubs = providerSubsSeed.filter((s) => s.status === "active").length;

  const recentOrders = [...orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt)).slice(0, 6);
  const upcomingMeals = providerSubsSeed
    .filter((s) => s.status === "active")
    .slice(0, 5);

  // popular items by order frequency
  const popularity = new Map<string, { name: string; count: number; revenue: number }>();
  orders.forEach((o) =>
    o.items.forEach((i) => {
      const cur = popularity.get(i.foodId) ?? { name: i.name, count: 0, revenue: 0 };
      cur.count += i.quantity;
      cur.revenue += i.price * i.quantity;
      popularity.set(i.foodId, cur);
    })
  );
  const topItems = [...popularity.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  const maxCount = topItems[0]?.count ?? 1;

  const togglePause = () => {
    setAvailability({ ...availability, ordersPaused: !availability.ordersPaused });
    toast(availability.ordersPaused ? "Order intake resumed" : "Orders paused temporarily", "info");
  };

  return (
    <div>
      <PageHeader
        title={`Namaste, ${profile.ownerName.split(" ")[0]}!`}
        subtitle={`${profile.businessName} · ${formatDate(today)}`}
        actions={
          <>
            <Link href="/provider/menu/add" className={buttonClasses({ variant: "outline" })}>
              <Plus className="h-4 w-4" /> Add item
            </Link>
            <Link href="/provider/daily-menu" className={buttonClasses()}>
              <CalendarDays className="h-4 w-4" /> Today’s menu
            </Link>
          </>
        }
      />

      {/* Status banner */}
      <Card
        className={cn(
          "mb-6 flex flex-wrap items-center justify-between gap-3 border p-4",
          availability.isOpen && !availability.ordersPaused
            ? "border-emerald-200 bg-emerald-50/50"
            : "border-amber-200 bg-amber-50/50"
        )}
      >
        <div className="flex items-center gap-3">
          <span className={cn("flex h-10 w-10 items-center justify-center rounded-full", availability.isOpen && !availability.ordersPaused ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
            {availability.isOpen && !availability.ordersPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </span>
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              {availability.isOpen && !availability.ordersPaused ? "Accepting orders" : "Orders paused"}
            </p>
            <p className="text-xs text-zinc-500">
              {availability.isOpen && !availability.ordersPaused
                ? `${todayOrders.length} orders scheduled today · ${menuItems.filter((m) => m.isAvailable).length} items live`
                : "Customers can't place new orders right now"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={togglePause}>
            {availability.ordersPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {availability.ordersPaused ? "Resume orders" : "Pause orders"}
          </Button>
          <Link href="/provider/availability" className={buttonClasses({ size: "sm", variant: "ghost" })}>
            Manage <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Card>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={ClipboardList} label="Today's orders" value={String(todayOrders.length)} sub={`${pendingOrders.length} pending`} href="/provider/orders" accent="blue" />
        <StatCard icon={Package} label="Completed today" value={String(completedToday)} href="/provider/orders" accent="emerald" />
        <StatCard icon={IndianRupee} label="Today's earnings" value={formatINR(todayEarnings)} accent="brand" />
        <StatCard icon={TrendingUp} label="Monthly earnings" value={formatINR(monthlyEarnings)} sub="commission deducted" href="/provider/earnings" accent="violet" />
        <StatCard icon={Crown} label="Active subscriptions" value={String(activeSubs)} href="/provider/subscriptions" accent="amber" />
        <StatCard icon={Users} label="Total customers" value={String(providerCustomersSeed.length)} href="/provider/customers" accent="blue" />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">Weekly orders</h3>
            <span className="text-xs text-zinc-400">Last 7 days</span>
          </div>
          <BarChart data={weeklyOrdersSeed} formatValue={(v) => `${v}`} />
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">Weekly revenue</h3>
            <span className="text-xs text-zinc-400">Gross</span>
          </div>
          <LineChart data={weeklyRevenueSeed} formatValue={(v) => `₹${(v / 1000).toFixed(1)}k`} />
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* Recent orders */}
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">Recent orders</h3>
            <Link href="/provider/orders" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {recentOrders.map((o) => (
              <Link key={o.id} href={`/provider/orders/${o.id}`} className="flex items-center gap-3 py-3 hover:bg-muted/30 -mx-2 px-2 rounded-lg">
                <FoodImage src={o.items[0]?.image ?? ""} alt={o.customerName} width={44} height={44} className="h-11 w-11 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">#{o.orderNumber} · {o.customerName}</p>
                  <p className="text-xs text-zinc-500">
                    {o.items.length} item{o.items.length > 1 ? "s" : ""} · {o.fulfillment === "delivery" ? "Delivery" : "Pickup"} · {o.scheduledTime}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-zinc-900">{formatINR(o.total)}</p>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>

        {/* Right column */}
        <div className="space-y-4">
          {/* Upcoming subscription meals */}
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-zinc-900">Upcoming meals</h3>
              <Link href="/provider/subscriptions" className="text-xs font-medium text-brand-600 hover:underline">All</Link>
            </div>
            <div className="space-y-2.5">
              {upcomingMeals.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900">{s.customerName}</p>
                    <p className="truncate text-xs text-zinc-500">{s.planName} · {s.mealsPerDay} meal{s.mealsPerDay > 1 ? "s" : ""}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-zinc-500">{s.nextDelivery ? formatDate(s.nextDelivery) : "—"}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Popular items */}
          <Card className="p-5">
            <h3 className="mb-3 font-semibold text-zinc-900">Popular items</h3>
            <div className="space-y-3">
              {topItems.map((item, i) => (
                <div key={i}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="truncate font-medium text-zinc-700">{item.name}</span>
                    <span className="text-zinc-400">{item.count} sold</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-brand-400" style={{ width: `${(item.count / maxCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick actions */}
          <Card className="p-5">
            <h3 className="mb-3 font-semibold text-zinc-900">Quick actions</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href: "/provider/orders", label: "View orders", icon: ClipboardList },
                { href: "/provider/menu/add", label: "Add food", icon: Plus },
                { href: "/provider/daily-menu", label: "Daily menu", icon: CalendarDays },
                { href: "/provider/subscription-plans/add", label: "New plan", icon: Crown },
                { href: "/provider/offers", label: "Create offer", icon: Store },
                { href: "/provider/reports", label: "Reports", icon: Bike },
              ].map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700"
                >
                  <a.icon className="h-4 w-4" /> {a.label}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
