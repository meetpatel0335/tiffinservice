"use client";

import { useState } from "react";
import { CalendarX, Users } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, Toggle } from "@/components/provider/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { cn, toISODate, formatDayLabel } from "@/lib/utils";
import type { AvailabilityConfig } from "@/types/provider";

export default function AvailabilityPage() {
  const { availability, setAvailability } = useProviderStore();
  const { toast } = useToast();
  const [draft, setDraft] = useState<AvailabilityConfig>(availability);
  const [newDate, setNewDate] = useState("");

  const toggle = (patch: Partial<AvailabilityConfig>) => setDraft({ ...draft, ...patch });

  const save = () => {
    setAvailability(draft);
    toast("Availability settings saved");
  };

  const upcoming = Array.from({ length: 10 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return toISODate(d);
  });

  const statusText = draft.isOpen && !draft.ordersPaused
    ? "Open — accepting orders"
    : !draft.isOpen
      ? "Closed — not accepting orders"
      : "Paused — temporarily not accepting orders";

  return (
    <div>
      <PageHeader
        title="Availability"
        subtitle="Control when and how customers can order from you"
        actions={<Button onClick={save}>Save settings</Button>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Store status</h2>
            <p className={cn(
              "mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              draft.isOpen && !draft.ordersPaused ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
            )}>
              <span className={cn("h-1.5 w-1.5 rounded-full", draft.isOpen && !draft.ordersPaused ? "bg-emerald-500" : "bg-amber-500")} />
              {statusText}
            </p>
            <div className="space-y-2">
              <Toggle
                checked={draft.isOpen}
                onChange={(v) => toggle({ isOpen: v, ordersPaused: v ? draft.ordersPaused : false })}
                label="Business open"
                description="Master switch — closed means no new orders at all"
              />
              <Toggle
                checked={draft.ordersPaused}
                onChange={(v) => toggle({ ordersPaused: v })}
                disabled={!draft.isOpen}
                label="Pause orders temporarily"
                description="Keep store 'open' but stop accepting new orders (e.g. kitchen busy)"
              />
              <Toggle
                checked={draft.lunchAvailable}
                onChange={(v) => toggle({ lunchAvailable: v })}
                label="Lunch service"
                description="Offer lunch meals"
              />
              <Toggle
                checked={draft.dinnerAvailable}
                onChange={(v) => toggle({ dinnerAvailable: v })}
                label="Dinner service"
                description="Offer dinner meals"
              />
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-900">
              <Users className="h-4 w-4 text-brand-500" /> Order capacity
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Max orders per day</Label>
                <Input type="number" min={1} value={draft.maxOrdersPerDay} onChange={(e) => toggle({ maxOrdersPerDay: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Max orders per time slot</Label>
                <Input type="number" min={1} value={draft.maxOrdersPerSlot} onChange={(e) => toggle({ maxOrdersPerSlot: Number(e.target.value) })} />
              </div>
            </div>
            <p className="mt-3 text-xs text-zinc-400">
              Once limits are reached, the “Sold out” state shows on your provider page.
            </p>
          </Card>
        </div>

        <Card className="p-5">
          <h2 className="mb-1 flex items-center gap-2 font-semibold text-zinc-900">
            <CalendarX className="h-4 w-4 text-brand-500" /> Unavailable dates
          </h2>
          <p className="mb-4 text-xs text-zinc-500">No orders will be accepted on these dates.</p>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {upcoming.map((d) => {
              const unavailable = draft.unavailableDates.includes(d);
              return (
                <button
                  key={d}
                  onClick={() =>
                    toggle({
                      unavailableDates: unavailable
                        ? draft.unavailableDates.filter((x) => x !== d)
                        : [...draft.unavailableDates, d].sort(),
                    })
                  }
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors",
                    unavailable
                      ? "border-red-300 bg-red-50 text-red-600 line-through"
                      : "border-border text-zinc-600 hover:border-brand-300"
                  )}
                  title={unavailable ? "Click to make available" : "Click to mark unavailable"}
                >
                  {formatDayLabel(d)}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newDate && !draft.unavailableDates.includes(newDate)) {
                toggle({ unavailableDates: [...draft.unavailableDates, newDate].sort() });
                setNewDate("");
              }
            }}
            className="flex items-end gap-2"
          >
            <div>
              <Label>Add a date</Label>
              <Input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-44" />
            </div>
            <Button size="sm" variant="outline" type="submit">Add</Button>
          </form>

          {draft.unavailableDates.length > 0 && (
            <div className="mt-4 border-t border-border pt-3">
              <p className="mb-2 text-xs font-medium text-zinc-500">Marked unavailable:</p>
              <div className="flex flex-wrap gap-1.5">
                {draft.unavailableDates.map((d) => (
                  <span key={d} className="flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
                    {new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    <button onClick={() => toggle({ unavailableDates: draft.unavailableDates.filter((x) => x !== d) })} aria-label="Remove">×</button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
