"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { EmptyState } from "@/components/shared/empty-state";
import { FoodImage } from "@/components/shared/food-image";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, formatINR } from "@/lib/utils";

export default function ProviderMenuPage() {
  const { menuItems, deleteMenuItem, updateMenuItem } = useProviderStore();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState<"all" | "available" | "unavailable">("all");

  const categories = useMemo(() => [...new Set(menuItems.map((m) => m.category))], [menuItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return menuItems.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q)) return false;
      if (category && m.category !== category) return false;
      if (availability === "available" && !m.isAvailable) return false;
      if (availability === "unavailable" && m.isAvailable) return false;
      return true;
    });
  }, [menuItems, query, category, availability]);

  const toggleAvailability = (id: string, current: boolean) => {
    updateMenuItem(id, { isAvailable: !current });
    toast(current ? "Item marked unavailable" : "Item is now available", "info");
  };

  return (
    <div>
      <PageHeader
        title="Menu management"
        subtitle={`${menuItems.length} food items · ${menuItems.filter((m) => m.isAvailable).length} currently live`}
        actions={
          <Link href="/provider/menu/add" className={buttonClasses({ size: "sm" })}>
            <Plus className="h-4 w-4" /> Add food item
          </Link>
        }
      />

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search food items..." className="pl-9" />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:w-44">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select value={availability} onChange={(e) => setAvailability(e.target.value as typeof availability)} className="sm:w-44">
          <option value="all">All items</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-12 w-12" />}
          title="No food items found"
          description="Try adjusting your filters or add a new item to your menu."
          action={<Link href="/provider/menu/add" className={buttonClasses({ size: "sm" })}><Plus className="h-4 w-4" /> Add food item</Link>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} className={cn("flex gap-3 p-3", !item.isAvailable && "opacity-60")}>
              <FoodImage src={item.image} alt={item.name} width={80} height={80} className="h-20 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">{item.name}</p>
                    <p className="text-xs text-zinc-500">{item.category} · {formatINR(item.price)}</p>
                  </div>
                  <StatusBadge status={item.isAvailable ? "active" : "paused"} />
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                  {item.availableLunch && "Lunch "}{item.availableDinner && "· Dinner"}{!item.availableLunch && !item.availableDinner && "No meal slots"}
                  {item.isPopular && " · Popular"}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <Link href={`/provider/menu/${item.id}/edit`} className={buttonClasses({ variant: "outline", size: "sm", className: "h-7 px-2 text-xs" })}>
                    <Pencil className="h-3 w-3" /> Edit
                  </Link>
                  <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => toggleAvailability(item.id, item.isAvailable)}>
                    {item.isAvailable ? "Disable" : "Enable"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto h-7 px-2 text-red-500 hover:bg-red-50"
                    onClick={() => {
                      deleteMenuItem(item.id);
                      toast(`${item.name} deleted`, "info");
                    }}
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
