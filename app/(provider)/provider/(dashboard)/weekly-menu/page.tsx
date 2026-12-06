"use client";

import { useState } from "react";
import { Copy, Eye, Send } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { formatINR, cn } from "@/lib/utils";
import type { WeeklyMenuEntry } from "@/types/provider";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function WeeklyMenuPage() {
  const { weeklyMenu, setWeeklyMenu, menuItems } = useProviderStore();
  const { toast } = useToast();
  const [activeDay, setActiveDay] = useState("Monday");
  const [published, setPublished] = useState(true);
  const [preview, setPreview] = useState(false);
  const [copyFrom, setCopyFrom] = useState("");

  const entry = weeklyMenu.find((w) => w.day === activeDay) ?? { day: activeDay, lunchItemIds: [], dinnerItemIds: [] };

  const update = (patch: Partial<WeeklyMenuEntry>) => {
    setWeeklyMenu(
      weeklyMenu.some((w) => w.day === activeDay)
        ? weeklyMenu.map((w) => (w.day === activeDay ? { ...w, ...patch } : w))
        : [...weeklyMenu, { ...entry, ...patch }]
    );
  };

  const toggleItem = (meal: "lunch" | "dinner", itemId: string) => {
    const key = meal === "lunch" ? "lunchItemIds" : "dinnerItemIds";
    const ids = entry[key];
    update({ [key]: ids.includes(itemId) ? ids.filter((x) => x !== itemId) : [...ids, itemId] });
  };

  const copyMenu = () => {
    if (!copyFrom) return;
    const src = weeklyMenu.find((w) => w.day === copyFrom);
    if (!src) return;
    update({ lunchItemIds: [...src.lunchItemIds], dinnerItemIds: [...src.dinnerItemIds] });
    toast(`${copyFrom} menu copied to ${activeDay}`);
  };

  const lunchItems = menuItems.filter((m) => entry.lunchItemIds.includes(m.id));
  const dinnerItems = menuItems.filter((m) => entry.dinnerItemIds.includes(m.id));
  const lunchEligible = menuItems.filter((m) => m.isAvailable && m.availableLunch);
  const dinnerEligible = menuItems.filter((m) => m.isAvailable && m.availableDinner);

  const mealPicker = (meal: "lunch" | "dinner", items: typeof menuItems, eligible: typeof menuItems) => (
    <Card className="p-5">
      <h3 className="mb-1 font-semibold capitalize text-zinc-900">{meal} · {activeDay}</h3>
      <p className="mb-4 text-xs text-zinc-500">{items.length} item{items.length === 1 ? "" : "s"} selected</p>

      {preview ? (
        <div className="space-y-2">
          {items.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
              <FoodImage src={m.image} alt={m.name} width={44} height={44} className="h-11 w-11 rounded-lg" />
              <div className="flex-1">
                <p className="text-sm font-medium text-zinc-900">{m.name}</p>
                <p className="text-xs text-zinc-500">{formatINR(m.price)}</p>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-sm text-zinc-400">No items</p>}
        </div>
      ) : (
        <div className="grid max-h-72 gap-1.5 overflow-y-auto sm:grid-cols-2">
          {eligible.map((m) => {
            const selected = entry[meal === "lunch" ? "lunchItemIds" : "dinnerItemIds"].includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => toggleItem(meal, m.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors",
                  selected ? "border-brand-400 bg-brand-50" : "border-border hover:border-zinc-300"
                )}
              >
                <FoodImage src={m.image} alt={m.name} width={32} height={32} className="h-8 w-8 rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-zinc-800">{m.name}</span>
                  <span className="text-xs text-zinc-400">{formatINR(m.price)}</span>
                </span>
                {selected && <span className="text-brand-600">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );

  return (
    <div>
      <PageHeader
        title="Weekly menu"
        subtitle="Recurring Monday–Sunday menu for subscriptions"
        actions={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setPreview(!preview)}>
              <Eye className="h-4 w-4" /> {preview ? "Edit" : "Preview"}
            </Button>
            <Button size="sm" variant={published ? "outline" : "primary"} onClick={() => { setPublished(!published); toast(published ? "Weekly menu unpublished" : "Weekly menu published", "info"); }}>
              <Send className="h-4 w-4" /> {published ? "Unpublish" : "Publish"}
            </Button>
          </div>
        }
      />

      {/* Day tabs */}
      <div className="mb-5 flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-white p-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {days.map((day) => {
          const w = weeklyMenu.find((x) => x.day === day);
          const count = (w?.lunchItemIds.length ?? 0) + (w?.dinnerItemIds.length ?? 0);
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={cn(
                "flex shrink-0 flex-col items-center rounded-lg px-3 py-2 text-xs transition-colors",
                activeDay === day ? "bg-brand-500 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              <span className="font-semibold">{day.slice(0, 3)}</span>
              <span className={cn("text-[10px]", activeDay === day ? "text-white/70" : "text-zinc-400")}>
                {count} items
              </span>
            </button>
          );
        })}
      </div>

      {/* Copy from another day */}
      <Card className="mb-5 flex flex-wrap items-center gap-3 p-4">
        <Copy className="h-4 w-4 text-zinc-400" />
        <span className="text-sm text-zinc-600">Copy menu from:</span>
        <Select value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)} className="w-40">
          <option value="">Select day...</option>
          {days.filter((d) => d !== activeDay).map((d) => <option key={d}>{d}</option>)}
        </Select>
        <Button size="sm" variant="outline" onClick={copyMenu} disabled={!copyFrom}>Copy to {activeDay}</Button>
      </Card>

      {/* Overview strip */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {days.map((day) => {
          const w = weeklyMenu.find((x) => x.day === day);
          const count = (w?.lunchItemIds.length ?? 0) + (w?.dinnerItemIds.length ?? 0);
          return (
            <Card
              key={day}
              className={cn("cursor-pointer p-3 text-center transition-shadow hover:shadow-md", activeDay === day && "ring-2 ring-brand-400")}
              onClick={() => setActiveDay(day)}
            >
              <p className="text-xs font-semibold text-zinc-500">{day.slice(0, 3)}</p>
              <p className="mt-1 text-lg font-bold text-zinc-900">{count}</p>
              <p className="text-[10px] text-zinc-400">items</p>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {mealPicker("lunch", lunchItems, lunchEligible)}
        {mealPicker("dinner", dinnerItems, dinnerEligible)}
      </div>

      {!published && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-amber-600">
          <Badge className="bg-amber-50 text-amber-700">Draft</Badge> Weekly menu is not published — subscribers see your daily menus instead.
        </p>
      )}
    </div>
  );
}
