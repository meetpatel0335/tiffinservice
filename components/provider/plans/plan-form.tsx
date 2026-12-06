"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/provider/shared";
import { formatINR, cn } from "@/lib/utils";
import type { ProviderPlan } from "@/types/provider";

const mealTypeOptions: { value: ProviderPlan["mealTypes"][number]; label: string }[] = [
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "both", label: "Both" },
];

const includedServiceOptions = [
  "Free delivery",
  "Pickup available",
  "Weekly menu rotation",
  "Skip meal allowance",
  "Pause anytime",
  "Priority support",
];

export function PlanForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: ProviderPlan;
  onSubmit: (plan: ProviderPlan) => void;
  submitLabel: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    duration: initial?.duration ?? ("weekly" as ProviderPlan["duration"]),
    durationDays: initial?.durationDays ?? 7,
    mealsPerDay: initial?.mealsPerDay ?? 2,
    mealTypes: initial?.mealTypes ?? (["both"] as ProviderPlan["mealTypes"]),
    price: initial?.price ?? 0,
    includedServices: initial?.includedServices ?? ["Free delivery"],
    skipMealPolicy: initial?.skipMealPolicy ?? "Skip up to 2 meals per week with 24h notice",
    pausePolicy: initial?.pausePolicy ?? "Pause up to 7 days per month",
    fulfillment: initial?.fulfillment ?? (["delivery", "pickup"] as ProviderPlan["fulfillment"]),
    isActive: initial?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleInArray = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const totalMeals = form.durationDays * form.mealsPerDay;
  const pricePerMeal = form.price / Math.max(totalMeals, 1);

  const save = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Plan name is required";
    if (form.price <= 0) e.price = "Price must be greater than 0";
    if (form.durationDays <= 0) e.durationDays = "Duration must be at least 1 day";
    if (form.mealsPerDay <= 0) e.mealsPerDay = "At least 1 meal per day";
    if (form.mealTypes.length === 0) e.mealTypes = "Select at least one meal type";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    setTimeout(() => {
      onSubmit({
        id: initial?.id ?? `plan-${Date.now()}`,
        name: form.name.trim(),
        description: form.description.trim(),
        duration: form.duration,
        durationDays: form.durationDays,
        mealsPerDay: form.mealsPerDay,
        totalMeals,
        mealTypes: form.mealTypes,
        price: form.price,
        includedServices: form.includedServices,
        skipMealPolicy: form.skipMealPolicy,
        pausePolicy: form.pausePolicy,
        fulfillment: form.fulfillment,
        isActive: form.isActive,
      });
      router.push("/provider/subscription-plans");
    }, 500);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Plan details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Plan name *</Label>
              <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Daily Lunch Plan" />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What's included in this plan..." />
            </div>
            <div>
              <Label>Duration</Label>
              <Select value={form.duration} onChange={(e) => set("duration", e.target.value as ProviderPlan["duration"])}>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="custom">Custom</option>
              </Select>
            </div>
            <div>
              <Label>Duration (days) *</Label>
              <Input type="number" min={1} value={form.durationDays} onChange={(e) => set("durationDays", Number(e.target.value))} />
              {errors.durationDays && <p className="mt-1 text-xs text-red-500">{errors.durationDays}</p>}
            </div>
            <div>
              <Label>Meals per day *</Label>
              <Select value={form.mealsPerDay} onChange={(e) => set("mealsPerDay", Number(e.target.value))}>
                {[1, 2, 3].map((n) => <option key={n} value={n}>{n} meal{n > 1 ? "s" : ""}</option>)}
              </Select>
              {errors.mealsPerDay && <p className="mt-1 text-xs text-red-500">{errors.mealsPerDay}</p>}
            </div>
            <div>
              <Label>Plan price (₹) *</Label>
              <Input type="number" min={0} value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))} placeholder="e.g. 1200" />
              {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Meal configuration</h2>
          <Label>Meal types *</Label>
          <div className="mb-4 flex gap-2">
            {mealTypeOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => set("mealTypes", toggleInArray(form.mealTypes, opt.value) as ProviderPlan["mealTypes"])}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  form.mealTypes.includes(opt.value)
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-border text-zinc-600 hover:border-zinc-300"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.mealTypes && <p className="mb-3 text-xs text-red-500">{errors.mealTypes}</p>}

          <Label>Fulfillment options</Label>
          <div className="flex gap-2">
            {(["delivery", "pickup"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => set("fulfillment", toggleInArray(form.fulfillment, f))}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                  form.fulfillment.includes(f)
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-border text-zinc-600 hover:border-zinc-300"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Policies & services</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Skip meal policy</Label>
              <Input value={form.skipMealPolicy} onChange={(e) => set("skipMealPolicy", e.target.value)} />
            </div>
            <div>
              <Label>Pause policy</Label>
              <Input value={form.pausePolicy} onChange={(e) => set("pausePolicy", e.target.value)} />
            </div>
          </div>
          <Label className="mt-4">Included services</Label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {includedServiceOptions.map((s) => {
              const checked = form.includedServices.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => set("includedServices", toggleInArray(form.includedServices, s))}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                    checked ? "border-brand-400 bg-brand-50 text-brand-800" : "border-border text-zinc-600 hover:border-zinc-300"
                  )}
                >
                  <span className={cn("flex h-4 w-4 items-center justify-center rounded border text-[10px]", checked ? "border-brand-500 bg-brand-500 text-white" : "border-zinc-300")}>
                    {checked ? "✓" : ""}
                  </span>
                  {s}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Summary sidebar */}
      <div className="space-y-5">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Plan summary</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-500">Duration</dt><dd className="font-medium text-zinc-800">{form.durationDays} days</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Meals/day</dt><dd className="font-medium text-zinc-800">{form.mealsPerDay}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Total meals</dt><dd className="font-medium text-zinc-800">{totalMeals}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Price</dt><dd className="font-bold text-brand-600">{formatINR(form.price)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Per meal</dt><dd className="font-medium text-zinc-800">{formatINR(pricePerMeal)}</dd></div>
          </dl>
          <div className="mt-4 border-t border-border pt-4">
            <Toggle
              checked={form.isActive}
              onChange={(v) => set("isActive", v)}
              label="Plan active"
              description="Visible to customers"
            />
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Customer preview</h2>
          <div className="rounded-xl border border-border p-4">
            <p className="font-semibold text-zinc-900">{form.name || "Plan name"}</p>
            <p className="mt-1 text-sm text-zinc-500">{form.description || "No description yet"}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-zinc-600">{form.durationDays} days</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-zinc-600">{form.mealsPerDay} meal{form.mealsPerDay > 1 ? "s" : ""}/day</span>
              {form.mealTypes.map((t) => <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">{t}</span>)}
            </div>
            <p className="mt-3 text-lg font-bold text-zinc-900">{formatINR(form.price)}</p>
          </div>
        </Card>

        <div className="flex gap-2">
          <Button size="lg" className="flex-1" onClick={save} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
