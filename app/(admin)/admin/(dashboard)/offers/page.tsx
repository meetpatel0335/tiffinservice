"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Ticket, Trash2 } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, formatINR, cn } from "@/lib/utils";
import type { AdminOffer } from "@/types/admin";

const emptyForm = {
  title: "",
  code: "",
  discountType: "percent" as AdminOffer["discountType"],
  discountValue: 10,
  minOrder: 0,
  maxDiscount: 0,
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  usageLimit: 100,
  usedCount: 0,
  status: "active" as AdminOffer["status"],
};

export default function AdminOffersPage() {
  const { offers, addOffer, updateOffer, deleteOffer } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AdminOffer["status"]>("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminOffer | null>(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => offers.filter((o) => {
    const matchSearch = !search || o.title.toLowerCase().includes(search.toLowerCase()) || o.code.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "all" || o.status === status;
    return matchSearch && matchStatus;
  }), [offers, search, status]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (o: AdminOffer) => {
    setEditing(o);
    setForm({
      title: o.title, code: o.code, discountType: o.discountType, discountValue: o.discountValue,
      minOrder: o.minOrder, maxDiscount: o.maxDiscount ?? 0, startDate: o.startDate, endDate: o.endDate,
      usageLimit: o.usageLimit ?? 0, usedCount: o.usedCount, status: o.status,
    });
    setShowForm(true);
  };

  const save = () => {
    if (!form.title.trim() || !form.code.trim()) { toast("Title and code are required", "error"); return; }
    if (form.discountType === "percent" && form.discountValue > 100) { toast("Percentage cannot exceed 100", "error"); return; }
    if (form.endDate <= form.startDate) { toast("End date must be after start date", "error"); return; }
    const payload: AdminOffer = {
      id: editing?.id ?? `offer-${Date.now()}`,
      title: form.title.trim(),
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      discountValue: form.discountValue,
      minOrder: form.minOrder,
      maxDiscount: form.maxDiscount > 0 ? form.maxDiscount : undefined,
      startDate: form.startDate,
      endDate: form.endDate,
      usageLimit: form.usageLimit > 0 ? form.usageLimit : undefined,
      usedCount: editing?.usedCount ?? 0,
      status: form.status,
    };
    if (editing) {
      updateOffer(editing.id, payload);
      toast("Offer updated", "success");
    } else {
      addOffer(payload);
      toast("Offer created", "success");
    }
    setShowForm(false);
  };

  const toggleStatus = (o: AdminOffer) => {
    const next = o.status === "active" ? "paused" : "active";
    updateOffer(o.id, { status: next });
    toast(`Offer ${next === "active" ? "activated" : "paused"}`, "success");
  };

  return (
    <div>
      <PageHeader
        title="Coupons & offers"
        subtitle={`${offers.length} platform offers`}
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Create offer</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit offer" : "New offer"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><Label>Offer title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Weekend Special" /></div>
            <div><Label>Coupon code *</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="TIFFIN20" /></div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AdminOffer["status"] })}>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="scheduled">Scheduled</option>
                <option value="expired">Expired</option>
              </Select>
            </div>
            <div>
              <Label>Discount type</Label>
              <Select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as AdminOffer["discountType"] })}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount (₹)</option>
              </Select>
            </div>
            <div><Label>Discount value *</Label><Input type="number" min={0} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} /></div>
            <div><Label>Max discount (₹, 0 = none)</Label><Input type="number" min={0} value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} /></div>
            <div><Label>Min order amount (₹)</Label><Input type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} /></div>
            <div><Label>Usage limit (0 = unlimited)</Label><Input type="number" min={0} value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Start date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
              <div><Label>End date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Create offer"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search offers or codes..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-40">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="scheduled">Scheduled</option>
          <option value="expired">Expired</option>
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Ticket className="h-10 w-10" />} title="No offers" description="Create your first coupon or offer." />
        ) : (
          <Table head={["Offer", "Code", "Discount", "Min order", "Validity", "Usage", "Status", ""]}>
            {filtered.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-medium text-zinc-800">{o.title}</Td>
                <Td><Badge className="bg-zinc-900 font-mono text-white">{o.code}</Badge></Td>
                <Td className="font-medium">
                  {o.discountType === "percent" ? `${o.discountValue}%` : formatINR(o.discountValue)}
                  {o.discountType === "percent" && o.maxDiscount ? <span className="block text-[10px] text-zinc-400">max {formatINR(o.maxDiscount)}</span> : null}
                </Td>
                <Td className="text-xs text-zinc-500">{o.minOrder > 0 ? formatINR(o.minOrder) : "None"}</Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(o.startDate)} → {formatDayLabel(o.endDate)}</Td>
                <Td>
                  {o.usageLimit ? (
                    <>
                      <div className="text-sm">{o.usedCount}/{o.usageLimit}</div>
                      <div className="h-1 w-16 overflow-hidden rounded-full bg-muted">
                        <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (o.usedCount / o.usageLimit) * 100)}%` }} />
                      </div>
                    </>
                  ) : (
                    <span className="text-sm text-zinc-500">{o.usedCount} used</span>
                  )}
                </Td>
                <Td><AdminStatusBadge status={o.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" className={cn("h-7 px-2 text-xs", o.status !== "active" && "border-emerald-200 text-emerald-600 hover:bg-emerald-50")} onClick={() => toggleStatus(o)}>
                      {o.status === "active" ? "Pause" : "Activate"}
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => openEdit(o)}><Pencil className="h-3 w-3" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => { deleteOffer(o.id); toast("Offer deleted", "info"); }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
