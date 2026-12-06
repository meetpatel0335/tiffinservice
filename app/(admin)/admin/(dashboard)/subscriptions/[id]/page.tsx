"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarRange, Pause, Play, Save, StickyNote, XCircle } from "lucide-react";
import { getAdminSubscription } from "@/lib/admin/mock-data";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Textarea } from "@/components/ui/input";
import { formatINR, formatDayLabel } from "@/lib/utils";
import type { AdminSubscription } from "@/types/admin";

export default function AdminSubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { subscriptions, setSubscriptionStatus, updateSubscriptionNotes } = useAdminStore();
  const { toast } = useToast();
  const sub = subscriptions.find((s) => s.id === id) ?? getAdminSubscription(id);
  const [notes, setNotes] = useState(sub?.adminNotes ?? "");

  if (!sub) {
    return (
      <EmptyState
        title="Subscription not found"
        action={<Link href="/admin/subscriptions" className={buttonClasses({ size: "sm" })}>Back to subscriptions</Link>}
      />
    );
  }

  const remaining = sub.totalMeals - sub.completedMeals - sub.skippedMeals;

  const act = (status: AdminSubscription["status"], label: string) => {
    setSubscriptionStatus(sub.id, status);
    toast(`Subscription ${label}`, "success");
  };

  return (
    <div>
      <Link href="/admin/subscriptions" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to subscriptions
      </Link>

      <PageHeader
        title={`${sub.planName} — ${sub.customerName}`}
        subtitle={`Subscription ${sub.id.toUpperCase()} · ${formatDayLabel(sub.startDate)} to ${formatDayLabel(sub.endDate)}`}
        actions={
          <div className="flex items-center gap-2">
            <AdminStatusBadge status={sub.status} className="px-3 py-1 text-sm" />
            <AdminStatusBadge status={sub.paymentStatus} className="px-3 py-1 text-sm" />
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {sub.status === "active" && (
          <Button size="sm" variant="outline" onClick={() => act("paused", "paused")}>
            <Pause className="h-4 w-4" /> Pause subscription
          </Button>
        )}
        {sub.status === "paused" && (
          <Button size="sm" onClick={() => act("active", "resumed")}>
            <Play className="h-4 w-4" /> Resume subscription
          </Button>
        )}
        {(sub.status === "active" || sub.status === "paused") && (
          <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => act("cancelled", "cancelled")}>
            <XCircle className="h-4 w-4" /> Cancel subscription
          </Button>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Plan details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Plan</dt><dd className="font-medium text-zinc-800">{sub.planName}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Duration</dt><dd className="font-medium capitalize text-zinc-800">{sub.duration}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Meals/day</dt><dd className="font-medium text-zinc-800">{sub.mealsPerDay}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Total price</dt><dd className="font-bold text-zinc-900">{formatINR(sub.price)}</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Commission</dt><dd className="font-medium text-amber-600">{formatINR(sub.price * 0.18)}</dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Progress</h2>
            <div className="mb-3 flex h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="bg-emerald-500" style={{ width: `${(sub.completedMeals / sub.totalMeals) * 100}%` }} />
              <div className="bg-zinc-300" style={{ width: `${(sub.skippedMeals / sub.totalMeals) * 100}%` }} />
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-zinc-500">Completed</dt><dd className="font-medium text-emerald-600">{sub.completedMeals} meals</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Skipped</dt><dd className="font-medium text-zinc-600">{sub.skippedMeals} meals</dd></div>
              <div className="flex justify-between"><dt className="text-zinc-500">Paused days</dt><dd className="font-medium text-zinc-600">{sub.pausedDays} days</dd></div>
              <div className="flex justify-between border-t border-border pt-2"><dt className="font-medium text-zinc-700">Remaining</dt><dd className="font-bold text-zinc-900">{remaining} meals</dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
              <StickyNote className="h-4 w-4" /> Admin notes
            </h2>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-20" placeholder="Internal notes..." />
            <Button size="sm" className="mt-3" onClick={() => { updateSubscriptionNotes(sub.id, notes); toast("Notes saved", "success"); }}>
              <Save className="h-3.5 w-3.5" /> Save notes
            </Button>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Customer</h2>
              <Link href={`/admin/customers/${sub.customerId}`} className="font-medium text-brand-600 hover:underline">{sub.customerName}</Link>
              <p className="mt-1 text-xs text-zinc-400">ID: {sub.customerId.toUpperCase()}</p>
            </Card>
            <Card className="p-5">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Provider</h2>
              <Link href={`/admin/providers/${sub.providerId}`} className="font-medium text-brand-600 hover:underline">{sub.providerName}</Link>
              <p className="mt-1 text-xs text-zinc-400">ID: {sub.providerId.toUpperCase()}</p>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <CalendarRange className="h-4 w-4" /> Meal schedule
            </h2>
            <Table head={["Date", "Lunch", "Dinner", "Status"]}>
              {Array.from({ length: 14 }, (_, i) => {
                const date = new Date(sub.startDate);
                date.setDate(date.getDate() + i);
                const iso = date.toISOString().slice(0, 10);
                const lunchStatus = sub.skippedDates?.includes(`${iso}-lunch`) ? "skipped" : sub.pausedDates?.includes(iso) ? "paused" : "served";
                const dinnerStatus = sub.skippedDates?.includes(`${iso}-dinner`) ? "skipped" : sub.pausedDates?.includes(iso) ? "paused" : "served";
                return (
                  <tr key={iso} className="hover:bg-muted/40">
                    <Td className="whitespace-nowrap text-zinc-600">{formatDayLabel(iso)}</Td>
                    <Td><Badge className={lunchStatus === "served" ? "bg-emerald-50 text-emerald-700" : lunchStatus === "skipped" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}>{lunchStatus}</Badge></Td>
                    <Td><Badge className={dinnerStatus === "served" ? "bg-emerald-50 text-emerald-700" : dinnerStatus === "skipped" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}>{dinnerStatus}</Badge></Td>
                    <Td className="text-xs text-zinc-400">
                      {i < sub.completedMeals / sub.mealsPerDay ? "Completed" : sub.status === "active" ? "Upcoming" : sub.status}
                    </Td>
                  </tr>
                );
              })}
            </Table>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Payment</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex justify-between rounded-lg bg-muted/50 p-3"><dt className="text-zinc-500">Amount</dt><dd className="font-bold text-zinc-900">{formatINR(sub.price)}</dd></div>
              <div className="flex justify-between rounded-lg bg-muted/50 p-3"><dt className="text-zinc-500">Method</dt><dd className="font-medium capitalize text-zinc-800">{sub.paymentMethod}</dd></div>
              <div className="flex justify-between rounded-lg bg-muted/50 p-3"><dt className="text-zinc-500">Status</dt><dd><AdminStatusBadge status={sub.paymentStatus} /></dd></div>
              <div className="flex justify-between rounded-lg bg-muted/50 p-3"><dt className="text-zinc-500">Transaction</dt><dd className="font-mono text-xs text-zinc-600">TXN-{sub.id.toUpperCase().slice(-8)}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
