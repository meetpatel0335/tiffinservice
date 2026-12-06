"use client";

import { useMemo, useState } from "react";
import { Banknote, Check, Clock, Eye, Search, X } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, StatCard, Table, Td } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { AdminPayout } from "@/types/admin";

const statusTabs = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "completed", label: "Completed" },
  { key: "failed", label: "Failed" },
] as const;

export default function AdminPayoutsPage() {
  const { payouts, setPayoutStatus } = useAdminStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof statusTabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminPayout | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payouts.filter((p) => {
      const matchTab = tab === "all" || p.status === tab;
      const matchSearch = !q || p.providerName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [payouts, tab, search]);

  const totals = useMemo(() => ({
    pending: payouts.filter((p) => p.status === "pending").reduce((s, p) => s + p.netAmount, 0),
    processing: payouts.filter((p) => p.status === "processing").reduce((s, p) => s + p.netAmount, 0),
    completed: payouts.filter((p) => p.status === "completed").reduce((s, p) => s + p.netAmount, 0),
    failed: payouts.filter((p) => p.status === "failed").reduce((s, p) => s + p.netAmount, 0),
  }), [payouts]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: payouts.length };
    for (const p of payouts) c[p.status] = (c[p.status] ?? 0) + 1;
    return c;
  }, [payouts]);

  const act = (id: string, status: AdminPayout["status"], providerName: string) => {
    setPayoutStatus(id, status);
    toast(`Payout ${status} for ${providerName}`, status === "completed" ? "success" : "info");
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div>
      <PageHeader title="Payouts" subtitle="Provider payout management and history" />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Clock} label="Pending" value={formatINR(totals.pending)} sub={`${counts.pending ?? 0} payouts`} accent="amber" />
        <StatCard icon={Banknote} label="Processing" value={formatINR(totals.processing)} sub={`${counts.processing ?? 0} payouts`} accent="blue" />
        <StatCard icon={Check} label="Completed" value={formatINR(totals.completed)} sub={`${counts.completed ?? 0} payouts`} accent="emerald" />
        <StatCard icon={X} label="Failed" value={formatINR(totals.failed)} sub={`${counts.failed ?? 0} payouts`} accent="brand" />
      </div>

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
          <Input className="pl-9" placeholder="Search provider or payout ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Banknote className="h-10 w-10" />} title="No payouts" description="Payouts matching your filters will appear here." />
        ) : (
          <Table head={["Payout", "Provider", "Period", "Gross", "Commission", "Net", "Method", "Date", "Status", ""]}>
            {filtered.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-mono text-xs">{p.id.toUpperCase()}</Td>
                <Td className="font-medium text-zinc-800">{p.providerName}</Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(p.periodStart)} → {formatDayLabel(p.periodEnd)}</Td>
                <Td>{formatINR(p.grossAmount)}</Td>
                <Td className="text-red-500">−{formatINR(p.commission)}</Td>
                <Td className="font-bold">{formatINR(p.netAmount)}</Td>
                <Td className="capitalize text-zinc-500">{p.method}</Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{p.payoutDate ? formatDayLabel(p.payoutDate) : "—"}</Td>
                <Td><AdminStatusBadge status={p.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setSelected(p)}><Eye className="h-3 w-3" /></Button>
                    {p.status === "pending" && (
                      <>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-emerald-600 hover:bg-emerald-50" onClick={() => act(p.id, "processing", p.providerName)} title="Start processing"><Check className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => act(p.id, "failed", p.providerName)} title="Reject"><X className="h-3.5 w-3.5" /></Button>
                      </>
                    )}
                    {p.status === "processing" && (
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-emerald-600 hover:bg-emerald-50" onClick={() => act(p.id, "completed", p.providerName)} title="Mark completed"><Check className="h-3.5 w-3.5" /></Button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <Card className="w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-zinc-900">Payout {selected.id.toUpperCase()}</h2>
              <AdminStatusBadge status={selected.status} className="px-2.5 py-0.5 text-xs" />
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-zinc-500">Provider</span><span className="font-medium">{selected.providerName}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Period</span><span>{formatDayLabel(selected.periodStart)} → {formatDayLabel(selected.periodEnd)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Gross</span><span>{formatINR(selected.grossAmount)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Commission</span><span className="text-red-500">−{formatINR(selected.commission)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold"><span>Net payable</span><span>{formatINR(selected.netAmount)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Method</span><span className="capitalize">{selected.method} · {selected.accountNumber}</span></div>
            </div>
            <div className="mt-5 flex gap-2">
              {selected.status === "pending" && (
                <>
                  <Button size="sm" onClick={() => act(selected.id, "processing", selected.providerName)}><Check className="h-4 w-4" /> Process</Button>
                  <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => act(selected.id, "failed", selected.providerName)}><X className="h-4 w-4" /> Reject</Button>
                </>
              )}
              {selected.status === "processing" && (
                <Button size="sm" onClick={() => act(selected.id, "completed", selected.providerName)}><Check className="h-4 w-4" /> Mark completed</Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
