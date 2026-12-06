"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CreditCard, KeyRound, LogOut, Save, Store, Truck, UtensilsCrossed } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, Toggle } from "@/components/provider/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const sections = [
  { id: "account", label: "Account", icon: Store },
  { id: "security", label: "Security", icon: KeyRound },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "orders", label: "Orders", icon: UtensilsCrossed },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "payments", label: "Payments", icon: CreditCard },
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { profile, updateProfile } = useProviderStore();
  const [section, setSection] = useState<(typeof sections)[number]["id"]>("account");

  const [account, setAccount] = useState({
    ownerName: profile.ownerName,
    businessName: profile.businessName,
    email: profile.email,
    phone: profile.phone,
  });
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [prefs, setPrefs] = useState({
    newOrderAlerts: true,
    orderUpdates: true,
    subscriptionAlerts: true,
    paymentAlerts: true,
    reviewAlerts: true,
    weeklyReport: false,
    autoAccept: false,
    minPrepTime: 30,
    defaultSlot: "Lunch",
    packingCharges: false,
    contactlessDelivery: true,
  });

  const saveAccount = () => {
    updateProfile({
      ownerName: account.ownerName,
      businessName: account.businessName,
      email: account.email,
      phone: account.phone,
    });
    toast("Account settings saved", "success");
  };

  const changePassword = () => {
    if (!passwords.current || !passwords.next) {
      toast("Fill in all password fields", "error");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      toast("New passwords don't match", "error");
      return;
    }
    if (passwords.next.length < 8) {
      toast("Password must be at least 8 characters", "error");
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    toast("Password updated", "success");
  };

  const prefRows: { key: keyof typeof prefs; label: string; description: string }[] = [
    { key: "newOrderAlerts", label: "New order alerts", description: "Get notified immediately when an order arrives" },
    { key: "orderUpdates", label: "Order status updates", description: "Notifications when order status changes" },
    { key: "subscriptionAlerts", label: "Subscription alerts", description: "New subscribers and renewals" },
    { key: "paymentAlerts", label: "Payment alerts", description: "Payouts, refunds and payment issues" },
    { key: "reviewAlerts", label: "Review alerts", description: "When customers leave reviews" },
    { key: "weeklyReport", label: "Weekly report", description: "Summary email every Monday" },
  ];

  return (
    <div>
      <PageHeader title="Business settings" subtitle="Manage your account and preferences" />

      <div className="grid gap-5 lg:grid-cols-4">
        {/* Section nav */}
        <Card className="h-fit p-2 lg:col-span-1">
          <nav className="space-y-0.5">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  section === s.id ? "bg-brand-50 text-brand-700" : "text-zinc-600 hover:bg-muted"
                )}
              >
                <s.icon className="h-4 w-4" /> {s.label}
              </button>
            ))}
          </nav>
          <div className="mt-2 border-t border-border pt-2">
            <button
              onClick={() => { toast("Logged out (mock)", "info"); router.push("/provider/login"); }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3">
          {section === "account" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Account information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Owner name</Label><Input value={account.ownerName} onChange={(e) => setAccount({ ...account, ownerName: e.target.value })} /></div>
                <div><Label>Business name</Label><Input value={account.businessName} onChange={(e) => setAccount({ ...account, businessName: e.target.value })} /></div>
                <div><Label>Email</Label><Input type="email" value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} /></div>
                <div><Label>Phone</Label><Input value={account.phone} onChange={(e) => setAccount({ ...account, phone: e.target.value })} /></div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={saveAccount}><Save className="h-4 w-4" /> Save changes</Button>
              </div>
            </Card>
          )}

          {section === "security" && (
            <Card className="p-5">
              <h2 className="mb-1 font-semibold text-zinc-900">Change password</h2>
              <p className="mb-4 text-sm text-zinc-500">Use a strong password with at least 8 characters.</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <div><Label>Current password</Label><Input type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} /></div>
                <div><Label>New password</Label><Input type="password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} /></div>
                <div><Label>Confirm new password</Label><Input type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} /></div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={changePassword}><KeyRound className="h-4 w-4" /> Update password</Button>
              </div>
            </Card>
          )}

          {section === "notifications" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Notification preferences</h2>
              <div className="space-y-3">
                {prefRows.map((row) => (
                  <Toggle
                    key={row.key}
                    checked={prefs[row.key] as boolean}
                    onChange={(v) => setPrefs({ ...prefs, [row.key]: v })}
                    label={row.label}
                    description={row.description}
                  />
                ))}
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={() => toast("Notification preferences saved", "success")}><Save className="h-4 w-4" /> Save preferences</Button>
              </div>
            </Card>
          )}

          {section === "orders" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Order settings</h2>
              <div className="space-y-3">
                <Toggle checked={prefs.autoAccept} onChange={(v) => setPrefs({ ...prefs, autoAccept: v })} label="Auto-accept orders" description="Automatically accept new orders during business hours" />
                <div className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
                  <div>
                    <Label>Minimum prep time (minutes)</Label>
                    <Select value={String(prefs.minPrepTime)} onChange={(e) => setPrefs({ ...prefs, minPrepTime: Number(e.target.value) })}>
                      {[15, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
                    </Select>
                  </div>
                  <div>
                    <Label>Default meal slot</Label>
                    <Select value={prefs.defaultSlot} onChange={(e) => setPrefs({ ...prefs, defaultSlot: e.target.value })}>
                      <option>Lunch</option>
                      <option>Dinner</option>
                      <option>Both</option>
                    </Select>
                  </div>
                </div>
                <Toggle checked={prefs.packingCharges} onChange={(v) => setPrefs({ ...prefs, packingCharges: v })} label="Charge packing fee" description="Add a small packing charge to each order" />
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={() => toast("Order settings saved", "success")}><Save className="h-4 w-4" /> Save settings</Button>
              </div>
            </Card>
          )}

          {section === "delivery" && (
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-zinc-900">Delivery settings</h2>
              <div className="space-y-3">
                <Toggle checked={prefs.contactlessDelivery} onChange={(v) => setPrefs({ ...prefs, contactlessDelivery: v })} label="Contactless delivery" description="Leave orders at the door when possible" />
                <div className="rounded-xl border border-border p-4">
                  <Label>Delivery radius note</Label>
                  <p className="text-sm text-zinc-500">Manage delivery areas and charges in <a href="/provider/service-areas" className="text-brand-600 hover:underline">Service areas</a>.</p>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={() => toast("Delivery settings saved", "success")}><Save className="h-4 w-4" /> Save settings</Button>
              </div>
            </Card>
          )}

          {section === "payments" && (
            <Card className="p-5">
              <h2 className="mb-1 font-semibold text-zinc-900">Payout account</h2>
              <p className="mb-4 text-sm text-zinc-500">Earnings are transferred to this account.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Account holder</Label><Input defaultValue="Rajesh Thakor" /></div>
                <div><Label>Bank name</Label><Input defaultValue="HDFC Bank" /></div>
                <div><Label>Account number</Label><Input defaultValue="••••••4521" /></div>
                <div><Label>IFSC</Label><Input defaultValue="HDFC0001234" /></div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={() => toast("Payout details saved", "success")}><Save className="h-4 w-4" /> Save details</Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
