"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Minus, Plus, ShoppingCart, Store, Bike } from "lucide-react";
import type { FoodItem } from "@/types";
import { addDaysISO, formatINR, formatDayLabel, toISODate } from "@/lib/utils";
import { useCart, useToast } from "@/lib/store";
import { FoodImage } from "@/components/shared/food-image";
import { VegBadge } from "@/components/shared/veg-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function FoodDetail({ food }: { food: FoodItem }) {
  const [quantity, setQuantity] = useState(1);
  const [mealType, setMealType] = useState<"lunch" | "dinner">("lunch");
  const [date, setDate] = useState(toISODate(new Date()));
  const { addItem } = useCart();
  const { toast } = useToast();

  const dates = Array.from({ length: 7 }, (_, i) => addDaysISO(toISODate(new Date()), i));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
          <FoodImage src={food.image} alt={food.name} fill priority sizes="(max-width: 768px) 100vw, 50vw" />
          <div className="absolute left-3 top-3">
            <VegBadge type={food.vegType} className="bg-white/95" />
          </div>
          {food.isBestSeller && (
            <Badge className="absolute bottom-3 left-3 bg-brand-500 text-white">Best Seller</Badge>
          )}
        </div>

        <div className="flex flex-col">
          <Link
            href={`/providers/${food.providerSlug}`}
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            {food.providerName}
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {food.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600">{food.description}</p>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-zinc-900">{formatINR(food.price)}</span>
            <span className="text-sm text-zinc-400">per serving</span>
          </div>

          <Badge className="mt-3 w-fit bg-muted text-zinc-600">{food.category}</Badge>

          {food.ingredients.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-zinc-900">Ingredients</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {food.ingredients.map((ing) => (
                  <span key={ing} className="rounded-full bg-muted px-2.5 py-1 text-xs text-zinc-600">
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          <Card className="mt-6 space-y-4 p-4">
            <div>
              <p className="mb-2 text-sm font-medium text-zinc-700">Meal type</p>
              <div className="grid grid-cols-2 gap-2">
                {(["lunch", "dinner"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMealType(m)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors",
                      mealType === m
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-border text-zinc-600 hover:border-zinc-300"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-zinc-700">Date</p>
              <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {dates.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDate(d)}
                    className={cn(
                      "flex w-16 shrink-0 flex-col items-center rounded-lg border py-2 text-xs transition-colors",
                      date === d
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-border text-zinc-600 hover:border-zinc-300"
                    )}
                  >
                    <span className="font-semibold">{formatDayLabel(d)}</span>
                    <span className="mt-0.5 text-[10px] opacity-70">
                      {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-zinc-700">Quantity</p>
                <div className="flex items-center rounded-lg border border-border">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex h-9 w-9 items-center justify-center text-zinc-600 hover:bg-muted"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center text-zinc-600 hover:bg-muted"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-500">Total</p>
                <p className="text-xl font-bold text-zinc-900">{formatINR(food.price * quantity)}</p>
              </div>
            </div>
          </Card>

          <Button
            size="lg"
            className="mt-5 w-full"
            onClick={() => {
              addItem(food, quantity, mealType, date);
              toast(`${quantity} × ${food.name} added to cart`);
            }}
          >
            <ShoppingCart className="h-5 w-5" /> Add to cart
          </Button>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1"><Bike className="h-3.5 w-3.5" /> Delivery available</span>
            <span className="flex items-center gap-1"><Store className="h-3.5 w-3.5" /> Pickup available</span>
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Schedule ahead</span>
          </div>
        </div>
      </div>
    </div>
  );
}
