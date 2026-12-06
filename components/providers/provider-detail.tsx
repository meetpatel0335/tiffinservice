"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bike,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Phone,
  Repeat,
  ShoppingCart,
  Star,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import type { MenuSection, TiffinProvider } from "@/types";
import { addDaysISO, formatINR, toISODate } from "@/lib/utils";
import { menuItemToFood } from "@/lib/menu";
import { getProviderFoods } from "@/lib/mock-data";
import { useCart, useSubscriptions, useToast } from "@/lib/store";
import { FoodImage } from "@/components/shared/food-image";
import { RatingStars } from "@/components/shared/rating-stars";
import { VegBadge } from "@/components/shared/veg-badge";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tab = "today" | "lunch" | "dinner" | "weekly";

const tabs: { key: Tab; label: string }[] = [
  { key: "today", label: "Today's Menu" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
  { key: "weekly", label: "Weekly" },
];

function MenuGrid({ provider, section }: { provider: TiffinProvider; section: MenuSection }) {
  const { addItem } = useCart();
  const { toast } = useToast();

  if (section.items.length === 0) {
    return <p className="py-8 text-center text-sm text-zinc-500">No items on this menu yet.</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {section.items.map((item) => {
        const food = menuItemToFood(provider, item);
        return (
          <div key={item.id} className="flex gap-3 rounded-xl border border-border bg-white p-3">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
              <FoodImage src={item.image} alt={item.name} fill sizes="80px" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <VegBadge type={item.vegType} className="mb-1 w-fit" />
              <h4 className="line-clamp-1 text-sm font-semibold text-zinc-900">{item.name}</h4>
              <p className="line-clamp-2 text-xs text-zinc-500">{item.description}</p>
              <div className="mt-auto flex items-center justify-between pt-1.5">
                <span className="text-sm font-bold text-zinc-900">{formatINR(item.price)}</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 border-brand-200 px-2.5 text-xs text-brand-600 hover:bg-brand-50"
                  onClick={() => {
                    addItem(food, 1);
                    toast(`${item.name} added to cart`);
                  }}
                >
                  <ShoppingCart className="h-3 w-3" /> Add
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProviderDetail({ provider }: { provider: TiffinProvider }) {
  const [tab, setTab] = useState<Tab>("today");
  const { subscribe } = useSubscriptions();
  const { toast } = useToast();

  const menus: Record<Tab, MenuSection> = {
    today: provider.todayMenu,
    lunch: provider.lunchMenu,
    dinner: provider.dinnerMenu,
    weekly: provider.weeklyMenu,
  };

  const firstFood = getProviderFoods(provider.id)[0];

  return (
    <div className="pb-10">
      {/* Cover */}
      <div className="relative h-52 w-full overflow-hidden sm:h-72 lg:h-80">
        <FoodImage src={provider.coverImage} alt={provider.name} fill priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{provider.name}</h1>
              <p className="mt-1 text-sm text-white/80">{provider.tagline}</p>
            </div>
            <div className="flex items-center gap-2">
              <FavoriteButton providerId={provider.id} className="h-9 w-9 bg-white shadow" />
              <Badge className="bg-white/90 text-sm font-semibold text-emerald-700">
                <Star className="mr-1 h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                {provider.rating} ({provider.totalReviews})
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Info strip */}
        <div className="-mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, label: provider.location, sub: provider.serviceAreas.join(", ") },
            {
              icon: provider.deliveryMode === "pickup" ? Store : Bike,
              label:
                provider.deliveryMode === "both"
                  ? "Delivery + Pickup"
                  : provider.deliveryMode === "delivery"
                    ? "Home Delivery"
                    : "Pickup Only",
              sub: provider.deliveryMode !== "pickup" ? `Fee ${provider.deliveryFee === 0 ? "Free" : formatINR(provider.deliveryFee)}` : `Min order ${formatINR(provider.minOrder)}`,
            },
            { icon: Clock, label: `~${provider.deliveryTimeMinutes} min`, sub: provider.isOpen ? "Open now" : "Closed" },
            { icon: UtensilsCrossed, label: provider.cuisines.join(" · "), sub: provider.homeCook ? "Home cook" : "Kitchen" },
          ].map((c, i) => (
            <Card key={i} className="flex items-start gap-3 p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <c.icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900">{c.label}</p>
                <p className="truncate text-xs text-zinc-500">{c.sub}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left column */}
          <div>
            <p className="text-sm leading-relaxed text-zinc-600">{provider.description}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {provider.foodTypes.map((f) => (
                <Badge key={f} className="bg-muted text-zinc-700">{f}</Badge>
              ))}
              {provider.vegTypes.includes("non-veg") && (
                <Badge className="bg-nonveg-bg text-nonveg">Serves non-veg</Badge>
              )}
            </div>

            {/* Menu tabs */}
            <div className="mt-8">
              <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    className={cn(
                      "shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                      tab === t.key
                        ? "border-brand-500 text-brand-600"
                        : "border-transparent text-zinc-500 hover:text-zinc-800"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {menus[tab].subtitle && (
                <p className="mb-3 text-sm text-zinc-500">{menus[tab].subtitle}</p>
              )}
              <MenuGrid provider={provider} section={menus[tab]} />
            </div>

            {/* Reviews */}
            <div className="mt-10">
              <h2 className="text-lg font-bold text-zinc-900">Customer reviews</h2>
              <div className="mt-4 space-y-3">
                {provider.reviews.map((r) => (
                  <Card key={r.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                          {r.author.split(" ").map((n) => n[0]).join("")}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-zinc-900">{r.author}</p>
                          <RatingStars rating={r.rating} />
                        </div>
                      </div>
                      <span className="text-xs text-zinc-400">
                        {new Date(r.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-zinc-600">{r.text}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: plans + contact */}
          <div className="space-y-6">
            <Card className="p-5">
              <h3 className="flex items-center gap-2 font-bold text-zinc-900">
                <Repeat className="h-4 w-4 text-brand-500" /> Subscription plans
              </h3>
              <div className="mt-4 space-y-3">
                {provider.plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={cn(
                      "rounded-xl border p-4",
                      plan.popular ? "border-brand-300 bg-brand-50/50" : "border-border"
                    )}
                  >
                    {plan.popular && (
                      <Badge className="mb-2 bg-brand-500 text-white">Popular</Badge>
                    )}
                    <div className="flex items-baseline justify-between">
                      <h4 className="font-semibold text-zinc-900">{plan.name}</h4>
                      <p className="text-sm font-bold text-brand-600">
                        {formatINR(plan.pricePerMeal * plan.mealsPerDay)}
                        <span className="text-xs font-normal text-zinc-400">/day</span>
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">{plan.description}</p>
                    <ul className="mt-2 space-y-1">
                      {plan.features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-center gap-1.5 text-xs text-zinc-600">
                          <Check className="h-3 w-3 text-emerald-600" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      size="sm"
                      className="mt-3 w-full"
                      variant={plan.popular ? "primary" : "outline"}
                      onClick={() => {
                        subscribe({
                          planId: plan.id,
                          planName: `${provider.name} — ${plan.name}`,
                          providerId: provider.id,
                          providerName: provider.name,
                          providerSlug: provider.slug,
                          providerImage: provider.coverImage,
                          startDate: toISODate(new Date()),
                          mealsPerDay: plan.mealsPerDay,
                          daysPerWeek: plan.daysPerWeek,
                          pricePerMeal: plan.pricePerMeal,
                          nextDelivery: addDaysISO(toISODate(new Date()), 1),
                        });
                        toast(`Subscribed to ${plan.name}!`);
                      }}
                    >
                      Subscribe
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="font-bold text-zinc-900">Contact & pickup</h3>
              <div className="mt-3 space-y-2.5 text-sm text-zinc-600">
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-zinc-400" /> {provider.phone}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-zinc-400" /> {provider.location}
                </p>
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-zinc-400" />
                  Serving since {provider.establishedYear}
                </p>
              </div>
              {firstFood && (
                <Link
                  href={`/food/${firstFood.slug}`}
                  className={cn(buttonClasses({ variant: "outline" }), "mt-4 w-full")}
                >
                  View food details
                </Link>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
