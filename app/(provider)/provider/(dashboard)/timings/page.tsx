"use client";

import { useState } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/provider/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { TimingsConfig } from "@/types/provider";

export default function TimingsPage() {
  const { timings, setTimings } = useProviderStore();
  const { toast } = useToast();
  const [draft, setDraft] = useState<TimingsConfig>(timings);

  const updateDay = (day: string, patch: Partial<TimingsConfig["weekly"][number]>) => {
    setDraft((t) => ({
      ...t,
      weekly: t.weekly.map((w) => (w.day === day ? { ...w, ...patch } : w)),
    }));
  };

  const save = () => {
    setTimings(draft);
    toast("Timings saved");
  };

  const addHoliday = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("holiday") as HTMLInputElement;
    if (!input.value) return;
    if (!draft.holidays.includes(input.value)) {
      setDraft((t) => ({ ...t, holidays: [...t.holidays, input.value].sort() }));
    }
    input.value = "";
  };

  const copyToAll = () => {
    const monday = draft.weekly[0];
    setDraft((t) => ({
      ...t,
      weekly: t.weekly.map((w) => ({ ...monday, day: w.day })),
    }));
    toast("Monday schedule copied to all days");
  };

  return (
    <div>
      <PageHeader
        title="Business timings"
        subtitle="Set your weekly schedule and holiday closures"
        actions={<Button onClick={save}>Save changes</Button>}
      />

      <div className="space-y-6">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
              <Clock className="h-4 w-4 text-brand-500" /> Weekly schedule
            </h2>
            <Button size="sm" variant="outline" onClick={copyToAll}>Copy Monday to all</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  <th className="py-2 pr-3">Day</th>
                  <th className="py-2 pr-3">Open</th>
                  <th className="py-2 pr-3">Lunch</th>
                  <th className="py-2 pr-3">Dinner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {draft.weekly.map((day) => (
                  <tr key={day.day} className={cn(!day.open && "opacity-50")}>
                    <td className="py-3 pr-3 font-medium text-zinc-900">{day.day}</td>
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        checked={day.open}
                        onChange={(e) => updateDay(day.day, { open: e.target.checked })}
                        className="h-4 w-4 accent-brand-500"
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5">
                        <Input type="time" value={day.lunchStart} disabled={!day.open} onChange={(e) => updateDay(day.day, { lunchStart: e.target.value })} className="h-8 w-[110px] text-xs" />
                        <span className="text-zinc-400">–</span>
                        <Input type="time" value={day.lunchEnd} disabled={!day.open} onChange={(e) => updateDay(day.day, { lunchEnd: e.target.value })} className="h-8 w-[110px] text-xs" />
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5">
                        <Input type="time" value={day.dinnerStart} disabled={!day.open} onChange={(e) => updateDay(day.day, { dinnerStart: e.target.value })} className="h-8 w-[110px] text-xs" />
                        <span className="text-zinc-400">–</span>
                        <Input type="time" value={day.dinnerEnd} disabled={!day.open} onChange={(e) => updateDay(day.day, { dinnerEnd: e.target.value })} className="h-8 w-[110px] text-xs" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Preparation time</h2>
            <div className="flex items-center gap-3">
              <Input
                type="number"
                min={5}
                max={120}
                value={draft.prepTimeMinutes}
                onChange={(e) => setDraft({ ...draft, prepTimeMinutes: Number(e.target.value) })}
                className="w-28"
              />
              <span className="text-sm text-zinc-500">minutes per order (shown to customers)</span>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Holidays & closures</h2>
            <div className="flex flex-wrap gap-2">
              {draft.holidays.map((h) => (
                <span key={h} className="flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
                  {new Date(h + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  <button onClick={() => setDraft((t) => ({ ...t, holidays: t.holidays.filter((x) => x !== h) }))} aria-label="Remove holiday">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {draft.holidays.length === 0 && <p className="text-sm text-zinc-400">No holidays marked</p>}
            </div>
            <form onSubmit={addHoliday} className="mt-3 flex gap-2">
              <Input name="holiday" type="date" className="w-44" />
              <Button size="sm" variant="outline" type="submit"><Plus className="h-4 w-4" /> Add</Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
