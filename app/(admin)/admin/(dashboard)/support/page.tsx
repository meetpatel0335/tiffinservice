"use client";

import { useState } from "react";
import { ChevronDown, Headphones, Mail, MessageSquare, Phone, Plus, Send } from "lucide-react";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const faqs = [
  { q: "How do I approve a new provider?", a: "Go to Provider Approvals, review the application details, then click Approve or Reject. You can also request additional information before making a decision." },
  { q: "How are payouts processed?", a: "Payouts are processed weekly. Review pending payouts in the Payouts section, verify the amounts, then mark them as processing or completed." },
  { q: "Can I modify commission rates?", a: "Yes — use the Commissions page to add provider-specific rules or update the default platform rate in Settings." },
  { q: "How do refunds work?", a: "Refunds are initiated from the order detail page. Approved refunds appear in Payments with a refunded status and are processed to the original payment method." },
  { q: "What happens when I hide a review?", a: "Hidden reviews are removed from public view but retained for moderation records. You can restore them at any time." },
];

const tickets = [
  { id: "TKT-001", subject: "Payment gateway integration query", status: "open", date: "2025-01-10", priority: "high" },
  { id: "TKT-002", subject: "Feature request: SMS notifications", status: "in_progress", date: "2025-01-08", priority: "medium" },
  { id: "TKT-003", subject: "Dashboard performance improvements", status: "resolved", date: "2025-01-05", priority: "low" },
];

export default function AdminSupportPage() {
  const { toast } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "technical", description: "", priority: "medium" });

  const submit = () => {
    if (!form.subject.trim() || !form.description.trim()) {
      toast("Subject and description are required", "error");
      return;
    }
    toast("Support request submitted", "success");
    setForm({ subject: "", category: "technical", description: "", priority: "medium" });
    setShowForm(false);
  };

  return (
    <div>
      <PageHeader
        title="Help & support"
        subtitle="Platform documentation and support requests"
        actions={<Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-4 w-4" /> {showForm ? "Close" : "New request"}</Button>}
      />

      {showForm && (
        <Card className="mb-5 p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Create support request</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label>Subject *</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Brief description" /></div>
            <div>
              <Label>Category</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="technical">Technical</option>
                <option value="billing">Billing</option>
                <option value="feature">Feature request</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Priority</Label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="sm:col-span-2"><Label>Description *</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-28" placeholder="Describe the issue or request..." /></div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={submit}><Send className="h-4 w-4" /> Submit request</Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <Headphones className="h-4 w-4" /> Frequently asked questions
            </h2>
            <div className="divide-y divide-border">
              {faqs.map((f, i) => (
                <div key={i}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between py-3 text-left text-sm font-medium text-zinc-800 hover:text-zinc-600"
                  >
                    {f.q}
                    <ChevronDown className={cn("h-4 w-4 shrink-0 text-zinc-400 transition-transform", openFaq === i && "rotate-180")} />
                  </button>
                  {openFaq === i && <p className="pb-3 text-sm leading-relaxed text-zinc-600">{f.a}</p>}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">My support requests</h2>
            <div className="space-y-2">
              {tickets.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium text-zinc-800">{t.subject}</p>
                    <p className="text-xs text-zinc-400">{t.id} · {t.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={cn("text-[10px] capitalize", t.priority === "high" ? "bg-red-50 text-red-600" : t.priority === "medium" ? "bg-amber-50 text-amber-600" : "bg-muted text-zinc-500")}>{t.priority}</Badge>
                    <AdminStatusBadge status={t.status} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Contact support</h2>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2 text-zinc-600"><Mail className="h-4 w-4 text-zinc-400" /> support@tiffinwala.in</p>
              <p className="flex items-center gap-2 text-zinc-600"><Phone className="h-4 w-4 text-zinc-400" /> +91 98765 43210</p>
              <p className="flex items-center gap-2 text-zinc-600"><MessageSquare className="h-4 w-4 text-zinc-400" /> Live chat available 9 AM – 8 PM IST</p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">System status</h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between"><span className="text-zinc-600">API</span><Badge className="bg-emerald-50 text-emerald-700">Operational</Badge></div>
              <div className="flex items-center justify-between"><span className="text-zinc-600">Payments</span><Badge className="bg-emerald-50 text-emerald-700">Operational</Badge></div>
              <div className="flex items-center justify-between"><span className="text-zinc-600">Notifications</span><Badge className="bg-amber-50 text-amber-700">Degraded</Badge></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
