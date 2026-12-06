"use client";

import { useMemo, useState } from "react";
import { BarChart3, Download, Users } from "lucide-react";
import { customerGrowthSeed, providerMenuSeed, weeklyOrdersSeed, weeklyRevenueSeed } from "@/lib/provider/mock-data";
import { useProviderStore } from "@/lib/provider/store";
import { PageHeader, BarChart, LineChart, StatCard } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useToast } from "@/lib/store";
import { formatINR } from "@/lib/utils";

type Range = "7d" | "30d" | "90d";

export default function ReportsPage() {
  const { toast } = useToast();
  const { orders, subscriptions, menuItems } = useProviderStore();
  const [range, setRange] = useState<Range>("7d");

  const revenue = range === "7d" ? weeklyRevenueSeed : range === "30d" ? weeklyRevenueSeed : weeklyRevenueSeed;
  const orderVolume = weeklyOrdersSeed;

  const popularItems = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      for (const item of o.items) counts.set(item.name, (counts.get(item.name) ?? 0) + item.quantity);
    }
    return [...counts.entries()]
      .map(([name, qty]) => ({ name, qty, item: menuItems.find((m) => m.name === name) ?? providerMenuSeed.find((m) => m.name === name) }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }, [orders, menuItems]);

  const maxQty = Math.max(...popularItems.map((p) => p.qty), 1);

  const exportReport = () => {
    toast("Report exported as CSV (mock)", "success");
  };

  return (
    <div>
      <PageHeader
        title="Reports & analytics"
        subtitle="Business performance insights"
        actions={
          <div className="flex gap-2">
            <Select value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="w-32">
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </Select>
            <Button size="sm" variant="outline" onClick={exportReport}>
              <Download className="h-4 w-4" /> Export
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BarChart3} label="Total orders" value={String(orders.length)} sub={`${orders.filter((o) => o.status === "delivered").length} delivered`} accent="brand" />
        <StatCard icon={BarChart3} label="Revenue" value={formatINR(orders.reduce((s, o) => s + o.total, 0))} sub="All orders" accent="emerald" />
        <StatCard icon={Users} label="Active subscribers" value={String(subscriptions.filter((s) => s.status === "active").length)} sub={`${subscriptions.filter((s) => s.status === "paused").length} paused`} accent="blue" />
        <StatCard icon={BarChart3} label="Avg order value" value={formatINR(Math.round(orders.reduce((s, o) => s + o.total, 0) / Math.max(orders.length, 1)))} sub="Per order" accent="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Revenue trend</h2>
          <LineChart data={revenue} formatValue={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Order volume</h2>
          <BarChart data={orderVolume} formatValue={(v) => `${v}`} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Popular food items</h2>
          <div className="space-y-3">
            {popularItems.map((p, i) => (
              <div key={p.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-800">
                    <span className="mr-2 text-zinc-400">{i + 1}.</span>{p.name}
                  </span>
                  <span className="text-zinc-500">{p.qty} sold</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-brand-400" style={{ width: `${(p.qty / maxQty) * 100}%` }} />
                </div>
              </div>
            ))}
            {popularItems.length === 0 && <p className="text-sm text-zinc-400">No sales data yet.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Customer growth</h2>
          <LineChart data={customerGrowthSeed} formatValue={(v) => `${v}`} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-zinc-500">New this month</p>
              <p className="text-lg font-bold text-zinc-900">+{customerGrowthSeed[customerGrowthSeed.length - 1]?.value ?? 0}</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-xs text-zinc-500">Retention</p>
              <p className="text-lg font-bold text-zinc-900">78%</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase text-zinc-500">Subscription performance</p>
            <div className="space-y-2">
              {[
                { label: "Active subscriptions", value: subscriptions.filter((s) => s.status === "active").length },
                { label: "Paused", value: subscriptions.filter((s) => s.status === "paused").length },
                { label: "Pending activation", value: subscriptions.filter((s) => s.status === "pending").length },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                  <span className="text-zinc-600">{row.label}</span>
                  <Badge className="bg-brand-50 text-brand-700">{row.value}</Badge>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
