"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarRange, Search } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";

const statusTabs = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "paused", label: "Paused" },
  { key: "expired", label: "Expired" },
  { key: "cancelled", label: "Cancelled" },
] as const;

const paymentTabs = [
  { key: "all", label: "All payments" },
  { key: "paid", label: "Paid" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
  { key: "refunded", label: "Refunded" },
] as const;

export default function AdminSubscriptionsPage() {
  const { subscriptions } = useAdminStore();
  const [tab, setTab] = useState<(typeof statusTabs)[number]["key"]>("all");
  const [payment, setPayment] = useState<(typeof paymentTabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscriptions.filter((s) => {
      const matchTab = tab === "all" || s.status === tab;
      const matchPay = payment === "all" || s.paymentStatus === payment;
      const matchSearch = !q || s.id.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q) || s.providerName.toLowerCase().includes(q) || s.planName.toLowerCase().includes(q);
      return matchTab && matchPay && matchSearch;
    });
  }, [subscriptions, tab, payment, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: subscriptions.length };
    for (const s of subscriptions) c[s.status] = (c[s.status] ?? 0) + 1;
    return c;
  }, [subscriptions]);

  return (
    <div>
      <PageHeader title="Subscriptions" subtitle={`${subscriptions.length} marketplace subscriptions`} />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {statusTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                tab === t.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-[10px]", tab === t.key ? "bg-white/20" : "bg-muted")}>{counts[t.key] ?? 0}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search subscription, customer, provider or plan..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={payment} onChange={(e) => setPayment(e.target.value as typeof payment)} className="sm:w-44">
          {paymentTabs.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<CalendarRange className="h-10 w-10" />} title="No subscriptions" description="Subscriptions matching your filters will appear here." />
        ) : (
          <Table head={["Subscription", "Customer", "Provider", "Plan", "Dates", "Meals", "Price", "Payment", "Status"]}>
            {filtered.map((s) => (
              <tr key={s.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-mono text-xs">
                  <Link href={`/admin/subscriptions/${s.id}`} className="font-semibold text-brand-600 hover:underline">{s.id.toUpperCase()}</Link>
                </Td>
                <Td className="font-medium text-zinc-800">{s.customerName}</Td>
                <Td className="max-w-36 truncate text-zinc-500">{s.providerName}</Td>
                <Td className="max-w-36 truncate text-zinc-500">{s.planName}</Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(s.startDate)} → {formatDayLabel(s.endDate)}</Td>
                <Td>{s.completedMeals}/{s.totalMeals}</Td>
                <Td className="font-medium">{formatINR(s.price)}</Td>
                <Td><AdminStatusBadge status={s.paymentStatus} /></Td>
                <Td><AdminStatusBadge status={s.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
