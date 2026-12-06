"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  CreditCard,
  MessageSquareWarning,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import {
  adminComplaintsSeed,
  adminCustomersSeed,
  categoryPopularitySeed,
  customerGrowthSeed,
  dashboardStatsSeed,
  ordersChartSeed,
  providerGrowthSeed,
  revenueChartSeed,
} from "@/lib/admin/mock-data";
import {
  BarChart,
  LineChart,
  PageHeader,
  StatCard,
  Table,
  Td,
} from "@/components/admin/shared";
import { AdminStatusBadge } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatINR, formatDayLabel } from "@/lib/utils";
import { useState } from "react";

export default function AdminDashboardPage() {
  const { providers, orders, applications } = useAdminStore();
  const [range, setRange] = useState("30d");

  const pendingApprovals = applications.filter((a) => a.status === "pending").length;
  const stats = {
    ...dashboardStatsSeed,
    totalCustomers: adminCustomersSeed.length + 1269,
    totalProviders: providers.length + 74,
    pendingApprovals,
    totalOrders: orders.length + 15400,
  };

  const recentOrders = [...orders].sort((a, b) => b.orderDate.localeCompare(a.orderDate)).slice(0, 6);
  const recentCustomers = [...adminCustomersSeed].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)).slice(0, 5);
  const pendingApps = applications.filter((a) => a.status === "pending").slice(0, 4);
  const openComplaints = adminComplaintsSeed.filter((c) => c.status !== "resolved").slice(0, 4);
  const maxOrders = Math.max(...categoryPopularitySeed.map((c) => c.orders));

  return (
    <div>
      <PageHeader
        title="Marketplace overview"
        subtitle="Real-time health of the TiffinWala platform"
        actions={
          <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-36">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="12m">Last 12 months</option>
          </Select>
        }
      />

      {/* Stat cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total customers" value={stats.totalCustomers.toLocaleString("en-IN")} sub="+84 this week" accent="brand" href="/admin/customers" />
        <StatCard icon={Building2} label="Total providers" value={String(stats.totalProviders)} sub={`${pendingApprovals} pending approval`} accent="blue" href="/admin/providers" />
        <StatCard icon={ClipboardList} label="Total orders" value={stats.totalOrders.toLocaleString("en-IN")} sub="+12% vs last month" accent="emerald" href="/admin/orders" />
        <StatCard icon={BadgeCheck} label="Active subscriptions" value={String(stats.activeSubscriptions)} sub="Recurring revenue" accent="violet" href="/admin/subscriptions" />
        <StatCard icon={TrendingUp} label="Total revenue" value={formatINR(stats.totalRevenue)} sub="All time" accent="emerald" href="/admin/reports" />
        <StatCard icon={CreditCard} label="Commission earned" value={formatINR(stats.platformCommission)} sub="15% avg rate" accent="amber" href="/admin/commissions" />
        <StatCard icon={Wallet} label="Pending payouts" value={formatINR(stats.pendingPayouts)} sub="To providers" accent="amber" href="/admin/payouts" />
        <StatCard icon={UserCheck} label="Pending approvals" value={String(stats.pendingApprovals)} sub="Provider applications" accent="blue" href="/admin/provider-approvals" />
      </div>

      {/* Charts */}
      <div className="mb-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-zinc-900">Revenue</h2>
            <Badge className="bg-emerald-50 text-emerald-700">+12.4%</Badge>
          </div>
          <LineChart data={revenueChartSeed} formatValue={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-zinc-900">Orders</h2>
            <Badge className="bg-emerald-50 text-emerald-700">+9.8%</Badge>
          </div>
          <BarChart data={ordersChartSeed} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Customer growth</h2>
          <LineChart data={customerGrowthSeed} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Provider growth</h2>
          <LineChart data={providerGrowthSeed} />
        </Card>
      </div>

      {/* Lists row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Recent orders */}
        <Card>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-zinc-900">Recent orders</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <Table head={["Order", "Customer", "Provider", "Amount", "Status"]}>
            {recentOrders.map((o) => (
              <tr key={o.id} className="hover:bg-muted/40">
                <Td className="font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="text-brand-600 hover:underline">{o.orderNumber}</Link>
                </Td>
                <Td>{o.customerName}</Td>
                <Td className="max-w-28 truncate text-zinc-500">{o.providerName}</Td>
                <Td className="font-medium">{formatINR(o.total)}</Td>
                <Td><AdminStatusBadge status={o.status} /></Td>
              </tr>
            ))}
          </Table>
        </Card>

        {/* Pending approvals */}
        <Card>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-zinc-900">Pending approvals</h2>
            <Link href="/admin/provider-approvals" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {pendingApps.map((app) => {
              const provider = providers.find((p) => p.id === app.providerId);
              return (
                <div key={app.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={provider?.businessName ?? "?"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800">{provider?.businessName ?? app.providerId}</p>
                    <p className="text-xs text-zinc-400">Submitted {formatDayLabel(app.submittedAt)}</p>
                  </div>
                  <Link href="/admin/provider-approvals" className={buttonClasses({ variant: "outline", size: "sm" })}>Review</Link>
                </div>
              );
            })}
            {pendingApps.length === 0 && <p className="px-5 py-6 text-sm text-zinc-400">No pending applications.</p>}
          </div>
        </Card>

        {/* Recent customers */}
        <Card>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-zinc-900">New customers</h2>
            <Link href="/admin/customers" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentCustomers.map((c) => (
              <Link key={c.id} href={`/admin/customers/${c.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/50">
                <Avatar name={c.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-800">{c.name}</p>
                  <p className="truncate text-xs text-zinc-400">{c.email}</p>
                </div>
                <span className="text-xs text-zinc-400">{formatDayLabel(c.registeredAt)}</span>
              </Link>
            ))}
          </div>
        </Card>

        {/* Complaints + categories */}
        <div className="space-y-5">
          <Card>
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
                <MessageSquareWarning className="h-4 w-4 text-red-500" /> Open complaints
              </h2>
              <Link href="/admin/complaints" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y divide-border">
              {openComplaints.map((c) => (
                <Link key={c.id} href="/admin/complaints" className="flex items-center gap-3 px-5 py-3 hover:bg-muted/50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800">{c.description.slice(0, 60)}…</p>
                    <p className="text-xs text-zinc-400">{c.customerName} → {c.providerName}</p>
                  </div>
                  <AdminStatusBadge status={c.priority} />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Popular categories</h2>
            <div className="space-y-2.5">
              {categoryPopularitySeed.map((cat) => (
                <div key={cat.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-700">{cat.name}</span>
                    <span className="text-zinc-400">{cat.orders.toLocaleString()} orders</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-zinc-900" style={{ width: `${(cat.orders / maxOrders) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
