"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2 } from "lucide-react";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toggle } from "@/components/provider/shared";
import { useToast } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ProviderFoodItem } from "@/types/provider";

const categories = ["Thali", "Curry", "Rice", "Snacks", "Dessert", "Bread", "Beverage", "Salad"];
const foodTypes = [
  { value: "veg", label: "Vegetarian" },
  { value: "non-veg", label: "Non-vegetarian" },
  { value: "jain", label: "Jain (no onion/garlic)" },
  { value: "egg", label: "Contains egg" },
];

export function FoodItemForm({
  initial,
  onSubmit,
  submitLabel = "Save item",
}: {
  initial?: Partial<ProviderFoodItem>;
  onSubmit: (item: ProviderFoodItem) => void;
  submitLabel?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    price: initial?.price ?? 0,
    image: initial?.image ?? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    category: initial?.category ?? "Thali",
    foodType: (initial?.foodType ?? "veg") as ProviderFoodItem["foodType"],
    ingredients: (initial?.ingredients ?? []).join(", "),
    prepTimeMinutes: initial?.prepTimeMinutes ?? 30,
    availableLunch: initial?.availableLunch ?? true,
    availableDinner: initial?.availableDinner ?? true,
    isAvailable: initial?.isAvailable ?? true,
    isPopular: initial?.isPopular ?? false,
  });
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    if (!form.name.trim()) {
      toast("Food name is required", "error");
      return;
    }
    if (form.price <= 0) {
      toast("Enter a valid price", "error");
      return;
    }
    setSaving(true);
    setTimeout(() => {
      onSubmit({
        id: initial?.id ?? `m-${Date.now()}`,
        name: form.name.trim(),
        description: form.description,
        price: form.price,
        image: form.image,
        category: form.category,
        foodType: form.foodType,
        ingredients: form.ingredients.split(",").map((s) => s.trim()).filter(Boolean),
        prepTimeMinutes: form.prepTimeMinutes,
        availableLunch: form.availableLunch,
        availableDinner: form.availableDinner,
        isAvailable: form.isAvailable,
        isPopular: form.isPopular,
      });
      toast("Food item saved");
      setSaving(false);
      router.push("/provider/menu");
    }, 600);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Basic details</h2>
          <div className="space-y-4">
            <div>
              <Label>Food name</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Classic Gujarati Thali" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What's in this dish?" rows={3} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Price (₹)</Label>
                <Input type="number" min={0} value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))} placeholder="149" />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={form.category} onChange={(e) => set("category", e.target.value)}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </div>
              <div>
                <Label>Food type</Label>
                <Select value={form.foodType} onChange={(e) => set("foodType", e.target.value as ProviderFoodItem["foodType"])}>
                  {foodTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label>Ingredients (comma separated)</Label>
              <Input value={form.ingredients} onChange={(e) => set("ingredients", e.target.value)} placeholder="Rotli, Dal, Shaak, Rice..." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Preparation time (minutes)</Label>
                <Input type="number" min={5} max={120} value={form.prepTimeMinutes} onChange={(e) => set("prepTimeMinutes", Number(e.target.value))} />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
                  <input type="checkbox" checked={form.isPopular} onChange={(e) => set("isPopular", e.target.checked)} className="h-4 w-4 accent-brand-500" />
                  Mark as popular item
                </label>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Meal availability</h2>
          <div className="space-y-2">
            <Toggle checked={form.availableLunch} onChange={(v) => set("availableLunch", v)} label="Available for lunch" description="Shown on lunch menus & orders" />
            <Toggle checked={form.availableDinner} onChange={(v) => set("availableDinner", v)} label="Available for dinner" description="Shown on dinner menus & orders" />
            <Toggle checked={form.isAvailable} onChange={(v) => set("isAvailable", v)} label="Currently available" description="Turn off to temporarily hide this item (e.g. out of stock)" />
          </div>
        </Card>
      </div>

      {/* Image + preview */}
      <div className="space-y-6">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Food image</h2>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border">
            <FoodImage src={form.image} alt={form.name || "Food"} fill />
          </div>
          <Button size="sm" variant="outline" className="mt-3 w-full">
            <ImagePlus className="h-4 w-4" /> Change photo
          </Button>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Preview</h2>
          <div className={cn("rounded-xl border border-border p-3", !form.isAvailable && "opacity-60")}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg">
              <FoodImage src={form.image} alt={form.name || "Food"} fill />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-zinc-900">{form.name || "Food name"}</p>
                <p className="text-xs text-zinc-500">{form.category}</p>
              </div>
              <span className="text-sm font-bold text-brand-600">₹{form.price || 0}</span>
            </div>
          </div>
        </Card>

        <div className="flex gap-2">
          <Button size="lg" className="flex-1" onClick={save} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
