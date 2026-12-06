"use client";

import Link from "next/link";
import { Bike, Minus, Plus, ShoppingBag, Store, Trash2 } from "lucide-react";
import { useCart } from "@/lib/store";
import { providers } from "@/lib/mock-data";
import { formatINR, formatDayLabel } from "@/lib/utils";
import { FoodImage } from "@/components/shared/food-image";
import { VegBadge } from "@/components/shared/veg-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TAX_RATE = 0.05;

export default function CartPage() {
  const { items, updateQuantity, removeItem, itemCount, fulfillment, setFulfillment } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="h-14 w-14" />}
          title="Your cart is empty"
          description="Add some delicious tiffin to get started. Your favourites are waiting!"
          action={
            <Link href="/explore" className={buttonClasses({ size: "lg" })}>
              Explore providers
            </Link>
          }
        />
      </div>
    );
  }

  // Group items by provider
  const groups = items.reduce<Record<string, typeof items>>((acc, item) => {
    const key = item.food.providerId;
    (acc[key] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
        Your cart <span className="text-base font-normal text-zinc-400">({itemCount} items)</span>
      </h1>

      {/* Fulfillment toggle */}
      <div className="mt-5 flex gap-2">
        {(
          [
            { value: "delivery", label: "Home delivery", icon: Bike },
            { value: "pickup", label: "Pickup", icon: Store },
          ] as const
        ).map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFulfillment(opt.value)}
            className={cn(
              "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              fulfillment === opt.value
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-border bg-white text-zinc-600 hover:border-zinc-300"
            )}
          >
            <opt.icon className="h-4 w-4" /> {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Items grouped by provider */}
        <div className="space-y-6">
          {Object.entries(groups).map(([providerId, groupItems]) => {
            const provider = providers.find((p) => p.id === providerId);
            const subtotal = groupItems.reduce((s, i) => s + i.food.price * i.quantity, 0);
            const fee = fulfillment === "delivery" && provider ? provider.deliveryFee : 0;
            const tax = Math.round(subtotal * TAX_RATE);
            const total = subtotal + fee + tax;

            return (
              <Card key={providerId} className="overflow-hidden">
                {provider && (
                  <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
                    <FoodImage src={provider.coverImage} alt={provider.name} width={40} height={40} className="h-10 w-10 rounded-lg" />
                    <div>
                      <Link href={`/providers/${provider.slug}`} className="text-sm font-semibold text-zinc-900 hover:text-brand-600">
                        {provider.name}
                      </Link>
                      <p className="text-xs text-zinc-500">{provider.location}</p>
                    </div>
                  </div>
                )}

                <div className="divide-y divide-border">
                  {groupItems.map((item) => (
                    <div key={`${item.food.id}-${item.mealType}-${item.date}`} className="flex gap-4 p-4">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                        <FoodImage src={item.food.image} alt={item.food.name} fill sizes="80px" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <VegBadge type={item.food.vegType} className="mb-1" />
                            <h3 className="line-clamp-1 text-sm font-semibold text-zinc-900">{item.food.name}</h3>
                          </div>
                          <button
                            onClick={() => removeItem(item.food.id)}
                            className="text-zinc-400 hover:text-red-500"
                            aria-label={`Remove ${item.food.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.mealType === "lunch" ? "Lunch" : "Dinner"} · {formatDayLabel(item.date)}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-lg border border-border">
                            <button
                              onClick={() => updateQuantity(item.food.id, item.quantity - 1)}
                              className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:bg-muted"
                              aria-label="Decrease"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.food.id, item.quantity + 1)}
                              className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:bg-muted"
                              aria-label="Increase"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-zinc-900">{formatINR(item.food.price * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border bg-muted/30 px-5 py-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-zinc-600">
                      <span>Item total</span><span>{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>{fulfillment === "delivery" ? "Delivery fee" : "Pickup"}</span>
                      <span>{fee === 0 ? "Free" : formatINR(fee)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>Taxes & charges</span><span>{formatINR(tax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-zinc-900">
                      <span>Total</span><span>{formatINR(total)}</span>
                    </div>
                  </div>
                  <Link
                    href={`/checkout?provider=${providerId}&mode=${fulfillment}`}
                    className={cn(buttonClasses({ size: "lg" }), "mt-4 w-full")}
                  >
                    Proceed to checkout
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Sidebar summary */}
        <div className="hidden lg:block">
          <Card className="sticky top-24 p-5">
            <h3 className="font-semibold text-zinc-900">Order summary</h3>
            <div className="mt-3 space-y-2 text-sm text-zinc-600">
              {Object.entries(groups).map(([pid, gi]) => {
                const p = providers.find((x) => x.id === pid);
                const sub = gi.reduce((s, i) => s + i.food.price * i.quantity, 0);
                return (
                  <div key={pid} className="flex justify-between">
                    <span className="truncate">{p?.name}</span>
                    <span>{formatINR(sub)}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 border-t border-border pt-3 text-xs text-zinc-400">
              Items in your cart may belong to different providers. Checkout each provider separately.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
