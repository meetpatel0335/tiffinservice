"use client";

import { useProviderStore } from "@/lib/provider/store";
import { FoodItemForm } from "@/components/provider/menu/food-item-form";
import { PageHeader } from "@/components/provider/shared";
import type { ProviderFoodItem } from "@/types/provider";

export default function AddFoodItemPage() {
  const { addMenuItem } = useProviderStore();
  return (
    <div>
      <PageHeader title="Add food item" subtitle="Create a new dish for your menu" />
      <FoodItemForm onSubmit={(item: ProviderFoodItem) => addMenuItem(item)} submitLabel="Add to menu" />
    </div>
  );
}
