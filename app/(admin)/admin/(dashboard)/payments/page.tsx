"use client";

import { useMemo, useState } from "react";
import { CreditCard, Search } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";

const typeTabs = [
  { key: "all", label: "All" },
  { key: "order", label: "Orders" },
  { key: "subscription", label: "Subscriptions" },
] as const;

const statusTabs = [
  { key: "all", label: "All statuses" },
  { key: "paid", label: "Paid" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
  { key: "refunded", label: "Refunded" },
] as const;

const methodTabs = [
  { key: "all", label: "All methods" },
  { key: "upi", label: "UPI" },
  { key: "card", label: "Card" },
  { key: "netbanking", label: "NetBanking" },
  { key: "cod", label: "COD" },
] as const;

export default function AdminPaymentsPage() {
  const { payments } = useAdminStore();
  const [type, setType] = useState<(typeof typeTabs)[number]["key"]>("all");
  const [status, setStatus] = useState<(typeof statusTabs)[number]["key"]>("all");
  const [method, setMethod] = useState<(typeof methodTabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const matchType = type === "all" || p.type === type;
      const matchStatus = status === "all" || p.status === status;
      const matchMethod = method === "all" || p.method === method;
      const matchSearch = !q || p.transactionId.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q) || (p.providerName ?? "").toLowerCase().includes(q);
      return matchType && matchStatus && matchMethod && matchSearch;
    });
  }, [payments, type, status, method, search]);

  const totals = useMemo(() => ({
    collected: payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0),
    refunded: payments.filter((p) => p.status === "refunded").reduce((s, p) => s + p.amount, 0),
  }), [payments]);

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle={`${payments.length} transactions · ${formatINR(totals.collected)} collected · ${formatINR(totals.refunded)} refunded`}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {typeTabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setType(t.key)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
              type === t.key ? "bg-zinc-900 text-white" : "bg-muted text-zinc-600 hover:bg-zinc-200"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search transaction, customer or provider..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-40">
          {statusTabs.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </Select>
        <Select value={method} onChange={(e) => setMethod(e.target.value as typeof method)} className="sm:w-40">
          {methodTabs.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<CreditCard className="h-10 w-10" />} title="No transactions" description="Payments matching your filters will appear here." />
        ) : (
          <Table head={["Transaction", "Type", "Customer", "Provider", "Amount", "Method", "Date", "Status", "Refund"]}>
            {filtered.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <p className="font-mono text-xs font-medium text-zinc-800">{p.transactionId}</p>
                  <p className="text-[10px] text-zinc-400">{p.id.toUpperCase()}</p>
                </Td>
                <Td><Badge className={cn("capitalize", p.type === "order" ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700")}>{p.type}</Badge></Td>
                <Td className="font-medium text-zinc-800">{p.customerName}</Td>
                <Td className="max-w-36 truncate text-zinc-500">{p.providerName ?? "—"}</Td>
                <Td className="font-medium">{formatINR(p.amount)}</Td>
                <Td className="text-zinc-500 capitalize">{p.method}</Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(p.date)}</Td>
                <Td><AdminStatusBadge status={p.status} /></Td>
                <Td className="text-xs text-zinc-500">{p.refundStatus === "none" ? "—" : p.refundStatus}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
