"use client";

import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { useOrders } from "@/lib/store";
import { formatINR } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/card";
import { buttonClasses } from "@/components/ui/button";
import { FoodImage } from "@/components/shared/food-image";
import { cn } from "@/lib/utils";

const statusStyles: Record<OrderStatus, string> = {
  confirmed: "bg-blue-50 text-blue-700",
  preparing: "bg-amber-50 text-amber-700",
  ready: "bg-emerald-50 text-emerald-700",
  out_for_delivery: "bg-brand-50 text-brand-700",
  delivered: "bg-zinc-100 text-zinc-600",
  cancelled: "bg-red-50 text-red-600",
};

const statusLabel: Record<OrderStatus, string> = {
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function OrderRow({ order }: { order: Order }) {
  return (
    <Link href={`/orders/${order.id}`}>
      <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-md">
        <FoodImage
          src={order.providerImage}
          alt={order.providerName}
          width={64}
          height={64}
          className="h-16 w-16 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-zinc-900">{order.providerName}</h3>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", statusStyles[order.status])}>
              {statusLabel[order.status]}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            #{order.id.toUpperCase()} · {order.items.length} item{order.items.length === 1 ? "" : "s"} ·{" "}
            {order.fulfillment === "delivery" ? "Delivery" : "Pickup"} · {order.scheduledTime}
          </p>
          <p className="mt-0.5 text-xs text-zinc-400">
            {order.items.slice(0, 2).map((i) => i.name).join(", ")}
            {order.items.length > 2 && ` +${order.items.length - 2} more`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm font-bold text-zinc-900">{formatINR(order.total)}</span>
          <ChevronRight className="h-4 w-4 text-zinc-300" />
        </div>
      </Card>
    </Link>
  );
}

export default function OrdersPage() {
  const { orders } = useOrders();
  const active = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");
  const past = orders.filter((o) => o.status === "delivered" || o.status === "cancelled");

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<Package className="h-14 w-14" />}
          title="No orders yet"
          description="Your tiffin orders will appear here once you place one."
          action={<Link href="/explore" className={buttonClasses()}>Explore providers</Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">My orders</h1>

      {active.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Active</h2>
          <div className="space-y-3">
            {active.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Past orders</h2>
          <div className="space-y-3">
            {past.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </section>
      )}
    </div>
  );
}
