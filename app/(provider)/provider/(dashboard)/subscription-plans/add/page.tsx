"use client";

import { useProviderStore } from "@/lib/provider/store";
import { PlanForm } from "@/components/provider/plans/plan-form";
import { PageHeader } from "@/components/provider/shared";
import type { ProviderPlan } from "@/types/provider";

export default function AddPlanPage() {
  const { addPlan } = useProviderStore();
  return (
    <div>
      <PageHeader title="Create subscription plan" subtitle="Define a meal plan customers can subscribe to" />
      <PlanForm onSubmit={(plan: ProviderPlan) => addPlan(plan)} submitLabel="Create plan" />
    </div>
  );
}
