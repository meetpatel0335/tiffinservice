"use client";

import { useParams, useRouter } from "next/navigation";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { FoodItemForm } from "@/components/provider/menu/food-item-form";
import { PageHeader } from "@/components/provider/shared";
import { Button, buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import type { ProviderFoodItem } from "@/types/provider";

export default function EditFoodItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const { menuItems, updateMenuItem, deleteMenuItem } = useProviderStore();
  const item = menuItems.find((m) => m.id === id);

  if (!item) {
    return (
      <EmptyState
        title="Food item not found"
        description="This item may have been deleted."
        action={<a href="/provider/menu" className={buttonClasses({ size: "sm" })}>Back to menu</a>}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={`Edit: ${item.name}`}
        subtitle="Update details, pricing and availability"
        actions={
          <Button
            size="sm"
            variant="outline"
            className="border-red-200 text-red-600 hover:bg-red-50"
            onClick={() => {
              deleteMenuItem(item.id);
              toast(`${item.name} deleted`, "info");
              router.push("/provider/menu");
            }}
          >
            Delete item
          </Button>
        }
      />
      <FoodItemForm
        initial={item}
        submitLabel="Save changes"
        onSubmit={(updated: ProviderFoodItem) => updateMenuItem(item.id, updated)}
      />
    </div>
  );
}
