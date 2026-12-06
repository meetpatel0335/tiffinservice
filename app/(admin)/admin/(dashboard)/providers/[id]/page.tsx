"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone, Save, Star, StickyNote } from "lucide-react";
import { getAdminProvider } from "@/lib/admin/mock-data";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Textarea } from "@/components/ui/input";
import { formatINR, formatDayLabel } from "@/lib/utils";

export default function AdminProviderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { providers, orders, subscriptions, reviews, payouts, setProviderStatus, setProviderVerification, updateProviderNotes } = useAdminStore();
  const { toast } = useToast();
  const provider = providers.find((p) => p.id === id) ?? getAdminProvider(id);
  const [notes, setNotes] = useState(provider?.adminNotes ?? "");

  if (!provider) {
    return (
      <EmptyState
        title="Provider not found"
        action={<Link href="/admin/providers" className={buttonClasses({ size: "sm" })}>Back to providers</Link>}
      />
    );
  }

  const providerOrders = orders.filter((o) => o.providerId === provider.id);
  const providerSubs = subscriptions.filter((s) => s.providerId === provider.id);
  const providerReviews = reviews.filter((r) => r.providerName === provider.businessName);
  const providerPayouts = payouts.filter((p) => p.providerId === provider.id);
  const earnings = providerOrders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.providerEarning, 0);

  return (
    <div>
      <Link href="/admin/providers" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to providers
      </Link>

      <PageHeader
        title={provider.businessName}
        subtitle={`${provider.ownerName} · Registered ${formatDayLabel(provider.registeredAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <AdminStatusBadge status={provider.status} className="px-3 py-1 text-sm" />
            <AdminStatusBadge status={provider.verification} className="px-3 py-1 text-sm" />
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {provider.status === "approved" ? (
          <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => { setProviderStatus(provider.id, "suspended"); toast("Provider suspended", "info"); }}>
            Suspend provider
          </Button>
        ) : provider.status === "suspended" || provider.status === "pending" ? (
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setProviderStatus(provider.id, "approved"); toast("Provider activated", "success"); }}>
            Activate provider
          </Button>
        ) : null}
        {provider.verification !== "verified" && (
          <Button size="sm" variant="outline" onClick={() => { setProviderVerification(provider.id, "verified"); toast("Verification approved", "success"); }}>
            Approve verification
          </Button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <FoodImage src={provider.coverImage} alt={provider.businessName} width={400} height={160} className="h-36 w-full object-cover" />
            <div className="p-5">
              <div className="flex items-center gap-1 text-sm font-medium text-zinc-800">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {provider.rating.toFixed(1)} rating
              </div>
              <p className="mt-2 text-sm text-zinc-600">{provider.cuisines.join(" · ")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {provider.foodCategories.map((c) => <Badge key={c} className="bg-muted text-zinc-600">{c}</Badge>)}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Contact & location</h2>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-zinc-600"><Mail className="h-4 w-4 text-zinc-400" /> {provider.email}</p>
              <p className="flex items-center gap-2 text-zinc-600"><Phone className="h-4 w-4 text-zinc-400" /> {provider.phone}</p>
              <p className="flex items-start gap-2 text-zinc-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> {provider.address}, {provider.area}, {provider.city} {provider.pincode}</p>
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <p className="mb-1.5 text-xs font-semibold uppercase text-zinc-500">Service areas</p>
              <div className="flex flex-wrap gap-1.5">
                {provider.serviceAreas.map((a) => <Badge key={a} className="bg-brand-50 text-brand-700">{a}</Badge>)}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Earnings summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Total orders</dt><dd className="font-medium">{provider.totalOrders}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Gross earnings</dt><dd className="font-medium">{formatINR(provider.totalEarnings)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Delivered earnings</dt><dd className="font-medium">{formatINR(earnings)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Payouts</dt><dd className="font-medium">{providerPayouts.length} transactions</dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
              <StickyNote className="h-4 w-4" /> Admin notes
            </h2>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-24" placeholder="Internal notes..." />
            <Button size="sm" className="mt-3" onClick={() => { updateProviderNotes(provider.id, notes); toast("Notes saved", "success"); }}>
              <Save className="h-3.5 w-3.5" /> Save notes
            </Button>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Order history ({providerOrders.length})</h2>
            {providerOrders.length === 0 ? <p className="text-sm text-zinc-400">No orders.</p> : (
              <Table head={["Order", "Customer", "Date", "Total", "Earning", "Status"]}>
                {providerOrders.slice(0, 8).map((o) => (
                  <tr key={o.id} className="hover:bg-muted/40">
                    <Td className="font-mono text-xs">
                      <Link href={`/admin/orders/${o.id}`} className="text-brand-600 hover:underline">{o.orderNumber}</Link>
                    </Td>
                    <Td>{o.customerName}</Td>
                    <Td className="text-zinc-500">{formatDayLabel(o.scheduledDate)}</Td>
                    <Td className="font-medium">{formatINR(o.total)}</Td>
                    <Td className="text-emerald-600">{formatINR(o.providerEarning)}</Td>
                    <Td><AdminStatusBadge status={o.status} /></Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Subscriptions ({providerSubs.length})</h2>
            {providerSubs.length === 0 ? <p className="text-sm text-zinc-400">No subscriptions.</p> : (
              <div className="space-y-2">
                {providerSubs.map((s) => (
                  <Link key={s.id} href={`/admin/subscriptions/${s.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 hover:border-zinc-300">
                    <div>
                      <p className="text-sm font-medium text-zinc-800">{s.planName} · {s.customerName}</p>
                      <p className="text-xs text-zinc-400">{formatDayLabel(s.startDate)} → {formatDayLabel(s.endDate)}</p>
                    </div>
                    <AdminStatusBadge status={s.status} />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Reviews ({providerReviews.length})</h2>
            {providerReviews.length === 0 ? <p className="text-sm text-zinc-400">No reviews.</p> : (
              <div className="space-y-3">
                {providerReviews.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-zinc-800">{r.customerName}</span>
                      <span className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                      <AdminStatusBadge status={r.status} />
                    </div>
                    <p className="mt-1 text-sm text-zinc-600">{r.text}</p>
                    <p className="mt-1 text-xs text-zinc-400">{r.foodItem} · {formatDayLabel(r.date)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
