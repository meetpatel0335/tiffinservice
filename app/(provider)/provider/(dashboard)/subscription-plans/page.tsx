"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, cn } from "@/lib/utils";

export default function SubscriptionPlansPage() {
  const { plans, deletePlan } = useProviderStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

  const filtered = plans.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || (filter === "active" ? p.isActive : !p.isActive);
    return matchSearch && matchFilter;
  });

  return (
    <div>
      <PageHeader
        title="Subscription plans"
        subtitle="Meal plans customers can subscribe to"
        actions={
          <Link href="/provider/subscription-plans/add" className={buttonClasses()}>
            <Plus className="h-4 w-4" /> Create plan
          </Link>
        }
      />

      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search plans..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5">
          {(["all", "active", "inactive"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors",
                filter === f ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No plans found"
          description={search ? "Try a different search term." : "Create your first subscription plan to start earning recurring revenue."}
          action={<Link href="/provider/subscription-plans/add" className={buttonClasses({ size: "sm" })}><Plus className="h-4 w-4" /> Create plan</Link>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((plan) => (
            <Card key={plan.id} className={cn("flex flex-col p-5", !plan.isActive && "opacity-70")}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-zinc-900">{plan.name}</h3>
                  <p className="mt-0.5 text-xs text-zinc-500">{plan.durationDays} days · {plan.mealsPerDay} meal{plan.mealsPerDay > 1 ? "s" : ""}/day · {plan.totalMeals} total</p>
                </div>
                <StatusBadge status={plan.isActive ? "active" : "expired"} />
              </div>
              <p className="mb-3 line-clamp-2 text-sm text-zinc-500">{plan.description}</p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {plan.mealTypes.map((t) => <Badge key={t} className="bg-muted text-zinc-600 capitalize">{t}</Badge>)}
                {plan.fulfillment.map((f) => <Badge key={f} className="bg-brand-50 text-brand-700 capitalize">{f}</Badge>)}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                <div>
                  <p className="text-lg font-bold text-zinc-900">{formatINR(plan.price)}</p>
                  <p className="text-xs text-zinc-400">{formatINR(plan.price / plan.totalMeals)}/meal</p>
                </div>
                <div className="flex gap-1.5">
                  <Link href={`/provider/subscription-plans/${plan.id}/edit`} className={buttonClasses({ variant: "outline", size: "sm" })}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-500 hover:bg-red-50"
                    onClick={() => {
                      deletePlan(plan.id);
                      toast(`"${plan.name}" deleted`, "info");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
