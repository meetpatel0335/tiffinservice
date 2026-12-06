"use client";

import { useState } from "react";
import { Bike, MapPin, Pencil, Plus, Store, Trash2 } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, Table, Td, StatusBadge } from "@/components/provider/shared";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import type { ServiceArea } from "@/types/provider";

export default function ServiceAreasPage() {
  const { serviceAreas, setServiceAreas } = useProviderStore();
  const { toast } = useToast();
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", deliveryAvailable: true, deliveryCharge: 20, minOrder: 99 });

  const startNew = () => {
    setIsNew(true);
    setEditing(null);
    setForm({ name: "", deliveryAvailable: true, deliveryCharge: 20, minOrder: 99 });
  };

  const startEdit = (a: ServiceArea) => {
    setIsNew(false);
    setEditing(a);
    setForm({ name: a.name, deliveryAvailable: a.deliveryAvailable, deliveryCharge: a.deliveryCharge, minOrder: a.minOrder });
  };

  const save = () => {
    if (!form.name.trim()) {
      toast("Area name is required", "error");
      return;
    }
    if (isNew) {
      setServiceAreas([...serviceAreas, { id: `sa-${Date.now()}`, ...form }]);
      toast("Service area added");
    } else if (editing) {
      setServiceAreas(serviceAreas.map((a) => (a.id === editing.id ? { ...a, ...form } : a)));
      toast("Service area updated");
    }
    setIsNew(false);
    setEditing(null);
  };

  const remove = (a: ServiceArea) => {
    setServiceAreas(serviceAreas.filter((x) => x.id !== a.id));
    toast(`${a.name} removed`, "info");
  };

  const deliveryAreas = serviceAreas.filter((a) => a.deliveryAvailable);

  return (
    <div>
      <PageHeader
        title="Service areas"
        subtitle="Areas where customers can order from you"
        actions={<Button size="sm" onClick={startNew}><Plus className="h-4 w-4" /> Add area</Button>}
      />

      {/* Summary */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-zinc-900">{serviceAreas.length}</p>
          <p className="text-xs text-zinc-500">Total areas</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-emerald-600">{deliveryAreas.length}</p>
          <p className="text-xs text-zinc-500">Delivery enabled</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-2xl font-bold text-zinc-900">₹{Math.min(...serviceAreas.map((a) => a.deliveryCharge), 0) || "—"}</p>
          <p className="text-xs text-zinc-500">Min delivery charge</p>
        </Card>
      </div>

      {/* Add/Edit form */}
      {(isNew || editing) && (
        <Card className="mb-5 border-brand-200 bg-brand-50/30 p-5">
          <h3 className="mb-4 font-semibold text-zinc-900">{isNew ? "Add service area" : `Edit ${editing?.name}`}</h3>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <Label>Area / locality name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Satellite" />
            </div>
            <div>
              <Label>Delivery charge (₹)</Label>
              <Input type="number" min={0} value={form.deliveryCharge} onChange={(e) => setForm({ ...form, deliveryCharge: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Min order (₹)</Label>
              <Input type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} />
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={form.deliveryAvailable}
              onChange={(e) => setForm({ ...form, deliveryAvailable: e.target.checked })}
              className="h-4 w-4 accent-brand-500"
            />
            Home delivery available in this area
          </label>
          <div className="mt-4 flex gap-2">
            <Button size="sm" onClick={save}>{isNew ? "Add area" : "Save changes"}</Button>
            <Button size="sm" variant="ghost" onClick={() => { setIsNew(false); setEditing(null); }}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card>
        {serviceAreas.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-12 w-12" />}
            title="No service areas"
            description="Add areas where you deliver tiffin to start receiving orders."
            action={<Button size="sm" onClick={startNew}><Plus className="h-4 w-4" /> Add area</Button>}
          />
        ) : (
          <Table head={["Area", "Delivery", "Charge", "Min order", "Status", "Actions"]}>
            {serviceAreas.map((a) => (
              <tr key={a.id} className="hover:bg-muted/30">
                <Td className="font-medium text-zinc-900">
                  <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-500" />{a.name}</span>
                </Td>
                <Td>
                  {a.deliveryAvailable ? (
                    <span className="flex items-center gap-1 text-emerald-700"><Bike className="h-3.5 w-3.5" /> Yes</span>
                  ) : (
                    <span className="flex items-center gap-1 text-zinc-400"><Store className="h-3.5 w-3.5" /> Pickup only</span>
                  )}
                </Td>
                <Td>{a.deliveryAvailable ? `₹${a.deliveryCharge}` : "—"}</Td>
                <Td>₹{a.minOrder}</Td>
                <Td><StatusBadge status={a.deliveryAvailable ? "active" : "paused"} /></Td>
                <Td>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => startEdit(a)} aria-label="Edit"><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="h-8 px-2 text-red-500 hover:bg-red-50" onClick={() => remove(a)} aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></Button>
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
