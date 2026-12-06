"use client";

import { useMemo, useState } from "react";
import { MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";
import type { AdminLocation } from "@/types/admin";

const typeLabels: Record<AdminLocation["type"], string> = {
  state: "State",
  city: "City",
  area: "Area / Locality",
  pincode: "Pincode",
};

export default function AdminLocationsPage() {
  const { locations, addLocation, updateLocation, deleteLocation } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"all" | AdminLocation["type"]>("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminLocation | null>(null);
  const [form, setForm] = useState({ name: "", type: "area" as AdminLocation["type"], parent: "", status: "active" as AdminLocation["status"] });

  const parents = useMemo(() => locations.filter((l) => l.type === "city" || l.type === "area"), [locations]);

  const filtered = useMemo(() => locations.filter((l) => {
    const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase());
    const matchType = type === "all" || l.type === type;
    return matchSearch && matchType;
  }), [locations, search, type]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", type: "area", parent: "", status: "active" });
    setShowForm(true);
  };

  const openEdit = (l: AdminLocation) => {
    setEditing(l);
    setForm({ name: l.name, type: l.type, parent: l.parent ?? "", status: l.status });
    setShowForm(true);
  };

  const save = () => {
    if (!form.name.trim()) { toast("Name is required", "error"); return; }
    const payload = { name: form.name.trim(), type: form.type, parent: form.parent || undefined, status: form.status };
    if (editing) {
      updateLocation(editing.id, payload);
      toast("Location updated", "success");
    } else {
      addLocation({ id: `loc-${Date.now()}`, ...payload });
      toast("Location added", "success");
    }
    setShowForm(false);
  };

  const toggleStatus = (l: AdminLocation) => {
    updateLocation(l.id, { status: l.status === "active" ? "inactive" : "active" });
    toast(`${l.name} ${l.status === "active" ? "deactivated" : "activated"}`, "success");
  };

  return (
    <div>
      <PageHeader
        title="Locations"
        subtitle="Serviceable cities, areas and pincodes"
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Add location</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit location" : "Add location"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label>Type *</Label>
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AdminLocation["type"] })}>
                {Object.entries(typeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </div>
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={form.type === "pincode" ? "380015" : "e.g. Satellite"} />
            </div>
            <div>
              <Label>Parent {form.type !== "state" && "(optional)"}</Label>
              <Select value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })} disabled={form.type === "state"}>
                <option value="">None</option>
                {parents.filter((p) => p.id !== editing?.id).map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AdminLocation["status"] })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Add location"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search locations..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="sm:w-44">
          <option value="all">All types</option>
          {Object.entries(typeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<MapPin className="h-10 w-10" />} title="No locations" description="Add serviceable areas to expand coverage." />
        ) : (
          <Table head={["Name", "Type", "Parent", "Status", ""]}>
            {filtered.map((l) => (
              <tr key={l.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-medium text-zinc-900">{l.name}</Td>
                <Td><Badge className="bg-muted text-zinc-600">{typeLabels[l.type]}</Badge></Td>
                <Td className="text-zinc-500">{l.parent ?? "—"}</Td>
                <Td><AdminStatusBadge status={l.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" className={cn("h-7 px-2 text-xs", l.status === "inactive" && "border-emerald-200 text-emerald-600 hover:bg-emerald-50")} onClick={() => toggleStatus(l)}>
                      {l.status === "active" ? "Deactivate" : "Activate"}
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => openEdit(l)}><Pencil className="h-3 w-3" /></Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => { deleteLocation(l.id); toast("Location deleted", "info"); }}>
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
