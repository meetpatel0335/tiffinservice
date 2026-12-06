"use client";

import { useMemo, useState } from "react";
import { Download, IndianRupee, Store, TrendingUp, Users } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatCard, LineChart, BarChart, Table, Td, AdminStatusBadge } from "@/components/admin/shared";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatINR, formatDayLabel } from "@/lib/utils";

const ranges = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
] as const;

export default function AdminReportsPage() {
  const { orders, subscriptions, customers, providers, payments, categories } = useAdminStore();
  const { toast } = useToast();
  const [range, setRange] = useState<(typeof ranges)[number]["key"]>("30d");

  const days = ranges.find((r) => r.key === range)!.days;
  const windowDays = Math.min(days, 30);

  const series = useMemo(() => {
    return Array.from({ length: windowDays }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (windowDays - 1 - i));
      const iso = d.toISOString().slice(0, 10);
      const dayOrders = orders.filter((o) => o.orderDate.startsWith(iso));
      const dayRevenue = dayOrders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0)
        + subscriptions.filter((s) => s.startDate === iso && s.paymentStatus === "paid").reduce((s, x) => s + x.totalPrice, 0);
      return {
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        orders: dayOrders.length,
        revenue: dayRevenue,
      };
    });
  }, [orders, subscriptions, windowDays]);

  const revenueData = series.map((s) => ({ label: s.label, value: s.revenue }));
  const orderData = series.map((s) => ({ label: s.label, value: s.orders }));

  const totals = useMemo(() => {
    const paid = payments.filter((p) => p.status === "paid");
    return {
      revenue: paid.reduce((s, p) => s + p.amount, 0),
      orders: orders.length,
      customers: customers.length,
      providers: providers.length,
      subscriptions: subscriptions.filter((s) => s.status === "active").length,
      aov: orders.length ? orders.reduce((s, o) => s + o.total, 0) / orders.length : 0,
    };
  }, [payments, orders, customers, providers, subscriptions]);

  const topProviders = useMemo(() => {
    return [...providers]
      .sort((a, b) => b.totalOrders - a.totalOrders)
      .slice(0, 5)
      .map((p) => ({ label: p.businessName, value: p.totalOrders }));
  }, [providers]);

  const topCategories = useMemo(() => {
    return categories
      .filter((c) => c.providerCount > 0)
      .sort((a, b) => b.providerCount - a.providerCount)
      .slice(0, 6)
      .map((c) => ({ label: c.name, value: c.providerCount }));
  }, [categories]);

  const exportReport = () => {
    const csv = [
      "Metric,Value",
      `Revenue,${totals.revenue}`,
      `Orders,${totals.orders}`,
      `Customers,${totals.customers}`,
      `Providers,${totals.providers}`,
      `Active subscriptions,${totals.subscriptions}`,
      `Avg order value,${totals.aov.toFixed(2)}`,
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tiffinwala-report-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Report exported", "success");
  };

  return (
    <div>
      <PageHeader
        title="Reports & analytics"
        subtitle="Marketplace performance overview"
        actions={
          <div className="flex items-center gap-2">
            <Select value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="w-40">
              {ranges.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
            </Select>
            <button onClick={exportReport} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-muted">
              <Download className="h-4 w-4" /> Export
            </button>
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={IndianRupee} label="Revenue" value={formatINR(totals.revenue)} sub="All payments" accent="emerald" />
        <StatCard icon={TrendingUp} label="Orders" value={String(totals.orders)} sub="Total" accent="brand" />
        <StatCard icon={Users} label="Customers" value={String(totals.customers)} sub="Registered" accent="blue" />
        <StatCard icon={Store} label="Providers" value={String(totals.providers)} sub="On platform" accent="violet" />
        <StatCard icon={Users} label="Active subs" value={String(totals.subscriptions)} sub="Subscriptions" accent="amber" />
        <StatCard icon={TrendingUp} label="Avg order" value={formatINR(Math.round(totals.aov))} sub="Order value" accent="brand" />
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Revenue trend</h2>
          <LineChart data={revenueData} height={200} formatValue={formatINR} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Orders trend</h2>
          <LineChart data={orderData} height={200} formatValue={(v) => `${v} orders`} />
        </Card>
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Top providers by orders</h2>
          <BarChart data={topProviders} height={180} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Category coverage</h2>
          <BarChart data={topCategories} height={180} />
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Recent orders</h2>
          <Table head={["Order", "Customer", "Provider", "Total", "Status"]}>
            {orders.slice(0, 6).map((o) => (
              <tr key={o.id} className="hover:bg-muted/40">
                <Td className="font-mono text-xs text-zinc-500">{o.orderNumber}</Td>
                <Td className="font-medium text-zinc-800">{o.customerName}</Td>
                <Td className="max-w-36 truncate text-zinc-500">{o.providerName}</Td>
                <Td className="font-medium">{formatINR(o.total)}</Td>
                <Td><AdminStatusBadge status={o.status} /></Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Top customers by spend</h2>
          <Table head={["Customer", "Orders", "Spent", "Joined"]}>
            {[...customers].sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 6).map((c) => (
              <tr key={c.id} className="hover:bg-muted/40">
                <Td className="font-medium text-zinc-800">{c.name}</Td>
                <Td>{c.totalOrders}</Td>
                <Td className="font-medium">{formatINR(c.totalSpent)}</Td>
                <Td className="text-xs text-zinc-500">{formatDayLabel(c.registeredAt)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  );
}
