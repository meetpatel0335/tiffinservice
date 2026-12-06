"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, PackageCheck, Store } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { ProviderOrderStatus } from "@/types/provider";

const stages: { key: string; label: string; statuses: ProviderOrderStatus[] }[] = [
  { key: "awaiting", label: "Awaiting prep", statuses: ["new", "accepted"] },
  { key: "ready", label: "Ready for pickup", statuses: ["ready"] },
  { key: "picked", label: "Picked up", statuses: ["delivered"] },
];

export default function PickupPage() {
  const { orders, updateOrderStatus } = useProviderStore();
  const { toast } = useToast();
  const [stage, setStage] = useState("awaiting");

  const pickupOrders = useMemo(
    () => orders.filter((o) => o.fulfillment === "pickup" && o.status !== "rejected" && o.status !== "cancelled"),
    [orders]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: pickupOrders.length };
    for (const s of stages) c[s.key] = pickupOrders.filter((o) => s.statuses.includes(o.status)).length;
    return c;
  }, [pickupOrders]);

  const filtered = stage === "all" ? pickupOrders : pickupOrders.filter((o) => stages.find((s) => s.key === stage)?.statuses.includes(o.status));
  const sorted = [...filtered].sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));

  const act = (id: string, status: ProviderOrderStatus, label: string) => {
    updateOrderStatus(id, status);
    toast(label, "success");
  };

  return (
    <div>
      <PageHeader
        title="Pickup management"
        subtitle="Orders customers will collect from your kitchen"
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[{ key: "all", label: "All pickups" }, ...stages].map((s) => (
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
          icon={<Store className="h-10 w-10" />}
          title="No pickup orders"
          description="Pickup orders will appear here when customers choose to collect their meals."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((order) => (
            <Card key={order.id} className="flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <Link href={`/provider/orders/${order.id}`} className="font-semibold text-zinc-900 hover:text-brand-600">
                    {order.orderNumber}
                  </Link>
                  <p className="text-sm text-zinc-500">{order.customerName}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="mb-3 space-y-1 text-sm text-zinc-600">
                <p>{order.items.length} item{order.items.length > 1 ? "s" : ""} · {formatINR(order.total)}</p>
                <p className="flex items-center gap-1.5">
                  <PackageCheck className="h-3.5 w-3.5 text-zinc-400" />
                  {formatDayLabel(order.scheduledDate)} at {order.scheduledTime}
                </p>
                <Badge className="bg-violet-50 text-violet-700">{order.slot}</Badge>
              </div>
              {order.specialInstructions && (
                <p className="mb-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-700">“{order.specialInstructions}”</p>
              )}
              <div className="mt-auto flex gap-2">
                {order.status === "new" && (
                  <Button size="sm" className="flex-1" onClick={() => act(order.id, "accepted", "Pickup order accepted")}>
                    <Check className="h-3.5 w-3.5" /> Accept
                  </Button>
                )}
                {order.status === "accepted" && (
                  <Button size="sm" className="flex-1" onClick={() => act(order.id, "preparing", "Started preparing")}>
                    <Check className="h-3.5 w-3.5" /> Start prep
                  </Button>
                )}
                {order.status === "preparing" && (
                  <Button size="sm" className="flex-1" onClick={() => act(order.id, "ready", "Marked ready for pickup")}>
                    <Check className="h-3.5 w-3.5" /> Mark ready
                  </Button>
                )}
                {order.status === "ready" && (
                  <Button size="sm" className="flex-1" onClick={() => act(order.id, "delivered", "Marked as picked up")}>
                    <Check className="h-3.5 w-3.5" /> Picked up
                  </Button>
                )}
                {["delivered", "rejected", "cancelled"].includes(order.status) && (
                  <Link href={`/provider/orders/${order.id}`} className="flex-1 text-center text-sm font-medium text-brand-600 hover:underline">
                    View details
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
