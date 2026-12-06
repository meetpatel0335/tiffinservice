"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Tag, Trash2 } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { cn } from "@/lib/utils";
import type { AdminCategory } from "@/types/admin";

const categoryImages = [
  "photo-1567188040759-fb8a883dc6d8",
  "photo-1585937421612-70a008356fbe",
  "photo-1630384060421-cb4d845609af",
  "photo-1565557623262-b51c2513a641",
  "photo-1512058564366-18510be2db19",
  "photo-1546069901-ba9599a7e63c",
  "photo-1601050690597-df0568f70950",
  "photo-1623065422900-c649d2aadd2f",
];

export default function AdminCategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [form, setForm] = useState({ name: "", description: "", imageIdx: 0, status: "active" as AdminCategory["status"] });

  const filtered = useMemo(() => categories.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "all" || c.status === status;
    return matchSearch && matchStatus;
  }), [categories, search, status]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", imageIdx: 0, status: "active" });
    setShowForm(true);
  };

  const openEdit = (c: AdminCategory) => {
    setEditing(c);
    const idx = categoryImages.findIndex((id) => c.image.includes(id));
    setForm({ name: c.name, description: c.description, imageIdx: idx >= 0 ? idx : 0, status: c.status });
    setShowForm(true);
  };

  const save = () => {
    if (!form.name.trim()) { toast("Category name is required", "error"); return; }
    const image = `https://images.unsplash.com/${categoryImages[form.imageIdx]}?auto=format&fit=crop&w=400&q=80`;
    if (editing) {
      updateCategory(editing.id, { name: form.name.trim(), description: form.description.trim(), image, status: form.status });
      toast("Category updated", "success");
    } else {
      addCategory({
        id: `cat-${Date.now()}`,
        name: form.name.trim(),
        description: form.description.trim(),
        image,
        status: form.status,
        providerCount: 0,
      });
      toast("Category created", "success");
    }
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Food categories shown to customers"
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Add category</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit category" : "New category"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Gujarati Thali" /></div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AdminCategory["status"] })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </div>
            <div className="sm:col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What kind of food fits this category..." /></div>
            <div className="sm:col-span-2">
              <Label>Category image</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                {categoryImages.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm({ ...form, imageIdx: i })}
                    className={cn(
                      "h-14 w-14 overflow-hidden rounded-lg border-2 transition-all",
                      form.imageIdx === i ? "border-zinc-900" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <FoodImage src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=200&q=80`} alt="" width={56} height={56} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Create category"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-40">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Tag className="h-10 w-10" />} title="No categories" description="Create your first food category." />
        ) : (
          <Table head={["Category", "Description", "Providers", "Status", ""]}>
            {filtered.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <div className="flex items-center gap-3">
                    <FoodImage src={c.image} alt={c.name} width={40} height={40} className="h-10 w-10 rounded-lg" />
                    <span className="font-medium text-zinc-900">{c.name}</span>
                  </div>
                </Td>
                <Td className="max-w-64 truncate text-zinc-500">{c.description}</Td>
                <Td><Badge className="bg-muted text-zinc-600">{c.providerCount} providers</Badge></Td>
                <Td><AdminStatusBadge status={c.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => openEdit(c)}><Pencil className="h-3 w-3" /> Edit</Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs text-red-500 hover:bg-red-50"
                      onClick={() => { deleteCategory(c.id); toast(`"${c.name}" deleted`, "info"); }}
                    >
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
