"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, Search } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";

const tabs = ["all", "active", "paused", "pending", "expired", "cancelled"] as const;

export default function SubscriptionsPage() {
  const { subscriptions } = useProviderStore();
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const [search, setSearch] = useState("");
  const [fulfillment, setFulfillment] = useState("all");

  const filtered = useMemo(
    () =>
      subscriptions.filter((s) => {
        const matchTab = tab === "all" || s.status === tab;
        const matchSearch = s.customerName.toLowerCase().includes(search.toLowerCase()) || s.planName.toLowerCase().includes(search.toLowerCase());
        const matchF = fulfillment === "all" || s.fulfillment === fulfillment;
        return matchTab && matchSearch && matchF;
      }),
    [subscriptions, tab, search, fulfillment]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: subscriptions.length };
    for (const s of subscriptions) c[s.status] = (c[s.status] ?? 0) + 1;
    return c;
  }, [subscriptions]);

  return (
    <div>
      <PageHeader title="Subscriptions" subtitle="Recurring meal plan subscribers" />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors",
                tab === t ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t}
              <span className={cn("rounded-full px-1.5 text-[10px]", tab === t ? "bg-white/20" : "bg-muted")}>
                {counts[t] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search customer or plan..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)} className="sm:w-40">
          <option value="all">All types</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<CalendarClock className="h-10 w-10" />} title="No subscriptions" description="Subscriptions matching your filters will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <Link key={s.id} href={`/provider/subscriptions/${s.id}`}>
              <Card className="flex flex-wrap items-center gap-4 p-4 transition-shadow hover:shadow-md sm:px-5">
                <Avatar name={s.customerName} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-zinc-900">{s.customerName}</span>
                    <StatusBadge status={s.status} />
                    <Badge className="bg-muted text-zinc-600 capitalize">{s.fulfillment}</Badge>
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    {s.planName} · {s.mealsPerDay} meal{s.mealsPerDay > 1 ? "s" : ""}/day · {s.daysPerWeek} days/week
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {formatDayLabel(s.startDate)} → {formatDayLabel(s.endDate)}
                    {s.skippedDates.length > 0 && ` · ${s.skippedDates.length} skipped`}
                    {s.pausedDates.length > 0 && ` · ${s.pausedDates.length} paused days`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-zinc-900">{formatINR(s.pricePerMeal * s.mealsPerDay)}/day</p>
                  {s.nextDelivery && <p className="text-xs text-zinc-400">Next: {formatDayLabel(s.nextDelivery)}</p>}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
