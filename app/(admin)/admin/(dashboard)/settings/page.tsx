"use client";

import { useState } from "react";
import { CreditCard, Globe, Mail, Save, Settings, Shield } from "lucide-react";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const sections = [
  { key: "general", label: "General", icon: Globe },
  { key: "commission", label: "Commission", icon: CreditCard },
  { key: "orders", label: "Orders", icon: Settings },
  { key: "subscriptions", label: "Subscriptions", icon: Settings },
  { key: "notifications", label: "Notifications", icon: Mail },
  { key: "policies", label: "Policies", icon: Shield },
] as const;

const Toggle = ({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) => (
  <button onClick={() => onChange(!checked)} className="flex w-full items-center justify-between rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted/50">
    <div>
      <p className="text-sm font-medium text-zinc-800">{label}</p>
      {desc && <p className="text-xs text-zinc-400">{desc}</p>}
    </div>
    <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-zinc-900" : "bg-zinc-300")}>
      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </span>
  </button>
);

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [section, setSection] = useState<(typeof sections)[number]["key"]>("general");

  const [general, setGeneral] = useState({ platformName: "TiffinWala", email: "hello@tiffinwala.in", phone: "+91 98765 43210", address: "Ahmedabad, Gujarat, India", timezone: "Asia/Kolkata", currency: "INR" });
  const [commission, setCommission] = useState({ defaultRate: 18, gstRate: 18, minPayout: 500, payoutCycle: "weekly" });
  const [orders, setOrders] = useState({ autoAccept: false, orderCutoffHours: 2, cancellationWindow: 4, maxOrdersPerDay: 50 });
  const [subs, setSubs] = useState({ defaultPauseDays: 7, renewalReminder: 3, autoRenew: false, gracePeriod: 1 });
  const [notifs, setNotifs] = useState({ orderAlerts: true, paymentAlerts: true, complaintAlerts: true, weeklyDigest: false });
  const [policies, setPolicies] = useState({ cancellationPolicy: "Customers can cancel orders up to 4 hours before the scheduled delivery time for a full refund. Cancellations within 4 hours may incur a 10% fee.", refundPolicy: "Refunds are processed within 5-7 business days to the original payment method. Subscription refunds are pro-rated based on consumed meals." });

  const save = () => {
    toast("Settings saved", "success");
  };

  return (
    <div>
      <PageHeader title="Platform settings" subtitle="Configure the TiffinWala marketplace" />

      <div className="grid gap-5 lg:grid-cols-4">
        <Card className="h-fit p-2 lg:col-span-1">
          <nav className="space-y-1">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.key}
                  onClick={() => setSection(s.key)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    section === s.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
                  )}
                >
                  <Icon className="h-4 w-4" /> {s.label}
                </button>
              );
            })}
          </nav>
        </Card>

        <div className="lg:col-span-3">
          {section === "general" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">General settings</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Platform name</Label><Input value={general.platformName} onChange={(e) => setGeneral({ ...general, platformName: e.target.value })} /></div>
                <div><Label>Platform email</Label><Input type="email" value={general.email} onChange={(e) => setGeneral({ ...general, email: e.target.value })} /></div>
                <div><Label>Support phone</Label><Input value={general.phone} onChange={(e) => setGeneral({ ...general, phone: e.target.value })} /></div>
                <div><Label>Address</Label><Input value={general.address} onChange={(e) => setGeneral({ ...general, address: e.target.value })} /></div>
                <div>
                  <Label>Timezone</Label>
                  <Select value={general.timezone} onChange={(e) => setGeneral({ ...general, timezone: e.target.value })}>
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                  </Select>
                </div>
                <div>
                  <Label>Currency</Label>
                  <Select value={general.currency} onChange={(e) => setGeneral({ ...general, currency: e.target.value })}>
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                  </Select>
                </div>
              </div>
              <Button className="mt-5" onClick={save}><Save className="h-4 w-4" /> Save settings</Button>
            </Card>
          )}

          {section === "commission" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Commission settings</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Default commission (%)</Label><Input type="number" min={0} max={50} step={0.5} value={commission.defaultRate} onChange={(e) => setCommission({ ...commission, defaultRate: Number(e.target.value) })} /></div>
                <div><Label>GST on commission (%)</Label><Input type="number" min={0} max={28} step={0.5} value={commission.gstRate} onChange={(e) => setCommission({ ...commission, gstRate: Number(e.target.value) })} /></div>
                <div><Label>Minimum payout (₹)</Label><Input type="number" min={0} value={commission.minPayout} onChange={(e) => setCommission({ ...commission, minPayout: Number(e.target.value) })} /></div>
                <div>
                  <Label>Payout cycle</Label>
                  <Select value={commission.payoutCycle} onChange={(e) => setCommission({ ...commission, payoutCycle: e.target.value })}>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </Select>
                </div>
              </div>
              <div className="mt-5 rounded-lg bg-muted/50 p-4 text-sm text-zinc-600">
                <p className="font-medium text-zinc-800">Effective deduction</p>
                <p className="mt-1">Providers pay <strong>{commission.defaultRate}%</strong> commission + <strong>{commission.gstRate}%</strong> GST on commission = <strong>{(commission.defaultRate * (1 + commission.gstRate / 100)).toFixed(1)}%</strong> total deduction.</p>
              </div>
              <Button className="mt-4" onClick={save}><Save className="h-4 w-4" /> Save settings</Button>
            </Card>
          )}

          {section === "orders" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Order settings</h2>
              <div className="space-y-3">
                <Toggle checked={orders.autoAccept} onChange={(v) => setOrders({ ...orders, autoAccept: v })} label="Auto-accept orders" desc="Automatically confirm orders without provider review" />
                <div className="grid gap-4 sm:grid-cols-3">
                  <div><Label>Order cutoff (hours)</Label><Input type="number" min={0} value={orders.orderCutoffHours} onChange={(e) => setOrders({ ...orders, orderCutoffHours: Number(e.target.value) })} /></div>
                  <div><Label>Cancellation window (hours)</Label><Input type="number" min={0} value={orders.cancellationWindow} onChange={(e) => setOrders({ ...orders, cancellationWindow: Number(e.target.value) })} /></div>
                  <div><Label>Max orders/day/provider</Label><Input type="number" min={1} value={orders.maxOrdersPerDay} onChange={(e) => setOrders({ ...orders, maxOrdersPerDay: Number(e.target.value) })} /></div>
                </div>
              </div>
              <Button className="mt-5" onClick={save}><Save className="h-4 w-4" /> Save settings</Button>
            </Card>
          )}

          {section === "subscriptions" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Subscription settings</h2>
              <div className="space-y-3">
                <Toggle checked={subs.autoRenew} onChange={(v) => setSubs({ ...subs, autoRenew: v })} label="Auto-renew subscriptions" desc="Automatically renew active subscriptions at period end" />
                <div className="grid gap-4 sm:grid-cols-3">
                  <div><Label>Max pause days</Label><Input type="number" min={1} max={30} value={subs.defaultPauseDays} onChange={(e) => setSubs({ ...subs, defaultPauseDays: Number(e.target.value) })} /></div>
                  <div><Label>Renewal reminder (days before)</Label><Input type="number" min={0} max={14} value={subs.renewalReminder} onChange={(e) => setSubs({ ...subs, renewalReminder: Number(e.target.value) })} /></div>
                  <div><Label>Grace period (days)</Label><Input type="number" min={0} max={7} value={subs.gracePeriod} onChange={(e) => setSubs({ ...subs, gracePeriod: Number(e.target.value) })} /></div>
                </div>
              </div>
              <Button className="mt-5" onClick={save}><Save className="h-4 w-4" /> Save settings</Button>
            </Card>
          )}

          {section === "notifications" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Notification preferences</h2>
              <div className="space-y-3">
                <Toggle checked={notifs.orderAlerts} onChange={(v) => setNotifs({ ...notifs, orderAlerts: v })} label="Order alerts" desc="Notify on new orders, cancellations and disputes" />
                <Toggle checked={notifs.paymentAlerts} onChange={(v) => setNotifs({ ...notifs, paymentAlerts: v })} label="Payment alerts" desc="Failed payments, refund requests and payout issues" />
                <Toggle checked={notifs.complaintAlerts} onChange={(v) => setNotifs({ ...notifs, complaintAlerts: v })} label="Complaint alerts" desc="New complaints and SLA breaches" />
                <Toggle checked={notifs.weeklyDigest} onChange={(v) => setNotifs({ ...notifs, weeklyDigest: v })} label="Weekly digest" desc="Monday summary of marketplace metrics" />
              </div>
              <Button className="mt-5" onClick={save}><Save className="h-4 w-4" /> Save settings</Button>
            </Card>
          )}

          {section === "policies" && (
            <div className="space-y-5">
              <Card className="p-5">
                <h2 className="mb-4 font-semibold text-zinc-900">Cancellation policy</h2>
                <Textarea value={policies.cancellationPolicy} onChange={(e) => setPolicies({ ...policies, cancellationPolicy: e.target.value })} className="min-h-32" />
              </Card>
              <Card className="p-5">
                <h2 className="mb-4 font-semibold text-zinc-900">Refund policy</h2>
                <Textarea value={policies.refundPolicy} onChange={(e) => setPolicies({ ...policies, refundPolicy: e.target.value })} className="min-h-32" />
              </Card>
              <Button onClick={save}><Save className="h-4 w-4" /> Save policies</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
