"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { FoodItem } from "@/types";
import { formatINR } from "@/lib/utils";
import { useCart, useToast } from "@/lib/store";
import { FoodImage } from "@/components/shared/food-image";
import { VegBadge } from "@/components/shared/veg-badge";
import { Button } from "@/components/ui/button";

export function FoodCard({ food, showProvider = true }: { food: FoodItem; showProvider?: boolean }) {
  const { addItem } = useCart();
  const { toast } = useToast();

  return (
    <div className="group flex gap-4 rounded-2xl border border-border bg-white p-3 transition-shadow hover:shadow-md sm:p-4">
      <Link
        href={`/food/${food.slug}`}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28"
      >
        <FoodImage
          src={food.image}
          alt={food.name}
          fill
          sizes="112px"
          className="transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <VegBadge type={food.vegType} className="mb-1.5 w-fit" />
        <Link href={`/food/${food.slug}`}>
          <h3 className="line-clamp-1 text-sm font-semibold text-zinc-900 hover:text-brand-600 sm:text-base">
            {food.name}
          </h3>
        </Link>
        {showProvider && (
          <Link
            href={`/providers/${food.providerSlug}`}
            className="mt-0.5 line-clamp-1 text-xs text-zinc-500 hover:text-brand-600"
          >
            {food.providerName}
          </Link>
        )}
        <p className="mt-1 line-clamp-2 hidden text-xs text-zinc-500 sm:block">
          {food.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-bold text-zinc-900">{formatINR(food.price)}</span>
          <Button
            size="sm"
            variant="outline"
            className="border-brand-200 text-brand-600 hover:bg-brand-50 hover:text-brand-700"
            onClick={() => {
              addItem(food, 1);
              toast(`${food.name} added to cart`);
            }}
            aria-label={`Add ${food.name} to cart`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
