"use client";

import { useMemo, useState } from "react";
import { Pencil, Percent, Plus, Search, Trash2, Users, Wallet } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { commissionHistorySeed } from "@/lib/admin/mock-data";
import { useToast } from "@/lib/store";
import { PageHeader, StatCard, BarChart, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { CommissionRule } from "@/types/admin";

export default function AdminCommissionsPage() {
  const { commissionRules, addCommissionRule, updateCommissionRule, deleteCommissionRule, providers } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CommissionRule | null>(null);
  const [form, setForm] = useState({ scope: "provider" as CommissionRule["scope"], providerId: "", percent: 15, status: "active" as CommissionRule["status"] });

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return commissionHistorySeed.filter((e) => {
      const matchProvider = providerFilter === "all" || e.providerName === providerFilter;
      const matchSearch = !q || e.providerName.toLowerCase().includes(q) || e.orderNumber.toLowerCase().includes(q);
      return matchProvider && matchSearch;
    });
  }, [search, providerFilter]);

  const totals = useMemo(() => ({
    earned: commissionHistorySeed.reduce((s, e) => s + e.amount * (e.percent / 100), 0),
    count: commissionHistorySeed.length,
  }), []);

  const chart = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const iso = d.toISOString().slice(0, 10);
      const dayTotal = commissionHistorySeed
        .filter((e) => e.date === iso)
        .reduce((s, e) => s + e.amount * (e.percent / 100), 0);
      return { label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), value: Math.round(dayTotal) };
    });
  }, []);

  const providerOptions = useMemo(() => providers.map((p) => p.businessName), [providers]);

  const openEdit = (r: CommissionRule) => {
    setEditing(r);
    setForm({ scope: r.scope, providerId: r.providerId ?? "", percent: r.percent, status: r.status });
    setShowForm(true);
  };

  const save = () => {
    if (form.percent < 0 || form.percent > 50) { toast("Commission must be between 0 and 50%", "error"); return; }
    const provider = providers.find((p) => p.id === form.providerId);
    const rule: CommissionRule = {
      id: editing?.id ?? `cr-${Date.now()}`,
      scope: form.scope,
      percent: form.percent,
      status: form.status,
      providerId: form.scope === "provider" ? form.providerId : undefined,
      providerName: form.scope === "provider" ? provider?.businessName : undefined,
      category: form.scope === "category" ? "Gujarati Thali" : undefined,
    };
    if (editing) {
      updateCommissionRule(editing.id, rule);
      toast("Commission rule updated", "success");
    } else {
      addCommissionRule(rule);
      toast("Commission rule added", "success");
    }
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Commissions"
        subtitle="Platform commission rules and earnings history"
        actions={<Button size="sm" onClick={() => { setEditing(null); setForm({ scope: "provider", providerId: providers[0]?.id ?? "", percent: 15, status: "active" }); setShowForm(!showForm); }}><Plus className="h-4 w-4" /> {showForm ? "Close" : "Add rule"}</Button>}
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Commission earned" value={formatINR(Math.round(totals.earned))} sub="Recent orders" accent="emerald" />
        <StatCard icon={Percent} label="Default rate" value="15%" sub="Global rule" accent="brand" />
        <StatCard icon={Users} label="Provider rules" value={String(commissionRules.filter((r) => r.scope === "provider").length)} sub="Custom rates" accent="blue" />
        <StatCard icon={Percent} label="History entries" value={String(totals.count)} sub="Commission log" accent="violet" />
      </div>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Commission trend</h2>
          <BarChart data={chart} height={160} formatValue={formatINR} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Commission rules</h2>
          <div className="space-y-3">
            {commissionRules.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-sm font-medium text-zinc-800">
                    {r.scope === "global" ? "Global default" : r.scope === "provider" ? r.providerName : `Category: ${r.category}`}
                  </p>
                  <p className="text-xs capitalize text-zinc-400">{r.scope} · {r.status}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={cn(r.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-muted text-zinc-500")}>{r.percent}%</Badge>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEdit(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                  {r.scope !== "global" && (
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500 hover:bg-red-50" onClick={() => { deleteCommissionRule(r.id); toast("Rule deleted", "info"); }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit commission rule" : "Add commission rule"}</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <Label>Scope</Label>
              <Select value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value as CommissionRule["scope"] })}>
                <option value="global">Global</option>
                <option value="provider">Provider</option>
                <option value="category">Category</option>
              </Select>
            </div>
            {form.scope === "provider" && (
              <div>
                <Label>Provider</Label>
                <Select value={form.providerId} onChange={(e) => setForm({ ...form, providerId: e.target.value })}>
                  {providers.map((p) => <option key={p.id} value={p.id}>{p.businessName}</option>)}
                </Select>
              </div>
            )}
            {form.scope === "category" && (
              <div>
                <Label>Category</Label>
                <Select value={form.providerId || "cat"} onChange={(e) => setForm({ ...form, providerId: e.target.value })}>
                  <option value="cat">Gujarati Thali</option>
                  <option value="cat2">Healthy Meals</option>
                </Select>
              </div>
            )}
            <div>
              <Label>Commission %</Label>
              <Input type="number" min={0} max={50} step={0.5} value={form.percent} onChange={(e) => setForm({ ...form, percent: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CommissionRule["status"] })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Add rule"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search commission history..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={providerFilter} onChange={(e) => setProviderFilter(e.target.value)} className="sm:w-56">
          <option value="all">All providers</option>
          {providerOptions.map((n) => <option key={n} value={n}>{n}</option>)}
        </Select>
      </Card>

      <Card>
        {filteredHistory.length === 0 ? (
          <EmptyState icon={<Percent className="h-10 w-10" />} title="No commission entries" />
        ) : (
          <Table head={["Date", "Order", "Provider", "Order amount", "Rate", "Commission"]}>
            {filteredHistory.map((e) => (
              <tr key={e.id} className="transition-colors hover:bg-muted/40">
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(e.date)}</Td>
                <Td className="font-mono text-xs text-zinc-500">{e.orderNumber}</Td>
                <Td className="max-w-40 truncate font-medium text-zinc-800">{e.providerName}</Td>
                <Td className="font-medium">{formatINR(e.amount)}</Td>
                <Td><Badge className="bg-muted text-zinc-600">{e.percent}%</Badge></Td>
                <Td className="font-medium text-amber-600">{formatINR(Math.round(e.amount * (e.percent / 100)))}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
