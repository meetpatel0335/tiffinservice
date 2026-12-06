"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Shield, Trash2, Users } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";
import type { AdminRole, AdminUser } from "@/types/admin";

const roleColors: Record<AdminRole, string> = {
  super_admin: "bg-zinc-900 text-white",
  admin: "bg-blue-50 text-blue-700",
  support: "bg-emerald-50 text-emerald-700",
  finance: "bg-violet-50 text-violet-700",
};

const roleLabels: Record<AdminRole, string> = {
  super_admin: "Super admin",
  admin: "Admin",
  support: "Support",
  finance: "Finance",
};

const allPermissions = ["customers", "providers", "orders", "payments", "content", "settings"] as const;

export default function AdminAdministratorsPage() {
  const { adminUsers, addAdmin, updateAdmin, deleteAdmin, setAdminStatus } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"all" | AdminRole>("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [form, setForm] = useState({ name: "", email: "", role: "support" as AdminRole, status: "active" as AdminUser["status"], permissions: [] as string[] });

  const filtered = useMemo(() => adminUsers.filter((a) => {
    const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = role === "all" || a.role === role;
    return matchSearch && matchRole;
  }), [adminUsers, search, role]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", email: "", role: "support", status: "active", permissions: ["customers", "orders"] });
    setShowForm(true);
  };

  const openEdit = (a: AdminUser) => {
    setEditing(a);
    setForm({ name: a.name, email: a.email, role: a.role, status: a.status, permissions: [...a.permissions] });
    setShowForm(true);
  };

  const togglePerm = (p: string) => {
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(p) ? f.permissions.filter((x) => x !== p) : [...f.permissions, p],
    }));
  };

  const save = () => {
    if (!form.name.trim() || !form.email.trim()) { toast("Name and email are required", "error"); return; }
    if (editing) {
      updateAdmin(editing.id, { ...form });
      toast("Admin updated", "success");
    } else {
      addAdmin({
        id: `au-${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        status: form.status,
        permissions: form.permissions,
        lastLogin: "Never",
      });
      toast("Admin added", "success");
    }
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Administrators"
        subtitle={`${adminUsers.length} admin users`}
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> Add admin</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? `Edit ${editing.name}` : "Add administrator"}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" /></div>
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="admin@tiffinwala.in" /></div>
            <div>
              <Label>Role</Label>
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}>
                <option value="super_admin">Super admin</option>
                <option value="admin">Admin</option>
                <option value="support">Support</option>
                <option value="finance">Finance</option>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AdminUser["status"] })}>
                <option value="active">Active</option>
                <option value="deactivated">Deactivated</option>
                <option value="suspended">Suspended</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label>Permissions</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                {allPermissions.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePerm(p)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                      form.permissions.includes(p) ? "border-zinc-900 bg-zinc-900 text-white" : "border-border text-zinc-600 hover:border-zinc-300"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-zinc-400">UI-only — actual permission enforcement comes with the backend.</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Add admin"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search admins..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className="sm:w-44">
          <option value="all">All roles</option>
          <option value="super_admin">Super admin</option>
          <option value="admin">Admin</option>
          <option value="support">Support</option>
          <option value="finance">Finance</option>
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Users className="h-10 w-10" />} title="No admins" />
        ) : (
          <Table head={["Admin", "Role", "Permissions", "Status", "Last login", ""]}>
            {filtered.map((a) => (
              <tr key={a.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={a.name} className="h-8 w-8 text-xs" />
                    <div>
                      <p className="font-medium text-zinc-800">{a.name}</p>
                      <p className="text-xs text-zinc-400">{a.email}</p>
                    </div>
                  </div>
                </Td>
                <Td><Badge className={roleColors[a.role]}>{roleLabels[a.role]}</Badge></Td>
                <Td>
                  <div className="flex max-w-48 flex-wrap gap-1">
                    {a.permissions.slice(0, 3).map((p) => <Badge key={p} className="bg-muted text-[10px] text-zinc-500 capitalize">{p}</Badge>)}
                    {a.permissions.length > 3 && <Badge className="bg-muted text-[10px] text-zinc-500">+{a.permissions.length - 3}</Badge>}
                  </div>
                </Td>
                <Td><AdminStatusBadge status={a.status} /></Td>
                <Td className="text-xs text-zinc-500">{a.lastLogin === "Never" ? "Never" : formatDayLabel(a.lastLogin)}</Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => openEdit(a)}><Pencil className="h-3 w-3" /></Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className={cn("h-7 px-2 text-xs", a.status === "active" ? "text-amber-600 hover:bg-amber-50" : "text-emerald-600 hover:bg-emerald-50")}
                      onClick={() => {
                        const next = a.status === "active" ? "deactivated" : "active";
                        setAdminStatus(a.id, next);
                        toast(`${a.name} ${next === "active" ? "activated" : "deactivated"}`, "success");
                      }}
                    >
                      {a.status === "active" ? "Deactivate" : "Activate"}
                    </Button>
                    {a.role !== "super_admin" && (
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => { deleteAdmin(a.id); toast("Admin removed", "info"); }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-zinc-400">
        <Shield className="h-3.5 w-3.5" /> Role-based access control is UI-only for now — enforcement will be added with the backend.
      </p>
    </div>
  );
}
