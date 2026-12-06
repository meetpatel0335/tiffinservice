"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone, StickyNote } from "lucide-react";
import { providerCustomersSeed } from "@/lib/provider/mock-data";
import { useProviderStore } from "@/lib/provider/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel } from "@/lib/utils";

export default function CustomerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, subscriptions } = useProviderStore();
  const customer = providerCustomersSeed.find((c) => c.id === id);

  if (!customer) {
    return (
      <EmptyState
        title="Customer not found"
        description="This customer may no longer be in your records."
        action={<Link href="/provider/customers" className={buttonClasses({ size: "sm" })}>Back to customers</Link>}
      />
    );
  }

  const customerOrders = orders.filter((o) => o.customerId === customer.id);
  const customerSubs = subscriptions.filter((s) => s.customerId === customer.id);

  return (
    <div>
      <Link href="/provider/customers" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to customers
      </Link>

      <PageHeader
        title={customer.name}
        subtitle={`Customer since ${customer.lastOrderDate}`}
        actions={
          <div className="flex items-center gap-3">
            {customer.activeSubscriptions > 0 && <StatusBadge status="active" />}
            <Avatar name={customer.name} size="lg" />
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Contact</h2>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-zinc-600"><Phone className="h-4 w-4 text-zinc-400" /> {customer.phone}</p>
              {customer.email && <p className="flex items-center gap-2 text-zinc-600"><Mail className="h-4 w-4 text-zinc-400" /> {customer.email}</p>}
              <p className="flex items-start gap-2 text-zinc-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> {customer.area}, Ahmedabad</p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Saved addresses</h2>
            <div className="space-y-2">
              {customer.addresses.map((a, i) => (
                <div key={i} className="rounded-lg border border-border p-3">
                  <p className="text-xs font-semibold uppercase text-zinc-400">{a.label}</p>
                  <p className="mt-0.5 text-sm text-zinc-700">{a.address}</p>
                </div>
              ))}
            </div>
          </Card>

          {customer.notes && (
            <Card className="border-amber-200 bg-amber-50/50 p-5">
              <h2 className="mb-2 flex items-center gap-2 font-semibold text-amber-800">
                <StickyNote className="h-4 w-4" /> Notes
              </h2>
              <p className="text-sm text-amber-700">{customer.notes}</p>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Total orders</dt><dd className="font-medium text-zinc-800">{customer.totalOrders}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Total spent</dt><dd className="font-medium text-zinc-800">{formatINR(customer.totalSpent)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Avg order</dt><dd className="font-medium text-zinc-800">{formatINR(Math.round(customer.totalSpent / Math.max(customer.totalOrders, 1)))}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Last order</dt><dd className="font-medium text-zinc-800">{formatDayLabel(customer.lastOrderDate)}</dd></div>
            </dl>
            <Button variant="outline" size="sm" className="mt-4 w-full">Add note</Button>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Order history ({customerOrders.length})</h2>
            {customerOrders.length === 0 ? (
              <p className="text-sm text-zinc-400">No orders yet.</p>
            ) : (
              <div className="space-y-2">
                {customerOrders.slice(0, 8).map((o) => (
                  <Link key={o.id} href={`/provider/orders/${o.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:border-zinc-300">
                    <div>
                      <p className="text-sm font-medium text-zinc-800">{o.orderNumber}</p>
                      <p className="text-xs text-zinc-400">{formatDayLabel(o.scheduledDate)} · {o.slot}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-zinc-800">{formatINR(o.total)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Subscriptions ({customerSubs.length})</h2>
            {customerSubs.length === 0 ? (
              <p className="text-sm text-zinc-400">No subscriptions.</p>
            ) : (
              <div className="space-y-2">
                {customerSubs.map((s) => (
                  <Link key={s.id} href={`/provider/subscriptions/${s.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:border-zinc-300">
                    <div>
                      <p className="text-sm font-medium text-zinc-800">{s.planName}</p>
                      <p className="text-xs text-zinc-400">{s.startDate} → {s.endDate}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-zinc-800">{formatINR(s.pricePerMeal * s.mealsPerDay)}/day</span>
                      <StatusBadge status={s.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
