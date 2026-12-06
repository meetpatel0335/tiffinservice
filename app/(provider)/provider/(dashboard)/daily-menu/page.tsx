"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Eye, Send, UtensilsCrossed } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, Toggle } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDayLabel, formatINR, toISODate, cn } from "@/lib/utils";

export default function DailyMenuPage() {
  const { dailyMenus, setDailyMenus, menuItems, availability } = useProviderStore();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const [preview, setPreview] = useState(false);

  const entry = dailyMenus.find((d) => d.date === selectedDate) ?? {
    date: selectedDate,
    lunchItemIds: [],
    dinnerItemIds: [],
    lunchAvailable: true,
    dinnerAvailable: true,
    published: false,
  };

  const dates = useMemo(
    () => Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return toISODate(d);
    }),
    []
  );

  const lunchItems = menuItems.filter((m) => entry.lunchItemIds.includes(m.id));
  const dinnerItems = menuItems.filter((m) => entry.dinnerItemIds.includes(m.id));
  const availableItems = menuItems.filter((m) => m.isAvailable);

  const update = (patch: Partial<typeof entry>) => {
    setDailyMenus(
      dailyMenus.some((d) => d.date === selectedDate)
        ? dailyMenus.map((d) => (d.date === selectedDate ? { ...d, ...patch } : d))
        : [...dailyMenus, { ...entry, ...patch }]
    );
  };

  const toggleItem = (meal: "lunch" | "dinner", itemId: string) => {
    const key = meal === "lunch" ? "lunchItemIds" : "dinnerItemIds";
    const ids = entry[key];
    update({ [key]: ids.includes(itemId) ? ids.filter((x) => x !== itemId) : [...ids, itemId] });
  };

  const publish = () => {
    update({ published: !entry.published });
    toast(entry.published ? "Menu unpublished" : "Menu published — customers can now see it", entry.published ? "info" : "success");
  };

  const mealSection = (meal: "lunch" | "dinner") => {
    const isLunch = meal === "lunch";
    const items = isLunch ? lunchItems : dinnerItems;
    const available = isLunch ? entry.lunchAvailable : entry.dinnerAvailable;
    const mealAvailable = isLunch ? availability.lunchAvailable : availability.dinnerAvailable;
    const filteredItems = availableItems.filter((m) => (isLunch ? m.availableLunch : m.availableDinner));

    return (
      <Card className={cn("p-5", !available && "opacity-60")}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold text-zinc-900">
            <UtensilsCrossed className="h-4 w-4 text-brand-500" />
            {isLunch ? "Lunch" : "Dinner"} menu
            <Badge className={cn("text-[10px]", available ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-500")}>
              {available ? "Available" : "Off"}
            </Badge>
          </h3>
          <Toggle
            checked={available}
            onChange={(v) => update(isLunch ? { lunchAvailable: v } : { dinnerAvailable: v })}
            label=""
          />
        </div>
        {!mealAvailable && (
          <p className="mb-3 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-700">
            {isLunch ? "Lunch" : "Dinner"} service is disabled in Availability settings.
          </p>
        )}

        {preview ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {items.map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
                <FoodImage src={m.image} alt={m.name} width={48} height={48} className="h-12 w-12 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">{m.name}</p>
                  <p className="text-xs text-zinc-500">{formatINR(m.price)}</p>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="text-sm text-zinc-400">No items selected</p>}
          </div>
        ) : (
          <div className="grid max-h-80 gap-1.5 overflow-y-auto sm:grid-cols-2">
            {filteredItems.map((m) => {
              const selected = entry[isLunch ? "lunchItemIds" : "dinnerItemIds"].includes(m.id);
              return (
                <button
                  key={m.id}
                  onClick={() => toggleItem(meal, m.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors",
                    selected ? "border-brand-400 bg-brand-50" : "border-border hover:border-zinc-300"
                  )}
                >
                  <FoodImage src={m.image} alt={m.name} width={36} height={36} className="h-9 w-9 rounded-md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-zinc-800">{m.name}</span>
                    <span className="text-xs text-zinc-400">{formatINR(m.price)}</span>
                  </span>
                  <span className={cn("flex h-4 w-4 items-center justify-center rounded border text-[10px]", selected ? "border-brand-500 bg-brand-500 text-white" : "border-zinc-300")}>
                    {selected ? "✓" : ""}
                  </span>
                </button>
              );
            })}
            {filteredItems.length === 0 && (
              <p className="text-sm text-zinc-400">No {meal}-eligible items. Mark items for {meal} in Menu Management.</p>
            )}
          </div>
        )}
        <p className="mt-3 text-xs text-zinc-400">{items.length} item{items.length === 1 ? "" : "s"} selected</p>
      </Card>
    );
  };

  return (
    <div>
      <PageHeader
        title="Daily menu"
        subtitle="Set today's lunch & dinner offerings"
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPreview(!preview)}>
              <Eye className="h-4 w-4" /> {preview ? "Edit view" : "Preview"}
            </Button>
            <Button size="sm" variant={entry.published ? "outline" : "primary"} onClick={publish}>
              <Send className="h-4 w-4" /> {entry.published ? "Unpublish" : "Publish"}
            </Button>
          </div>
        }
      />

      {/* Date picker */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {dates.map((d) => {
          const menu = dailyMenus.find((x) => x.date === d);
          return (
            <button
              key={d}
              onClick={() => setSelectedDate(d)}
              className={cn(
                "flex shrink-0 flex-col items-center rounded-xl border px-3 py-2 text-xs transition-colors",
                selectedDate === d ? "border-brand-500 bg-brand-50" : "border-border bg-white hover:border-zinc-300"
              )}
            >
              <span className={cn("font-semibold", selectedDate === d ? "text-brand-700" : "text-zinc-700")}>{formatDayLabel(d)}</span>
              <span className="mt-0.5 text-[10px] text-zinc-400">
                {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
              {menu?.published && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" title="Published" />}
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex items-center gap-2 text-sm text-zinc-500">
        <CalendarDays className="h-4 w-4" />
        {formatDayLabel(selectedDate)} · {entry.published ? "Published" : "Draft"}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {mealSection("lunch")}
        {mealSection("dinner")}
      </div>
    </div>
  );
}
