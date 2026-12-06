"use client";

import { useMemo, useState } from "react";
import { CreditCard, Search } from "lucide-react";
import { providerPaymentsSeed } from "@/lib/provider/mock-data";
import { PageHeader, StatusBadge, Table, Td } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";

const tabs = ["all", "paid", "pending", "failed", "refunded"] as const;

export default function PaymentsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const filtered = useMemo(
    () =>
      providerPaymentsSeed.filter((p) => {
        const matchTab = tab === "all" || p.status === tab;
        const matchSearch = p.customerName.toLowerCase().includes(search.toLowerCase()) || p.transactionId.toLowerCase().includes(search.toLowerCase());
        const matchType = type === "all" || p.type === type;
        return matchTab && matchSearch && matchType;
      }),
    [search, tab, type]
  );

  const totals = useMemo(() => ({
    paid: providerPaymentsSeed.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0),
    pending: providerPaymentsSeed.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0),
    refunded: providerPaymentsSeed.filter((p) => p.status === "refunded").reduce((s, p) => s + p.amount, 0),
  }), []);

  return (
    <div>
      <PageHeader title="Payments" subtitle="All payment transactions" />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <Card className="p-4"><p className="text-xs text-zinc-500">Collected</p><p className="text-lg font-bold text-emerald-600">{formatINR(totals.paid)}</p></Card>
        <Card className="p-4"><p className="text-xs text-zinc-500">Pending</p><p className="text-lg font-bold text-amber-600">{formatINR(totals.pending)}</p></Card>
        <Card className="p-4"><p className="text-xs text-zinc-500">Refunded</p><p className="text-lg font-bold text-violet-600">{formatINR(totals.refunded)}</p></Card>
      </div>

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors",
                tab === t ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search customer or transaction ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={type} onChange={(e) => setType(e.target.value)} className="sm:w-44">
          <option value="all">All types</option>
          <option value="order">Orders</option>
          <option value="subscription">Subscriptions</option>
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<CreditCard className="h-10 w-10" />} title="No payments" description="Transactions matching your filters will appear here." />
        ) : (
          <Table head={["Transaction", "Customer", "Type", "Method", "Amount", "Status", "Date"]}>
            {filtered.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-mono text-xs">{p.transactionId}</Td>
                <Td className="font-medium text-zinc-800">{p.customerName}</Td>
                <Td><Badge className={cn("capitalize", p.type === "subscription" ? "bg-brand-50 text-brand-700" : "bg-muted text-zinc-600")}>{p.type}</Badge></Td>
                <Td className="capitalize">{p.method}</Td>
                <Td className="font-medium text-zinc-800">{formatINR(p.amount)}</Td>
                <Td><StatusBadge status={p.status} /></Td>
                <Td className="text-zinc-500">{formatDayLabel(p.date)}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
