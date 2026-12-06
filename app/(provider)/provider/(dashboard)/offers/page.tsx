"use client";

import { useState } from "react";
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { ProviderOffer } from "@/types/provider";

const emptyForm = {
  title: "",
  description: "",
  discountType: "percent" as ProviderOffer["discountType"],
  discountValue: 10,
  minOrder: 0,
  startDate: "",
  endDate: "",
  code: "",
};

export default function OffersPage() {
  const { offers, addOffer, updateOffer, deleteOffer } = useProviderStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<"all" | "active" | "scheduled" | "expired">("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ProviderOffer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = offers.filter((o) => tab === "all" || o.status === tab);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (o: ProviderOffer) => {
    setEditing(o);
    setForm({
      title: o.title,
      description: o.description,
      discountType: o.discountType,
      discountValue: o.discountValue,
      minOrder: o.minOrder ?? 0,
      startDate: o.startDate,
      endDate: o.endDate,
      code: o.code ?? "",
    });
    setShowForm(true);
  };

  const save = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (form.discountValue <= 0) e.discountValue = "Discount must be greater than 0";
    if (form.discountType === "percent" && form.discountValue > 100) e.discountValue = "Max 100%";
    if (!form.startDate || !form.endDate) e.dates = "Start and end dates required";
    if (form.startDate && form.endDate && form.endDate < form.startDate) e.dates = "End date must be after start date";
    setErrors(e);
    if (Object.keys(e).length) return;

    const payload: Partial<ProviderOffer> = {
      title: form.title.trim(),
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: form.discountValue,
      minOrder: form.minOrder || undefined,
      startDate: form.startDate,
      endDate: form.endDate,
      code: form.code.trim() || undefined,
    };

    if (editing) {
      updateOffer(editing.id, payload);
      toast("Offer updated", "success");
    } else {
      const today = new Date().toISOString().slice(0, 10);
      const status = form.startDate > today ? "scheduled" : form.endDate < today ? "expired" : "active";
      addOffer({ id: `of-${Date.now()}`, ...payload, status } as ProviderOffer);
      toast("Offer created", "success");
    }
    setShowForm(false);
  };

  const discountLabel = (o: ProviderOffer) =>
    o.discountType === "percent" ? `${o.discountValue}% off` : `${formatINR(o.discountValue)} off`;

  return (
    <div>
      <PageHeader
        title="Offers & discounts"
        subtitle="Promotions to attract new customers"
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Create offer</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit offer" : "New offer"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Weekend Feast 20% Off" />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Offer details shown to customers..." />
            </div>
            <div>
              <Label>Discount type</Label>
              <Select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as ProviderOffer["discountType"] })}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat amount (₹)</option>
              </Select>
            </div>
            <div>
              <Label>Discount value *</Label>
              <Input type="number" min={1} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} />
              {errors.discountValue && <p className="mt-1 text-xs text-red-500">{errors.discountValue}</p>}
            </div>
            <div>
              <Label>Min order (₹, optional)</Label>
              <Input type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} placeholder="No minimum" />
            </div>
            <div>
              <Label>Promo code (optional)</Label>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. FEAST20" />
            </div>
            <div>
              <Label>Start date *</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <Label>End date *</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            {errors.dates && <p className="text-xs text-red-500 sm:col-span-2">{errors.dates}</p>}
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Create offer"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5">
          {(["all", "active", "scheduled", "expired"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors",
                tab === t ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-10 w-10" />}
          title="No offers"
          description="Create a discount to attract new customers."
          action={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Create offer</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((o) => (
            <Card key={o.id} className="flex flex-col p-5">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-zinc-900">{o.title}</h3>
                <StatusBadge status={o.status} />
              </div>
              <p className="mb-3 text-sm text-zinc-500">{o.description}</p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <Badge className="bg-brand-50 text-brand-700">{discountLabel(o)}</Badge>
                {o.minOrder ? <Badge className="bg-muted text-zinc-600">Min {formatINR(o.minOrder)}</Badge> : null}
                {o.code && <Badge className="bg-violet-50 text-violet-700 font-mono">{o.code}</Badge>}
              </div>
              <p className="text-xs text-zinc-400">{formatDayLabel(o.startDate)} → {formatDayLabel(o.endDate)}</p>
              <div className="mt-auto flex gap-2 border-t border-border pt-3">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => openEdit(o)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:bg-red-50"
                  onClick={() => { deleteOffer(o.id); toast("Offer deleted", "info"); }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
