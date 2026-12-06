"use client";

import { useMemo, useState } from "react";
import { MessageSquareReply, Star } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { PageHeader } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/lib/store";
import { formatDayLabel, cn } from "@/lib/utils";

export default function ReviewsPage() {
  const { reviews, replyToReview } = useProviderStore();
  const { toast } = useToast();
  const [filter, setFilter] = useState("all");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const filtered = useMemo(
    () => reviews.filter((r) => {
      if (filter === "all") return true;
      if (filter === "replied") return !!r.reply;
      if (filter === "unreplied") return !r.reply;
      return r.rating === Number(filter);
    }),
    [reviews, filter]
  );

  const submitReply = (id: string) => {
    if (!replyText.trim()) return;
    replyToReview(id, replyText.trim());
    toast("Reply posted publicly", "success");
    setReplyingTo(null);
    setReplyText("");
  };

  return (
    <div>
      <PageHeader title="Reviews & ratings" subtitle="What customers say about your food" />

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 text-center">
          <p className="text-5xl font-bold text-zinc-900">{avg.toFixed(1)}</p>
          <div className="mt-1 flex justify-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={cn("h-4 w-4", s <= Math.round(avg) ? "fill-amber-400 text-amber-400" : "text-zinc-200")} />
            ))}
          </div>
          <p className="mt-1 text-sm text-zinc-500">{reviews.length} reviews</p>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-zinc-900">Rating distribution</h3>
          <div className="space-y-2">
            {distribution.map(({ star, count }) => (
              <div key={star} className="flex items-center gap-3">
                <span className="flex w-8 items-center gap-1 text-xs text-zinc-600">
                  {star} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-amber-400" style={{ width: `${(count / reviews.length) * 100}%` }} />
                </div>
                <span className="w-6 text-right text-xs text-zinc-500">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mb-4 flex items-center gap-3 p-4">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:w-48">
          <option value="all">All reviews</option>
          <option value="5">5 stars</option>
          <option value="4">4 stars</option>
          <option value="3">3 stars</option>
          <option value="replied">Replied</option>
          <option value="unreplied">Needs reply</option>
        </Select>
      </Card>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-sm text-zinc-400">No reviews match this filter.</Card>
        )}
        {filtered.map((r) => (
          <Card key={r.id} className="p-5">
            <div className="flex items-start gap-3">
              <Avatar name={r.customerName} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-zinc-900">{r.customerName}</span>
                  <span className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={cn("h-3.5 w-3.5", s <= r.rating ? "fill-amber-400 text-amber-400" : "text-zinc-200")} />
                    ))}
                  </span>
                  {r.foodItem && <Badge className="bg-muted text-zinc-600">{r.foodItem}</Badge>}
                  <span className="ml-auto text-xs text-zinc-400">{formatDayLabel(r.date)}</span>
                </div>
                <p className="mt-2 text-sm text-zinc-700">{r.text}</p>

                {r.reply ? (
                  <div className="mt-3 rounded-lg bg-muted/60 p-3">
                    <p className="text-xs font-semibold text-zinc-500">Your reply</p>
                    <p className="mt-1 text-sm text-zinc-700">{r.reply}</p>
                  </div>
                ) : replyingTo === r.id ? (
                  <div className="mt-3">
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a public reply..."
                      className="min-h-20"
                    />
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => submitReply(r.id)} disabled={!replyText.trim()}>
                        <MessageSquareReply className="h-3.5 w-3.5" /> Post reply
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyText(""); }}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => { setReplyingTo(r.id); setReplyText(""); }}>
                    <MessageSquareReply className="h-3.5 w-3.5" /> Reply
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
