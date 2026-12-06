"use client";

import { useMemo, useState } from "react";
import { Bell, Megaphone, Pencil, Plus, Search, Send, Trash2 } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";
import type { AdminNotification, AdminNotificationType, NotificationAudience } from "@/types/admin";

const typeIcons: Record<AdminNotificationType, typeof Bell> = {
  announcement: Megaphone,
  system: Bell,
  customer: Send,
  provider: Send,
};

const typeColors: Record<AdminNotificationType, string> = {
  announcement: "bg-brand-50 text-brand-600",
  system: "bg-violet-50 text-violet-600",
  customer: "bg-emerald-50 text-emerald-600",
  provider: "bg-indigo-50 text-indigo-600",
};

const typeLabels: Record<AdminNotificationType, string> = {
  announcement: "Announcement",
  system: "System",
  customer: "Customer",
  provider: "Provider",
};

const audienceLabels: Record<NotificationAudience, string> = {
  all: "Everyone",
  customers: "Customers",
  providers: "Providers",
  specific: "Specific users",
};

export default function AdminNotificationsPage() {
  const { notifications, addNotification, updateNotification, deleteNotification } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState<"all" | NotificationAudience>("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminNotification | null>(null);
  const [form, setForm] = useState({ title: "", message: "", type: "announcement" as AdminNotificationType, audience: "all" as NotificationAudience });

  const filtered = useMemo(() => notifications.filter((n) => {
    const matchSearch = !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase());
    const matchAudience = audience === "all" || n.audience === audience;
    return matchSearch && matchAudience;
  }), [notifications, search, audience]);

  const openCreate = () => { setEditing(null); setForm({ title: "", message: "", type: "announcement", audience: "all" }); setShowForm(true); };
  const openEdit = (n: AdminNotification) => {
    setEditing(n);
    setForm({ title: n.title, message: n.message, type: n.type, audience: n.audience });
    setShowForm(true);
  };

  const save = () => {
    if (!form.title.trim() || !form.message.trim()) { toast("Title and message are required", "error"); return; }
    if (editing) {
      updateNotification(editing.id, { ...form });
      toast("Notification updated", "success");
    } else {
      addNotification({
        id: `an-${Date.now()}`,
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
        audience: form.audience,
        status: "draft",
        createdAt: new Date().toISOString().slice(0, 10),
      });
      toast("Notification created as draft", "success");
    }
    setShowForm(false);
  };

  const send = (n: AdminNotification) => {
    updateNotification(n.id, { status: "sent" });
    toast(`"${n.title}" sent`, "success");
  };

  const schedule = (n: AdminNotification) => {
    updateNotification(n.id, { status: "scheduled" });
    toast(`"${n.title}" scheduled`, "success");
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`${notifications.length} notifications`}
        actions={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> New notification</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">{editing ? "Edit notification" : "New notification"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3"><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notification title" /></div>
            <div className="sm:col-span-3"><Label>Message *</Label><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Notification body..." className="min-h-24" /></div>
            <div>
              <Label>Type</Label>
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AdminNotificationType })}>
                <option value="announcement">Announcement</option>
                <option value="system">System</option>
                <option value="customer">Customer</option>
                <option value="provider">Provider</option>
              </Select>
            </div>
            <div>
              <Label>Audience</Label>
              <Select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value as NotificationAudience })}>
                <option value="all">Everyone</option>
                <option value="customers">Customers</option>
                <option value="providers">Providers</option>
                <option value="specific">Specific users</option>
              </Select>
            </div>
            <div className="flex items-end">
              <p className="text-xs text-zinc-400">Saved as draft — use Send to dispatch.</p>
            </div>
          </div>
          <div className="mt-5 flex gap-2">
            <Button onClick={save}>{editing ? "Save changes" : "Create draft"}</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search notifications..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)} className="sm:w-44">
          <option value="all">All audiences</option>
          <option value="customers">Customers</option>
          <option value="providers">Providers</option>
          <option value="specific">Specific users</option>
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Bell className="h-10 w-10" />} title="No notifications" />
        ) : (
          <Table head={["Notification", "Type", "Audience", "Created", "Status", ""]}>
            {filtered.map((n) => {
              const Icon = typeIcons[n.type];
              return (
                <tr key={n.id} className="transition-colors hover:bg-muted/40">
                  <Td className="max-w-72">
                    <div className="flex items-start gap-2.5">
                      <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", typeColors[n.type])}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-800">{n.title}</p>
                        <p className="truncate text-xs text-zinc-400">{n.message}</p>
                      </div>
                    </div>
                  </Td>
                  <Td><Badge className="bg-muted text-zinc-600">{typeLabels[n.type]}</Badge></Td>
                  <Td><Badge className="bg-muted text-zinc-600">{audienceLabels[n.audience]}</Badge></Td>
                  <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(n.createdAt)}</Td>
                  <Td><AdminStatusBadge status={n.status} /></Td>
                  <Td>
                    <div className="flex gap-1.5">
                      {n.status === "draft" && (
                        <Button size="sm" className="h-7 px-2 text-xs" onClick={() => send(n)}><Send className="h-3 w-3" /> Send</Button>
                      )}
                      {n.status !== "scheduled" && n.status !== "sent" && (
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => schedule(n)}>Schedule</Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => openEdit(n)}><Pencil className="h-3 w-3" /></Button>
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:bg-red-50" onClick={() => { deleteNotification(n.id); toast("Notification deleted", "info"); }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </div>
  );
}
