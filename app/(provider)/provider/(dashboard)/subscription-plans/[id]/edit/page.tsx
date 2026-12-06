"use client";

import { useParams, useRouter } from "next/navigation";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PlanForm } from "@/components/provider/plans/plan-form";
import { PageHeader } from "@/components/provider/shared";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import type { ProviderPlan } from "@/types/provider";

export default function EditPlanPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { plans, updatePlan, deletePlan } = useProviderStore();
  const plan = plans.find((p) => p.id === id);

  if (!plan) {
    return (
      <EmptyState
        title="Plan not found"
        description="This plan may have been deleted."
        action={<a href="/provider/subscription-plans" className={buttonClasses({ size: "sm" })}>Back to plans</a>}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={`Edit: ${plan.name}`}
        subtitle="Update plan pricing, meals and policies"
        actions={
          <Button
            size="sm"
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => {
              deletePlan(plan.id);
              toast(`"${plan.name}" deleted`, "info");
              router.push("/provider/subscription-plans");
            }}
          >
            Delete plan
          </Button>
        }
      />
      <PlanForm initial={plan} submitLabel="Save changes" onSubmit={(updated: ProviderPlan) => updatePlan(plan.id, updated)} />
    </div>
  );
}
