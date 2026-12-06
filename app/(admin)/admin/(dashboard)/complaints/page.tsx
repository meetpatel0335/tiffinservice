"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Eye, MessageSquare, Search } from "lucide-react";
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
import type { AdminComplaint, ComplaintStatus } from "@/types/admin";

const statusTabs = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  { key: "in_progress", label: "In progress" },
  { key: "resolved", label: "Resolved" },
  { key: "rejected", label: "Rejected" },
] as const;

const categoryLabels: Record<AdminComplaint["category"], string> = {
  order_quality: "Order quality",
  late_delivery: "Late delivery",
  payment: "Payment",
  behavior: "Behavior",
  other: "Other",
};

const priorityStyles: Record<AdminComplaint["priority"], string> = {
  low: "bg-zinc-100 text-zinc-500",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-red-50 text-red-600",
};

const fromLabels: Record<AdminComplaint["from"], string> = {
  customer: "Customer",
  provider: "Provider",
};

export default function AdminComplaintsPage() {
  const { complaints, setComplaintStatus, addComplaintNote } = useAdminStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof statusTabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<AdminComplaint | null>(null);
  const [note, setNote] = useState("");

  const categories = useMemo(() => [...new Set(complaints.map((c) => c.category))], [complaints]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchTab = tab === "all" || c.status === tab;
      const matchCat = category === "all" || c.category === category;
      const matchSearch = !q || c.id.toLowerCase().includes(q) || c.customerName.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      return matchTab && matchCat && matchSearch;
    });
  }, [complaints, tab, category, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: complaints.length };
    for (const x of complaints) c[x.status] = (c[x.status] ?? 0) + 1;
    return c;
  }, [complaints]);

  const act = (c: AdminComplaint, status: ComplaintStatus) => {
    setComplaintStatus(c.id, status);
    toast(`Complaint ${status.replace("_", " ")}`, "success");
    setSelected({ ...c, status });
  };

  const addNote = () => {
    if (!note.trim() || !selected) return;
    addComplaintNote(selected.id, note.trim());
    toast("Note added", "success");
    setNote("");
    setSelected({ ...selected, internalNotes: [...selected.internalNotes, note.trim()] });
  };

  return (
    <div>
      <PageHeader title="Complaints" subtitle="Customer and provider issue tracking" />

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
          <Input className="pl-9" placeholder="Search complaints..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:w-48">
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{categoryLabels[c]}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<AlertTriangle className="h-10 w-10" />} title="No complaints" description="Complaints matching your filters will appear here." />
        ) : (
          <Table head={["Complaint", "From", "Provider", "Category", "Priority", "Date", "Status", ""]}>
            {filtered.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <p className="font-mono text-xs text-zinc-500">{c.id.toUpperCase()}</p>
                  <p className="max-w-56 truncate text-sm font-medium text-zinc-800">{c.description}</p>
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Avatar name={c.customerName} className="h-7 w-7 text-[10px]" />
                    <div>
                      <p className="text-sm text-zinc-700">{c.customerName}</p>
                      <p className="text-[10px] text-zinc-400">{fromLabels[c.from]}</p>
                    </div>
                  </div>
                </Td>
                <Td className="max-w-36 truncate text-zinc-500">{c.providerName}</Td>
                <Td><Badge className="bg-muted text-zinc-600">{categoryLabels[c.category]}</Badge></Td>
                <Td><Badge className={priorityStyles[c.priority]}>{c.priority}</Badge></Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(c.date)}</Td>
                <Td><AdminStatusBadge status={c.status} /></Td>
                <Td><Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setSelected(c)}><Eye className="h-3.5 w-3.5" /></Button></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-zinc-400">{selected.id.toUpperCase()}</p>
                <h2 className="text-lg font-bold capitalize text-zinc-900">{categoryLabels[selected.category]} complaint</h2>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={priorityStyles[selected.priority]}>{selected.priority} priority</Badge>
                <AdminStatusBadge status={selected.status} />
              </div>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-semibold uppercase text-zinc-500">Complainant</p>
                <p className="mt-1 font-medium text-zinc-800">{selected.customerName}</p>
                <p className="text-xs text-zinc-400">Filed as {fromLabels[selected.from]}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-semibold uppercase text-zinc-500">Provider</p>
                <p className="mt-1 font-medium text-zinc-800">{selected.providerName}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-semibold uppercase text-zinc-500">Category</p>
                <p className="mt-1 font-medium text-zinc-800">{categoryLabels[selected.category]}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs font-semibold uppercase text-zinc-500">Assigned to</p>
                <p className="mt-1 font-medium text-zinc-800">{selected.assignedTo ?? "Unassigned"}</p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-border p-4">
              <p className="text-sm leading-relaxed text-zinc-700">{selected.description}</p>
              <p className="mt-2 text-xs text-zinc-400">Filed {formatDayLabel(selected.date)}</p>
            </div>

            {selected.internalNotes.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-zinc-700">Internal notes</p>
                <div className="space-y-2">
                  {selected.internalNotes.map((n, i) => (
                    <div key={i} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{n}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <Label>Add internal note</Label>
              <div className="mt-1 flex gap-2">
                <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note..." onKeyDown={(e) => e.key === "Enter" && addNote()} />
                <Button size="sm" variant="outline" onClick={addNote} disabled={!note.trim()}><MessageSquare className="h-4 w-4" /></Button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
              {selected.status === "open" && (
                <Button size="sm" onClick={() => act(selected, "in_progress")}><Clock className="h-4 w-4" /> Start investigation</Button>
              )}
              {(selected.status === "open" || selected.status === "in_progress") && (
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => act(selected, "resolved")}><CheckCircle2 className="h-4 w-4" /> Resolve</Button>
              )}
              {selected.status === "resolved" && (
                <Button size="sm" variant="outline" onClick={() => act(selected, "rejected")}>Mark rejected</Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
