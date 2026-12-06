"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle, LifeBuoy, Mail, MessageSquarePlus, Phone, Send } from "lucide-react";
import { supportTicketsSeed } from "@/lib/provider/mock-data";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/lib/store";
import { formatDayLabel, cn } from "@/lib/utils";

const faqs = [
  {
    q: "How do I get paid for my orders?",
    a: "Earnings are settled weekly to your registered bank account. Platform commission is 15%, deducted automatically. You can track everything in Earnings & Payouts.",
  },
  {
    q: "How do subscription payments work?",
    a: "Customers pay upfront for their subscription period. You receive the full amount minus commission, settled with your regular payout cycle.",
  },
  {
    q: "What if a customer cancels an order?",
    a: "If cancellation happens before you start preparing, no penalty applies. Frequent cancellations may affect your search ranking.",
  },
  {
    q: "How do I pause my service temporarily?",
    a: "Use the Availability page to pause orders, set unavailable dates, or toggle lunch/dinner service independently.",
  },
  {
    q: "Can I edit my menu anytime?",
    a: "Yes — menu changes take effect immediately for new orders. Daily menus must be published before 8 PM for next-day service.",
  },
  {
    q: "How do I handle refunds?",
    a: "Refund requests appear in Payments. You can approve or dispute within 48 hours; unresolved cases go to TiffinWala support.",
  },
];

const ticketCategories = ["Order issue", "Payment & payout", "Menu or subscription", "Account & verification", "Other"];

export default function SupportPage() {
  const { toast } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [tickets, setTickets] = useState(supportTicketsSeed);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", category: ticketCategories[0], message: "" });

  const submitTicket = () => {
    if (!form.subject.trim() || !form.message.trim()) {
      toast("Please fill in all fields", "error");
      return;
    }
    setTickets([
      {
        id: `tkt-${Date.now()}`,
        subject: form.subject,
        category: form.category,
        status: "open" as const,
        createdAt: new Date().toISOString().slice(0, 10),
        lastUpdate: new Date().toISOString().slice(0, 10),
      },
      ...tickets,
    ]);
    setForm({ subject: "", category: ticketCategories[0], message: "" });
    setShowForm(false);
    toast("Support request submitted", "success");
  };

  return (
    <div>
      <PageHeader
        title="Help & support"
        subtitle="Get answers or contact our team"
        actions={<Button size="sm" onClick={() => setShowForm(!showForm)}><MessageSquarePlus className="h-4 w-4" /> New request</Button>}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* FAQs */}
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <HelpCircle className="h-4 w-4 text-brand-500" /> Frequently asked questions
            </h2>
            <div className="divide-y divide-border">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <button
                    className="flex w-full items-center justify-between py-3 text-left"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <span className="text-sm font-medium text-zinc-800">{faq.q}</span>
                    <ChevronDown className={cn("h-4 w-4 shrink-0 text-zinc-400 transition-transform", openFaq === i && "rotate-180")} />
                  </button>
                  {openFaq === i && <p className="pb-3 text-sm text-zinc-500">{faq.a}</p>}
                </div>
              ))}
            </div>
          </Card>

          {/* Contact */}
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <LifeBuoy className="h-4 w-4 text-brand-500" /> Contact support
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <a href="tel:+919876543210" className="flex items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:border-brand-300">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Phone className="h-4 w-4" /></span>
                <div><p className="text-sm font-medium text-zinc-800">Call us</p><p className="text-xs text-zinc-500">+91 98765 43210</p></div>
              </a>
              <a href="mailto:support@tiffinwala.com" className="flex items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:border-brand-300">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><Mail className="h-4 w-4" /></span>
                <div><p className="text-sm font-medium text-zinc-800">Email</p><p className="text-xs text-zinc-500">support@tiffinwala.com</p></div>
              </a>
              <div className="flex items-center gap-3 rounded-xl border border-border p-4">
                <Avatar name="Support Team" size="sm" />
                <div><p className="text-sm font-medium text-zinc-800">Chat support</p><p className="text-xs text-emerald-600">Typically replies in ~2h</p></div>
              </div>
            </div>
          </Card>

          {/* New ticket form */}
          {showForm && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Create support request</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label>Subject *</Label>
                  <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Brief description of the issue" />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {ticketCategories.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
                <div>
                  <Label>Message *</Label>
                  <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe your issue in detail..." className="min-h-28" />
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button onClick={submitTicket}><Send className="h-4 w-4" /> Submit request</Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </Card>
          )}
        </div>

        {/* Ticket history */}
        <Card className="h-fit p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Your requests ({tickets.length})</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-zinc-400">No support requests yet.</p>
          ) : (
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-zinc-800">{t.subject}</p>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{t.category}</p>
                  <p className="mt-1 text-xs text-zinc-400">Created {formatDayLabel(t.createdAt)} · Updated {formatDayLabel(t.lastUpdate)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
