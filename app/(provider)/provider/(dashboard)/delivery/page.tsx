"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bike, Check, MapPin, Navigation } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { ProviderOrderStatus } from "@/types/provider";

const riders = ["Ravi Kumar (Bike)", "Amit Patel (Bike)", "Self-delivery"];

const stages: { key: string; label: string; statuses: ProviderOrderStatus[] }[] = [
  { key: "ready", label: "Ready to dispatch", statuses: ["ready"] },
  { key: "out", label: "Out for delivery", statuses: ["out_for_delivery"] },
  { key: "done", label: "Delivered", statuses: ["delivered"] },
];

export default function DeliveryPage() {
  const { orders, updateOrderStatus, assignDelivery } = useProviderStore();
  const { toast } = useToast();
  const [stage, setStage] = useState("ready");

  const deliveryOrders = useMemo(
    () => orders.filter((o) => o.fulfillment === "delivery" && o.status !== "rejected" && o.status !== "cancelled"),
    [orders]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: deliveryOrders.length };
    for (const s of stages) c[s.key] = deliveryOrders.filter((o) => s.statuses.includes(o.status)).length;
    return c;
  }, [deliveryOrders]);

  const filtered = stage === "all" ? deliveryOrders : deliveryOrders.filter((o) => stages.find((s) => s.key === stage)?.statuses.includes(o.status));
  const sorted = [...filtered].sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const act = (id: string, status: ProviderOrderStatus, label: string) => {
    updateOrderStatus(id, status);
    toast(label, "success");
  };

  return (
    <div>
      <PageHeader title="Delivery management" subtitle="Dispatch and track delivery orders" />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[{ key: "all", label: "All deliveries" }, ...stages].map((s) => (
          <button key={s.key} onClick={() => setStage(s.key)} className={cn("text-left", stage === s.key && "rounded-xl ring-2 ring-brand-400")}>
            <Card className="p-4">
              <p className="text-xs font-medium text-zinc-500">{s.label}</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{counts[s.key] ?? 0}</p>
            </Card>
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Bike className="h-10 w-10" />}
          title="No delivery orders"
          description="Delivery orders will appear here when customers choose home delivery."
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((order) => (
            <Card key={order.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/provider/orders/${order.id}`} className="font-semibold text-zinc-900 hover:text-brand-600">
                      {order.orderNumber}
                    </Link>
                    <StatusBadge status={order.status} />
                    <Badge className="bg-blue-50 text-blue-700">{order.slot}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">
                    {order.customerName} · {order.customerPhone} · {order.items.length} item{order.items.length > 1 ? "s" : ""} · {formatINR(order.total)}
                  </p>
                  <p className="mt-0.5 flex items-start gap-1.5 text-sm text-zinc-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <span className="line-clamp-1">{order.address}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {formatDayLabel(order.scheduledDate)} · {order.scheduledTime}
                    {order.assignedDelivery && ` · Rider: ${order.assignedDelivery}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.status === "ready" && (
                    <>
                      <Select
                        value={order.assignedDelivery ?? ""}
                        onChange={(e) => { assignDelivery(order.id, e.target.value); toast(`Assigned to ${e.target.value}`, "success"); }}
                        className="w-44"
                      >
                        <option value="">Assign rider...</option>
                        {riders.map((r) => <option key={r}>{r}</option>)}
                      </Select>
                      <Button size="sm" onClick={() => act(order.id, "out_for_delivery", "Out for delivery")}>
                        <Navigation className="h-3.5 w-3.5" /> Dispatch
                      </Button>
                    </>
                  )}
                  {order.status === "out_for_delivery" && (
                    <Button size="sm" onClick={() => act(order.id, "delivered", "Marked as delivered")}>
                      <Check className="h-3.5 w-3.5" /> Mark delivered
                    </Button>
                  )}
                  {order.status === "delivered" && (
                    <span className="text-sm font-medium text-emerald-600">✓ Delivered</span>
                  )}
                  <Link href={`/provider/orders/${order.id}`} className="text-sm font-medium text-brand-600 hover:underline">
                    Details
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
