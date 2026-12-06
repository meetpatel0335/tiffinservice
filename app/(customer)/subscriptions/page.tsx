"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Pause, Play, Repeat, SkipForward, XCircle } from "lucide-react";
import { useSubscriptions, useToast } from "@/lib/store";
import { providers } from "@/lib/mock-data";
import { addDaysISO, formatDate, formatINR, toISODate } from "@/lib/utils";
import type { Subscription } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const statusStyles: Record<Subscription["status"], string> = {
  active: "bg-emerald-50 text-emerald-700",
  paused: "bg-amber-50 text-amber-700",
  expired: "bg-zinc-100 text-zinc-500",
  cancelled: "bg-red-50 text-red-600",
};

function SubscriptionCard({ sub }: { sub: Subscription }) {
  const { setSubscriptionStatus, toggleSkipDate } = useSubscriptions();
  const { toast } = useToast();
  const [showSkip, setShowSkip] = useState(false);

  const upcoming = Array.from({ length: 5 }, (_, i) => addDaysISO(toISODate(new Date()), i + 1));
  const monthlyTotal = sub.pricePerMeal * sub.mealsPerDay * sub.daysPerWeek * 4;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
        <FoodImage src={sub.providerImage} alt={sub.providerName} width={80} height={80} className="h-20 w-20 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/providers/${sub.providerSlug}`} className="font-semibold text-zinc-900 hover:text-brand-600">
              {sub.providerName}
            </Link>
            <Badge className={statusStyles[sub.status]}>{sub.status}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-zinc-500">
            {sub.planName} · {sub.mealsPerDay} meal{sub.mealsPerDay > 1 ? "s" : ""}/day · {sub.daysPerWeek} days/week
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(sub.startDate)} → {sub.endDate ? formatDate(sub.endDate) : "Ongoing"}</span>
            <span>{formatINR(sub.pricePerMeal)}/meal · ~{formatINR(monthlyTotal)}/month</span>
            {sub.nextDelivery && <span>Next: {formatDate(sub.nextDelivery)}</span>}
          </div>

          {sub.status === "active" && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-medium text-zinc-500">Upcoming deliveries — tap to skip</p>
              <div className="flex gap-1.5">
                {upcoming.map((d) => {
                  const skipped = sub.skippedDates.includes(d);
                  return (
                    <button
                      key={d}
                      onClick={() => toggleSkipDate(sub.id, d)}
                      className={cn(
                        "rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors",
                        skipped
                          ? "border-zinc-200 bg-zinc-50 text-zinc-400 line-through"
                          : "border-border text-zinc-600 hover:border-brand-300"
                      )}
                      title={skipped ? "Click to unskip" : "Click to skip this day"}
                    >
                      {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {sub.status !== "expired" && sub.status !== "cancelled" && (
          <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
            {sub.status === "active" ? (
              <>
                <Button size="sm" variant="outline" onClick={() => { setSubscriptionStatus(sub.id, "paused"); toast("Subscription paused"); }}>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowSkip(!showSkip)}>
                  <SkipForward className="h-3.5 w-3.5" /> Skip meal
                </Button>
                <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-50" onClick={() => { setSubscriptionStatus(sub.id, "cancelled"); toast("Subscription cancelled", "info"); }}>
                  <XCircle className="h-3.5 w-3.5" /> Cancel
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => { setSubscriptionStatus(sub.id, "active"); toast("Subscription resumed"); }}>
                <Play className="h-3.5 w-3.5" /> Resume
              </Button>
            )}
          </div>
        )}
      </div>
      {showSkip && (
        <div className="border-t border-border bg-amber-50/60 px-5 py-3 text-xs text-amber-800">
          Tap any upcoming date above to skip that day&apos;s meal. Skipped days are not billed.
        </div>
      )}
    </Card>
  );
}

export default function SubscriptionsPage() {
  const { subscriptions } = useSubscriptions();
  const active = subscriptions.filter((s) => s.status === "active" || s.status === "paused");
  const inactive = subscriptions.filter((s) => s.status === "expired" || s.status === "cancelled");

  // Plans available to subscribe (from all providers)
  const availablePlans = providers.flatMap((p) =>
    p.plans.map((plan) => ({ provider: p, plan }))
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">My subscriptions</h1>
          <p className="mt-1 text-sm text-zinc-500">Manage your meal plans — pause, skip or resume anytime.</p>
        </div>
        <Link href="/explore" className={buttonClasses({ variant: "outline" })}>
          <Repeat className="h-4 w-4" /> Browse plans
        </Link>
      </div>

      {active.length > 0 && (
        <section className="mt-6 space-y-4">
          {active.map((s) => <SubscriptionCard key={s.id} sub={s} />)}
        </section>
      )}

      {inactive.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Past subscriptions</h2>
          <div className="space-y-4 opacity-80">
            {inactive.map((s) => <SubscriptionCard key={s.id} sub={s} />)}
          </div>
        </section>
      )}

      {subscriptions.length === 0 && (
        <EmptyState
          className="mt-8"
          icon={<Repeat className="h-14 w-14" />}
          title="No subscriptions yet"
          description="Subscribe to a weekly or monthly meal plan and never worry about lunch again"
          action={<Link href="/explore" className={buttonClasses()}>Explore providers</Link>}
        />
      )}

      <section className="mt-12">
        <h2 className="text-lg font-bold text-zinc-900">Available plans</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {availablePlans.slice(0, 6).map(({ provider, plan }) => (
            <Card key={`${provider.id}-${plan.id}`} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link href={`/providers/${provider.slug}`} className="text-sm font-semibold text-zinc-900 hover:text-brand-600">
                    {provider.name}
                  </Link>
                  <h3 className="mt-0.5 font-bold text-zinc-900">{plan.name}</h3>
                </div>
                <p className="text-right">
                  <span className="text-lg font-extrabold text-zinc-900">{formatINR(plan.pricePerMeal * plan.mealsPerDay)}</span>
                  <span className="block text-xs text-zinc-400">/day</span>
                </p>
              </div>
              <p className="mt-1 text-xs text-zinc-500">{plan.description}</p>
              <ul className="mt-3 space-y-1">
                {plan.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <span className="h-1 w-1 rounded-full bg-brand-400" /> {f}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
