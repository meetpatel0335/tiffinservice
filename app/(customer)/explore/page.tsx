"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bike, Search, SlidersHorizontal, Store, X } from "lucide-react";
import { categories, providers } from "@/lib/mock-data";
import type { TiffinProvider } from "@/types";
import { ProviderCard } from "@/components/providers/provider-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SortKey = "rating" | "price-asc" | "price-desc" | "reviews";
type Fulfillment = "all" | "delivery" | "pickup";

function ExploreInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState<number>(300);
  const [fulfillment, setFulfillment] = useState<Fulfillment>("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("rating");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list: TiffinProvider[] = [...providers];
    const q = query.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          p.location.toLowerCase().includes(q) ||
          p.foodTypes.some((f) => f.toLowerCase().includes(q))
      );
    }
    if (category) {
      list = list.filter((p) => p.foodTypes.includes(category as TiffinProvider["foodTypes"][number]));
    }
    if (vegOnly) {
      list = list.filter((p) => p.vegTypes.every((v) => v === "veg"));
    }
    if (fulfillment !== "all") {
      list = list.filter((p) =>
        fulfillment === "delivery" ? p.deliveryMode !== "pickup" : p.deliveryMode !== "delivery"
      );
    }
    list = list.filter((p) => {
      const min = Math.min(...p.plans.map((pl) => pl.pricePerMeal * pl.mealsPerDay));
      return min <= maxPrice;
    });

    switch (sort) {
      case "price-asc":
        list.sort(
          (a, b) =>
            Math.min(...a.plans.map((p) => p.pricePerMeal)) - Math.min(...b.plans.map((p) => p.pricePerMeal))
        );
        break;
      case "price-desc":
        list.sort(
          (a, b) =>
            Math.min(...b.plans.map((p) => p.pricePerMeal)) - Math.min(...a.plans.map((p) => p.pricePerMeal))
        );
        break;
      case "reviews":
        list.sort((a, b) => b.totalReviews - a.totalReviews);
        break;
      default:
        list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [query, category, maxPrice, fulfillment, vegOnly, sort]);

  const hasFilters = category || maxPrice < 300 || fulfillment !== "all" || vegOnly;
  const clearFilters = () => {
    setCategory("");
    setMaxPrice(300);
    setFulfillment("all");
    setVegOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">Explore providers</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {filtered.length} tiffin service{filtered.length === 1 ? "" : "s"} in Ahmedabad
        </p>
      </div>

      {/* Search + sort row */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, cuisine or area..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="sm:w-44">
            <option value="rating">Top rated</option>
            <option value="reviews">Most reviewed</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </Select>
          <Button variant="outline" onClick={() => setFiltersOpen(!filtersOpen)} className="lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
        </div>
      </div>

      {/* Category chips */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => setCategory("")}
          className={cn(
            "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            !category ? "border-brand-500 bg-brand-50 text-brand-700" : "border-border bg-white text-zinc-600 hover:border-zinc-300"
          )}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.name}
            onClick={() => setCategory(category === c.name ? "" : c.name)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              category === c.name
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-border bg-white text-zinc-600 hover:border-zinc-300"
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        {/* Desktop filters sidebar */}
        <aside className={cn("w-64 shrink-0", filtersOpen ? "block" : "hidden lg:block")}>
          <div className="sticky top-24 rounded-2xl border border-border bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-zinc-900">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs font-medium text-brand-600 hover:underline">
                  Clear all
                </button>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-medium text-zinc-700">Max price / meal</p>
                <input
                  type="range"
                  min={50}
                  max={300}
                  step={10}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-brand-500"
                />
                <p className="text-xs text-zinc-500">Up to ₹{maxPrice}</p>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-700">Order type</p>
                <div className="space-y-1.5">
                  {(
                    [
                      { value: "all", label: "All providers", icon: null },
                      { value: "delivery", label: "Home delivery", icon: Bike },
                      { value: "pickup", label: "Pickup only", icon: Store },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm",
                        fulfillment === opt.value
                          ? "border-brand-400 bg-brand-50 text-brand-700"
                          : "border-border text-zinc-600 hover:border-zinc-300"
                      )}
                    >
                      <input
                        type="radio"
                        name="fulfillment"
                        checked={fulfillment === opt.value}
                        onChange={() => setFulfillment(opt.value)}
                        className="accent-brand-500"
                      />
                      {opt.icon && <opt.icon className="h-4 w-4" />}
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={(e) => setVegOnly(e.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                Pure veg kitchens only
              </label>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search className="h-12 w-12" />}
              title="No providers found"
              description="Try adjusting your filters or search for something else."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  <X className="h-4 w-4" /> Clear filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProviderCard key={p.id} provider={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreInner />
    </Suspense>
  );
}
