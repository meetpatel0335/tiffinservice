"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Bike, Check, Clock, MapPin, Phone, Store, UtensilsCrossed } from "lucide-react";
import { useOrders, useToast } from "@/lib/store";
import { providers } from "@/lib/mock-data";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import type { OrderStatus } from "@/types";
import { Card } from "@/components/ui/card";
import { Button, buttonClasses } from "@/components/ui/button";
import { FoodImage } from "@/components/shared/food-image";
import { cn } from "@/lib/utils";

const flow: OrderStatus[] = ["confirmed", "preparing", "ready", "out_for_delivery", "delivered"];

const statusLabel: Record<OrderStatus, string> = {
  confirmed: "Order confirmed",
  preparing: "Being prepared",
  ready: "Ready for pickup",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, updateOrderStatus } = useOrders();
  const { toast } = useToast();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-zinc-900">Order not found</h1>
        <p className="mt-2 text-sm text-zinc-500">This order may have been removed.</p>
        <Link href="/orders" className={buttonClasses({ className: "mt-4" })}>Back to orders</Link>
      </div>
    );
  }

  const provider = providers.find((p) => p.id === order.providerId);
  const isDelivery = order.fulfillment === "delivery";
  const currentIdx = flow.indexOf(order.status);
  const isCancelled = order.status === "cancelled";

  const simulateNext = () => {
    const next = flow[currentIdx + 1];
    if (next) {
      updateOrderStatus(order.id, next);
      toast(`Order status updated to ${statusLabel[next]}`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/orders" className="text-sm text-zinc-500 hover:text-brand-600">← My orders</Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900">
            Order #{order.id.toUpperCase()}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Placed {formatDateTime(order.placedAt)} · {order.paymentMethod}
          </p>
        </div>
        {!isCancelled && currentIdx < flow.length - 1 && (
          <Button variant="outline" size="sm" onClick={simulateNext}>
            Simulate next status
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Timeline */}
          {!isCancelled ? (
            <Card className="p-5">
              <h2 className="font-semibold text-zinc-900">Order status</h2>
              <div className="mt-4">
                {flow.map((s, i) => {
                  const done = i <= currentIdx;
                  const isCurrent = i === currentIdx;
                  return (
                    <div key={s} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={cn(
                            "flex h-7 w-7 items-center justify-center rounded-full border-2",
                            done ? "border-brand-500 bg-brand-500 text-white" : "border-zinc-200 bg-white text-zinc-300"
                          )}
                        >
                          {done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                        </span>
                        {i < flow.length - 1 && (
                          <span className={cn("h-8 w-0.5", i < currentIdx ? "bg-brand-400" : "bg-zinc-200")} />
                        )}
                      </div>
                      <div className={cn("pb-5", i === flow.length - 1 && "pb-0")}>
                        <p className={cn("text-sm font-medium", isCurrent ? "text-brand-600" : done ? "text-zinc-900" : "text-zinc-400")}>
                          {statusLabel[s]}
                        </p>
                        {isCurrent && (
                          <p className="text-xs text-zinc-500">Expected {formatDateTime(order.estimatedReady ?? `${order.scheduledDate}T${order.scheduledTime}`)}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ) : (
            <Card className="border-red-200 bg-red-50 p-5">
              <p className="font-semibold text-red-700">This order was cancelled.</p>
            </Card>
          )}

          {/* Items */}
          <Card className="p-5">
            <h2 className="font-semibold text-zinc-900">Items ordered</h2>
            <div className="mt-3 divide-y divide-border">
              {order.items.map((item) => (
                <div key={item.foodId} className="flex items-center gap-3 py-3">
                  <FoodImage src={item.image} alt={item.name} width={48} height={48} className="h-12 w-12 rounded-lg" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-zinc-900">{item.name}</p>
                    <p className="text-xs text-zinc-500">Qty {item.quantity} · {formatINR(item.price)} each</p>
                  </div>
                  <span className="text-sm font-semibold text-zinc-900">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold text-zinc-900">Provider</h2>
            <div className="mt-3 flex items-center gap-3">
              <FoodImage src={order.providerImage} alt={order.providerName} width={56} height={56} className="h-14 w-14 rounded-xl" />
              <div>
                <Link href={`/providers/${order.providerSlug}`} className="text-sm font-semibold text-zinc-900 hover:text-brand-600">
                  {order.providerName}
                </Link>
                <p className="text-xs text-zinc-500">{provider?.phone}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-zinc-900">{isDelivery ? "Delivery" : "Pickup"} details</h2>
            <div className="mt-3 space-y-2 text-sm text-zinc-600">
              <p className="flex items-center gap-2">
                {isDelivery ? <Bike className="h-4 w-4 text-brand-500" /> : <Store className="h-4 w-4 text-brand-500" />}
                {formatDate(order.scheduledDate)} at {order.scheduledTime}
              </p>
              {isDelivery && order.address ? (
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <span>
                    {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ""},
                    {" "}{order.address.city} {order.address.pincode}
                  </span>
                </p>
              ) : (
                <p className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-brand-500" />
                  {provider ? `${provider.name}, ${provider.location}` : ""}
                </p>
              )}
              {provider && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-brand-500" /> {provider.phone}
                </p>
              )}
              <p className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-brand-500" />
                Est. {isDelivery ? "delivery" : "ready"}: {formatDateTime(order.estimatedReady ?? `${order.scheduledDate}T${order.scheduledTime}`)}
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-zinc-900">Payment</h2>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600"><span>Items</span><span>{formatINR(order.subtotal)}</span></div>
              <div className="flex justify-between text-zinc-600"><span>Delivery/Pickup</span><span>{order.deliveryFee === 0 ? "Free" : formatINR(order.deliveryFee)}</span></div>
              <div className="flex justify-between text-zinc-600"><span>Taxes</span><span>{formatINR(order.tax)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 font-bold text-zinc-900"><span>Total</span><span>{formatINR(order.total)}</span></div>
              <p className="pt-1 text-xs text-zinc-400">Paid via {order.paymentMethod}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
