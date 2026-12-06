"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone, Save, StickyNote } from "lucide-react";
import { getAdminCustomer } from "@/lib/admin/mock-data";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Textarea } from "@/components/ui/input";
import { formatINR, formatDayLabel } from "@/lib/utils";

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { customers, orders, subscriptions, payments, reviews, setCustomerStatus, updateCustomerNotes } = useAdminStore();
  const { toast } = useToast();
  const customer = customers.find((c) => c.id === id) ?? getAdminCustomer(id);
  const [notes, setNotes] = useState(customer?.adminNotes ?? "");

  if (!customer) {
    return (
      <EmptyState
        title="Customer not found"
        action={<Link href="/admin/customers" className={buttonClasses({ size: "sm" })}>Back to customers</Link>}
      />
    );
  }

  const customerOrders = orders.filter((o) => o.customerId === customer.id);
  const customerSubs = subscriptions.filter((s) => s.customerId === customer.id);
  const customerPayments = payments.filter((p) => p.customerName === customer.name);
  const customerReviews = reviews.filter((r) => r.customerName === customer.name);

  return (
    <div>
      <Link href="/admin/customers" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to customers
      </Link>

      <PageHeader
        title={customer.name}
        subtitle={`Customer ID: ${customer.id.toUpperCase()} · Joined ${formatDayLabel(customer.registeredAt)}`}
        actions={
          <div className="flex items-center gap-3">
            <AdminStatusBadge status={customer.status} className="px-3 py-1 text-sm" />
            <Avatar name={customer.name} size="lg" />
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={customer.status === "active" ? "outline" : "primary"}
          className={customer.status !== "active" ? "bg-emerald-600 hover:bg-emerald-700" : "border-red-200 text-red-600 hover:bg-red-50"}
          onClick={() => {
            const next = customer.status === "active" ? "deactivated" : "active";
            setCustomerStatus(customer.id, next);
            toast(`Customer ${next === "active" ? "activated" : "deactivated"}`, "success");
          }}
        >
          {customer.status === "active" ? "Deactivate account" : "Activate account"}
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Contact</h2>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-zinc-600"><Mail className="h-4 w-4 text-zinc-400" /> {customer.email}</p>
              <p className="flex items-center gap-2 text-zinc-600"><Phone className="h-4 w-4 text-zinc-400" /> {customer.phone}</p>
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

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Total orders</dt><dd className="font-medium">{customer.totalOrders}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Total spent</dt><dd className="font-medium">{formatINR(customer.totalSpent)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Avg order</dt><dd className="font-medium">{formatINR(Math.round(customer.totalSpent / Math.max(customer.totalOrders, 1)))}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Status</dt><dd><AdminStatusBadge status={customer.status} /></dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
              <StickyNote className="h-4 w-4" /> Admin notes
            </h2>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal notes about this customer..." className="min-h-24" />
            <Button size="sm" className="mt-3" onClick={() => { updateCustomerNotes(customer.id, notes); toast("Notes saved", "success"); }}>
              <Save className="h-3.5 w-3.5" /> Save notes
            </Button>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Order history ({customerOrders.length})</h2>
            {customerOrders.length === 0 ? <p className="text-sm text-zinc-400">No orders.</p> : (
              <Table head={["Order", "Provider", "Date", "Total", "Status"]}>
                {customerOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/40">
                    <Td className="font-mono text-xs">
                      <Link href={`/admin/orders/${o.id}`} className="text-brand-600 hover:underline">{o.orderNumber}</Link>
                    </Td>
                    <Td>{o.providerName}</Td>
                    <Td className="text-zinc-500">{formatDayLabel(o.scheduledDate)}</Td>
                    <Td className="font-medium">{formatINR(o.total)}</Td>
                    <Td><AdminStatusBadge status={o.status} /></Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Subscriptions ({customerSubs.length})</h2>
            {customerSubs.length === 0 ? <p className="text-sm text-zinc-400">No subscriptions.</p> : (
              <div className="space-y-2">
                {customerSubs.map((s) => (
                  <Link key={s.id} href={`/admin/subscriptions/${s.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 hover:border-zinc-300">
                    <div>
                      <p className="text-sm font-medium text-zinc-800">{s.planName} · {s.providerName}</p>
                      <p className="text-xs text-zinc-400">{formatDayLabel(s.startDate)} → {formatDayLabel(s.endDate)}</p>
                    </div>
                    <AdminStatusBadge status={s.status} />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Payment history ({customerPayments.length})</h2>
            {customerPayments.length === 0 ? <p className="text-sm text-zinc-400">No payments.</p> : (
              <Table head={["Transaction", "Type", "Amount", "Method", "Status", "Date"]}>
                {customerPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/40">
                    <Td className="font-mono text-xs">{p.transactionId}</Td>
                    <Td><Badge className="bg-muted text-zinc-600 capitalize">{p.type}</Badge></Td>
                    <Td className="font-medium">{formatINR(p.amount)}</Td>
                    <Td className="capitalize text-zinc-500">{p.method}</Td>
                    <Td><AdminStatusBadge status={p.status} /></Td>
                    <Td className="text-zinc-500">{formatDayLabel(p.date)}</Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Reviews ({customerReviews.length})</h2>
            {customerReviews.length === 0 ? <p className="text-sm text-zinc-400">No reviews.</p> : (
              <div className="space-y-3">
                {customerReviews.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-zinc-800">{r.providerName}</span>
                      <span className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                      <AdminStatusBadge status={r.status} />
                    </div>
                    <p className="mt-1 text-sm text-zinc-600">{r.text}</p>
                    <p className="mt-1 text-xs text-zinc-400">{formatDayLabel(r.date)}</p>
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
