"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Pause, Phone, Play, SkipForward } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel } from "@/lib/utils";

export default function SubscriptionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { subscriptions, setSubscriptionStatus } = useProviderStore();
  const { toast } = useToast();
  const sub = subscriptions.find((s) => s.id === id);

  if (!sub) {
    return (
      <EmptyState
        title="Subscription not found"
        description="This subscription may have been removed."
        action={<Link href="/provider/subscriptions" className={buttonClasses({ size: "sm" })}>Back to subscriptions</Link>}
      />
    );
  }

  const dailyPrice = sub.pricePerMeal * sub.mealsPerDay;
  const totalValue = dailyPrice * sub.daysPerWeek * 4; // approx monthly

  const act = (status: typeof sub.status, label: string) => {
    setSubscriptionStatus(sub.id, status);
    toast(label, "success");
  };

  return (
    <div>
      <Link href="/provider/subscriptions" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to subscriptions
      </Link>

      <PageHeader
        title={`${sub.customerName} — ${sub.planName}`}
        subtitle={`Subscription ${sub.id.toUpperCase()}`}
        actions={<StatusBadge status={sub.status} className="px-3 py-1 text-sm" />}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Plan & schedule</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-zinc-500">Plan</p>
                <p className="font-semibold text-zinc-900">{sub.planName}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-zinc-500">Duration</p>
                <p className="font-semibold text-zinc-900">{formatDayLabel(sub.startDate)} → {formatDayLabel(sub.endDate)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-zinc-500">Meals</p>
                <p className="font-semibold text-zinc-900">{sub.mealsPerDay}/day · {sub.daysPerWeek} days/week</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-zinc-500">Fulfillment</p>
                <p className="font-semibold capitalize text-zinc-900">{sub.fulfillment}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className="bg-brand-50 text-brand-700">{formatINR(dailyPrice)}/day</Badge>
              <Badge className="bg-emerald-50 text-emerald-700">~{formatINR(totalValue)}/month</Badge>
              {sub.nextDelivery && <Badge className="bg-muted text-zinc-600">Next delivery: {formatDayLabel(sub.nextDelivery)}</Badge>}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <CalendarDays className="h-4 w-4" /> Meal schedule
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-zinc-500">Skipped dates ({sub.skippedDates.length})</p>
                {sub.skippedDates.length === 0 ? (
                  <p className="text-sm text-zinc-400">None</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {sub.skippedDates.map((d) => <Badge key={d} className="bg-amber-50 text-amber-700">{formatDayLabel(d)}</Badge>)}
                  </div>
                )}
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-zinc-500">Paused dates ({sub.pausedDates.length})</p>
                {sub.pausedDates.length === 0 ? (
                  <p className="text-sm text-zinc-400">None</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {sub.pausedDates.map((d) => <Badge key={d} className="bg-violet-50 text-violet-700">{formatDayLabel(d)}</Badge>)}
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Timeline</h2>
            <div className="space-y-0">
              {[
                { label: "Subscription created", date: sub.startDate, done: true },
                { label: "First delivery", date: sub.startDate, done: true },
                { label: "Mid-cycle review", date: formatDayLabel(sub.startDate), done: sub.status === "active" },
                { label: "Subscription ends", date: sub.endDate, done: sub.status === "expired" },
              ].map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${step.done ? "bg-brand-500 text-white" : "bg-zinc-200 text-zinc-500"}`}>
                      {step.done ? "✓" : i + 1}
                    </span>
                    {i < 3 && <span className={`w-px flex-1 ${step.done ? "bg-brand-400" : "bg-border"}`} />}
                  </div>
                  <div className="pb-4">
                    <p className={`text-sm font-medium ${step.done ? "text-zinc-900" : "text-zinc-400"}`}>{step.label}</p>
                    <p className="text-xs text-zinc-400">{formatDayLabel(step.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={sub.customerName} size="lg" />
              <div>
                <p className="font-semibold text-zinc-900">{sub.customerName}</p>
                <p className="flex items-center gap-1 text-xs text-zinc-500"><Phone className="h-3 w-3" /> {sub.customerPhone}</p>
              </div>
            </div>
            <Link href="/provider/customers" className="mt-3 inline-block text-sm font-medium text-brand-600 hover:underline">
              View customer profile →
            </Link>
          </Card>

          {(sub.status === "active" || sub.status === "paused" || sub.status === "pending") && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-zinc-900">Manage</h2>
              <div className="space-y-2">
                {sub.status === "active" && (
                  <>
                    <Button variant="outline" className="w-full" onClick={() => act("paused", "Subscription paused")}>
                      <Pause className="h-4 w-4" /> Pause subscription
                    </Button>
                    <Button variant="outline" className="w-full" onClick={() => toast("Skip meal noted for next delivery", "info")}>
                      <SkipForward className="h-4 w-4" /> Skip next meal
                    </Button>
                  </>
                )}
                {sub.status === "paused" && (
                  <Button className="w-full" onClick={() => act("active", "Subscription resumed")}>
                    <Play className="h-4 w-4" /> Resume subscription
                  </Button>
                )}
                {sub.status === "pending" && (
                  <Button className="w-full" onClick={() => act("active", "Subscription activated")}>
                    <Play className="h-4 w-4" /> Activate subscription
                  </Button>
                )}
                <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50" onClick={() => act("cancelled", "Subscription cancelled")}>
                  Cancel subscription
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
