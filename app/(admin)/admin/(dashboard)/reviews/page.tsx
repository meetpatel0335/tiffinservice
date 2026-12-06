"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Search, Star } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";
import type { AdminReview } from "@/types/admin";

const ratingTabs = [
  { key: "all", label: "All ratings" },
  { key: "5", label: "5 stars" },
  { key: "4", label: "4 stars" },
  { key: "3", label: "3 stars" },
  { key: "2", label: "2 stars" },
  { key: "1", label: "1 star" },
] as const;

export default function AdminReviewsPage() {
  const { reviews, setReviewStatus } = useAdminStore();
  const { toast } = useToast();
  const [rating, setRating] = useState<(typeof ratingTabs)[number]["key"]>("all");
  const [status, setStatus] = useState<"all" | AdminReview["status"]>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AdminReview | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const matchRating = rating === "all" || r.rating === Number(rating);
      const matchStatus = status === "all" || r.status === status;
      const matchSearch = !q || r.customerName.toLowerCase().includes(q) || r.providerName.toLowerCase().includes(q) || r.foodItem.toLowerCase().includes(q) || r.text.toLowerCase().includes(q);
      return matchRating && matchStatus && matchSearch;
    });
  }, [reviews, rating, status, search]);

  const stats = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    let sum = 0;
    for (const r of reviews) { dist[5 - r.rating]++; sum += r.rating; }
    return { avg: reviews.length ? sum / reviews.length : 0, dist, total: reviews.length };
  }, [reviews]);

  const toggle = (r: AdminReview) => {
    const next = r.status === "visible" ? "hidden" : "visible";
    setReviewStatus(r.id, next);
    toast(`Review ${next === "hidden" ? "hidden" : "restored"}`, "info");
    if (selected?.id === r.id) setSelected({ ...r, status: next });
  };

  return (
    <div>
      <PageHeader title="Reviews" subtitle={`${stats.total} reviews · ${stats.avg.toFixed(1)} average rating`} />

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <p className="text-sm text-zinc-500">Average rating</p>
          <p className="mt-1 text-3xl font-bold text-zinc-900">{stats.avg.toFixed(1)}</p>
          <div className="mt-2 flex gap-0.5 text-amber-400">{"★".repeat(Math.round(stats.avg))}{"☆".repeat(5 - Math.round(stats.avg))}</div>
          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-2 text-xs text-zinc-500">
                <span className="w-3">{star}</span>
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${stats.total ? (stats.dist[5 - star] / stats.total) * 100 : 0}%` }} />
                </div>
                <span className="w-6 text-right">{stats.dist[5 - star]}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold text-zinc-900">Filters</h2>
          <div className="flex flex-wrap gap-1.5">
            {ratingTabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setRating(t.key)}
                className={cn("rounded-full px-3 py-1.5 text-sm font-medium transition-colors", rating === t.key ? "bg-zinc-900 text-white" : "bg-muted text-zinc-600 hover:bg-zinc-200")}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input className="pl-9" placeholder="Search reviews..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-44">
              <option value="all">All statuses</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </Select>
          </div>
        </Card>
      </div>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="No reviews" description="Reviews matching your filters will appear here." />
        ) : (
          <Table head={["Customer", "Provider / Item", "Rating", "Review", "Date", "Status", ""]}>
            {filtered.map((r) => (
              <tr key={r.id} className={cn("transition-colors hover:bg-muted/40", r.status === "hidden" && "opacity-50")}>
                <Td>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={r.customerName} className="h-8 w-8 text-xs" />
                    <span className="font-medium text-zinc-800">{r.customerName}</span>
                  </div>
                </Td>
                <Td className="max-w-48">
                  <p className="truncate text-sm text-zinc-600">{r.providerName}</p>
                  <p className="truncate text-xs text-zinc-400">{r.foodItem}</p>
                </Td>
                <Td>
                  <span className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                </Td>
                <Td className="max-w-56">
                  <p className="truncate text-sm text-zinc-600">{r.text}</p>
                  {r.reply && <p className="mt-0.5 truncate text-xs text-zinc-400">↳ {r.reply}</p>}
                </Td>
                <Td className="whitespace-nowrap text-xs text-zinc-500">{formatDayLabel(r.date)}</Td>
                <Td><AdminStatusBadge status={r.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setSelected(r)}><Eye className="h-3 w-3" /></Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className={cn("h-7 px-2 text-xs", r.status === "visible" ? "text-amber-600 hover:bg-amber-50" : "text-emerald-600 hover:bg-emerald-50")}
                      onClick={() => toggle(r)}
                    >
                      {r.status === "visible" ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <Card className="w-full max-w-lg p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-3">
              <Avatar name={selected.customerName} className="h-11 w-11" />
              <div className="flex-1">
                <p className="font-medium text-zinc-900">{selected.customerName}</p>
                <p className="text-xs text-zinc-400">{selected.providerName} · {selected.foodItem}</p>
              </div>
              <span className="text-amber-500">{"★".repeat(selected.rating)}</span>
            </div>
            <p className="rounded-lg bg-muted/50 p-4 text-sm text-zinc-700">{selected.text}</p>
            {selected.reply && (
              <div className="mt-3 rounded-lg border border-border p-3">
                <p className="text-xs font-semibold text-zinc-500">Provider reply</p>
                <p className="mt-1 text-sm text-zinc-600">{selected.reply}</p>
              </div>
            )}
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-zinc-400">{formatDayLabel(selected.date)} · <AdminStatusBadge status={selected.status} /></p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => toggle(selected)}>
                  {selected.status === "visible" ? <><EyeOff className="h-4 w-4" /> Hide</> : <><Eye className="h-4 w-4" /> Restore</>}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
