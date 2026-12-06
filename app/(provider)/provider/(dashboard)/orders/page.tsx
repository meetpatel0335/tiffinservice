"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, X } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { ProviderOrderStatus } from "@/types/provider";

const tabs: { key: "all" | ProviderOrderStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function OrdersPage() {
  const { orders, updateOrderStatus } = useProviderStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");
  const [fulfillment, setFulfillment] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const filtered = orders.filter((o) => {
    const matchTab = tab === "all" || o.status === tab;
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.items.some((i) => i.name.toLowerCase().includes(search.toLowerCase()));
    const matchFulfillment = fulfillment === "all" || o.fulfillment === fulfillment;
    return matchTab && matchSearch && matchFulfillment;
  });

  const quickAction = (id: string, status: ProviderOrderStatus, label: string) => {
    updateOrderStatus(id, status);
    toast(`Order ${label.toLowerCase()}`, "success");
  };

  return (
    <div>
      <PageHeader title="Orders" subtitle="Manage incoming and historical orders" />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                tab === t.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-[10px]", tab === t.key ? "bg-white/20" : "bg-muted")}>
                {counts[t.key] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search order #, customer or food..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)} className="sm:w-44">
          <option value="all">All types</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No orders" description="Orders matching your filters will appear here." />
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <button
                className="flex w-full flex-wrap items-center gap-3 p-4 text-left sm:px-5"
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-zinc-900">{order.orderNumber}</span>
                    <StatusBadge status={order.status} />
                    <Badge className={cn("text-[10px] capitalize", order.fulfillment === "delivery" ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700")}>
                      {order.fulfillment}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">
                    {order.customerName} · {order.items.length} item{order.items.length > 1 ? "s" : ""} · {formatINR(order.total)}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {formatDayLabel(order.scheduledDate)} · {order.scheduledTime} · {order.slot}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {order.status === "new" && (
                    <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" onClick={() => quickAction(order.id, "accepted", "accepted")}>
                        <Check className="h-3.5 w-3.5" /> Accept
                      </Button>
                      <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => quickAction(order.id, "rejected", "rejected")}>
                        <X className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  )}
                  <span className="text-zinc-400">{expanded === order.id ? "▲" : "▼"}</span>
                </div>
              </button>

              {expanded === order.id && (
                <div className="border-t border-border bg-muted/30 px-4 py-4 sm:px-5">
                  <div className="grid gap-4 lg:grid-cols-3">
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Items</h4>
                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-2.5">
                            <FoodImage src={item.image} alt={item.name} width={36} height={36} className="h-9 w-9 rounded-lg" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-zinc-800">{item.name}</p>
                              {item.notes && <p className="text-xs text-zinc-400">“{item.notes}”</p>}
                            </div>
                            <span className="text-sm text-zinc-500">×{item.quantity}</span>
                            <span className="w-16 text-right text-sm font-medium text-zinc-800">{formatINR(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
                        <div className="flex justify-between text-zinc-500"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
                        <div className="flex justify-between text-zinc-500"><span>Delivery fee</span><span>{order.deliveryFee === 0 ? "Free" : formatINR(order.deliveryFee)}</span></div>
                        <div className="flex justify-between text-zinc-500"><span>Tax</span><span>{formatINR(order.tax)}</span></div>
                        <div className="flex justify-between font-semibold text-zinc-900"><span>Total</span><span>{formatINR(order.total)}</span></div>
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Customer & fulfillment</h4>
                      <div className="space-y-2 text-sm">
                        <p className="font-medium text-zinc-800">{order.customerName}</p>
                        <p className="text-zinc-500">{order.customerPhone}</p>
                        {order.fulfillment === "delivery" && order.address && (
                          <p className="text-zinc-500">{order.address}</p>
                        )}
                        {order.fulfillment === "pickup" && <p className="text-zinc-500">Customer will pick up from your kitchen</p>}
                        {order.assignedDelivery && <p className="text-zinc-500">Rider: {order.assignedDelivery}</p>}
                        {order.specialInstructions && (
                          <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-700">Note: {order.specialInstructions}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Payment & schedule</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span className="text-zinc-500">Method</span><span className="capitalize text-zinc-800">{order.paymentMethod}</span></div>
                        <div className="flex justify-between"><span className="text-zinc-500">Payment</span><StatusBadge status={order.paymentStatus} /></div>
                        <div className="flex justify-between"><span className="text-zinc-500">Date</span><span className="text-zinc-800">{formatDayLabel(order.scheduledDate)}</span></div>
                        <div className="flex justify-between"><span className="text-zinc-500">Time</span><span className="text-zinc-800">{order.scheduledTime} · {order.slot}</span></div>
                      </div>
                      <Link href={`/provider/orders/${order.id}`} className="mt-3 inline-block text-sm font-medium text-brand-600 hover:underline">
                        View full details →
                      </Link>
                    </div>
                  </div>

                  {order.status !== "delivered" && order.status !== "cancelled" && order.status !== "rejected" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                      {order.status === "new" && (
                        <>
                          <Button size="sm" onClick={() => quickAction(order.id, "accepted", "accepted")}><Check className="h-3.5 w-3.5" /> Accept order</Button>
                          <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => quickAction(order.id, "rejected", "rejected")}><X className="h-3.5 w-3.5" /> Reject</Button>
                        </>
                      )}
                      {order.status === "accepted" && (
                        <Button size="sm" onClick={() => quickAction(order.id, "preparing", "marked as preparing")}><Check className="h-3.5 w-3.5" /> Start preparing</Button>
                      )}
                      {order.status === "preparing" && (
                        <Button size="sm" onClick={() => quickAction(order.id, "ready", "marked as ready")}><Check className="h-3.5 w-3.5" /> Mark ready</Button>
                      )}
                      {order.status === "ready" && order.fulfillment === "pickup" && (
                        <Button size="sm" onClick={() => quickAction(order.id, "delivered", "marked as picked up")}><Check className="h-3.5 w-3.5" /> Mark picked up</Button>
                      )}
                      {order.status === "ready" && order.fulfillment === "delivery" && (
                        <Button size="sm" onClick={() => quickAction(order.id, "out_for_delivery", "sent out for delivery")}><Check className="h-3.5 w-3.5" /> Out for delivery</Button>
                      )}
                      {order.status === "out_for_delivery" && (
                        <Button size="sm" onClick={() => quickAction(order.id, "delivered", "marked as delivered")}><Check className="h-3.5 w-3.5" /> Mark delivered</Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
