"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bike, Check, MapPin, Phone, Store, X } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader, StatusBadge } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { ProviderOrderStatus } from "@/types/provider";

const timeline: { status: ProviderOrderStatus; label: string }[] = [
  { status: "new", label: "Order placed" },
  { status: "accepted", label: "Accepted" },
  { status: "preparing", label: "Preparing" },
  { status: "ready", label: "Ready" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, updateOrderStatus, assignDelivery } = useProviderStore();
  const { toast } = useToast();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="This order may have been removed."
        action={<Link href="/provider/orders" className={buttonClasses({ size: "sm" })}>Back to orders</Link>}
      />
    );
  }

  const act = (status: ProviderOrderStatus, label: string) => {
    updateOrderStatus(order.id, status);
    toast(label, "success");
  };

  const statusIdx = order.status === "rejected" || order.status === "cancelled"
    ? -1
    : timeline.findIndex((t) => t.status === order.status);

  return (
    <div>
      <Link href="/provider/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <PageHeader
        title={order.orderNumber}
        subtitle={`Placed ${new Date(order.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`}
        actions={<StatusBadge status={order.status} className="px-3 py-1 text-sm" />}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Items</h2>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <FoodImage src={item.image} alt={item.name} width={48} height={48} className="h-12 w-12 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-800">{item.name}</p>
                    {item.notes && <p className="text-xs text-zinc-400">Note: {item.notes}</p>}
                  </div>
                  <span className="text-sm text-zinc-500">×{item.quantity}</span>
                  <span className="w-20 text-right font-medium text-zinc-800">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-zinc-500"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
              <div className="flex justify-between text-zinc-500"><span>Delivery fee</span><span>{order.deliveryFee === 0 ? "Free" : formatINR(order.deliveryFee)}</span></div>
              <div className="flex justify-between text-zinc-500"><span>Tax (GST)</span><span>{formatINR(order.tax)}</span></div>
              <div className="flex justify-between text-base font-bold text-zinc-900"><span>Total</span><span>{formatINR(order.total)}</span></div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Timeline</h2>
            {order.status === "rejected" || order.status === "cancelled" ? (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                This order was {order.status}. No further action needed.
              </p>
            ) : (
              <div className="space-y-0">
                {timeline.map((step, i) => {
                  const done = i <= statusIdx;
                  const isPickupSkipped = step.status === "out_for_delivery" && order.fulfillment === "pickup";
                  return (
                    <div key={step.status} className={cn("flex gap-3", isPickupSkipped && "opacity-40")}>
                      <div className="flex flex-col items-center">
                        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold", done ? "bg-brand-500 text-white" : "bg-zinc-200 text-zinc-500")}>
                          {done ? "✓" : i + 1}
                        </span>
                        {i < timeline.length - 1 && <span className={cn("w-px flex-1", done && i < statusIdx ? "bg-brand-400" : "bg-border")} />}
                      </div>
                      <div className="pb-4">
                        <p className={cn("text-sm font-medium", done ? "text-zinc-900" : "text-zinc-400")}>{step.label}</p>
                        {isPickupSkipped && <p className="text-xs text-zinc-400">(skipped — pickup order)</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Customer</h2>
            <div className="space-y-2 text-sm">
              <p className="font-medium text-zinc-800">{order.customerName}</p>
              <p className="flex items-center gap-2 text-zinc-500"><Phone className="h-3.5 w-3.5" /> {order.customerPhone}</p>
              <Link href="/provider/customers" className="text-brand-600 hover:underline">View customer profile →</Link>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-zinc-900">
              {order.fulfillment === "delivery" ? <Bike className="h-4 w-4" /> : <Store className="h-4 w-4" />}
              {order.fulfillment === "delivery" ? "Delivery" : "Pickup"}
            </h2>
            <div className="space-y-2 text-sm">
              {order.fulfillment === "delivery" ? (
                <>
                  <p className="flex items-start gap-2 text-zinc-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> {order.address}</p>
                  <div className="rounded-lg border border-dashed border-border bg-muted/50 p-3 text-center text-xs text-zinc-400">
                    Map preview
                  </div>
                </>
              ) : (
                <p className="text-zinc-600">Customer collects from your kitchen at the scheduled time.</p>
              )}
              <div className="space-y-1 border-t border-border pt-3">
                <div className="flex justify-between"><span className="text-zinc-500">Date</span><span className="font-medium text-zinc-800">{formatDayLabel(order.scheduledDate)}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">Time</span><span className="font-medium text-zinc-800">{order.scheduledTime}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">Slot</span><span className="font-medium text-zinc-800">{order.slot}</span></div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Payment</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-zinc-500">Method</span><span className="capitalize text-zinc-800">{order.paymentMethod}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Status</span><StatusBadge status={order.paymentStatus} /></div>
              <div className="flex justify-between"><span className="text-zinc-500">Amount</span><span className="font-medium text-zinc-800">{formatINR(order.total)}</span></div>
            </div>
          </Card>

          {order.specialInstructions && (
            <Card className="border-amber-200 bg-amber-50/50 p-5">
              <h2 className="mb-2 font-semibold text-amber-800">Special instructions</h2>
              <p className="text-sm text-amber-700">{order.specialInstructions}</p>
            </Card>
          )}

          {/* Actions */}
          {!["delivered", "cancelled", "rejected"].includes(order.status) && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-zinc-900">Actions</h2>
              <div className="space-y-2">
                {order.status === "new" && (
                  <>
                    <Button className="w-full" onClick={() => act("accepted", "Order accepted")}><Check className="h-4 w-4" /> Accept order</Button>
                    <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50" onClick={() => act("rejected", "Order rejected")}><X className="h-4 w-4" /> Reject order</Button>
                  </>
                )}
                {order.status === "accepted" && (
                  <Button className="w-full" onClick={() => act("preparing", "Order is being prepared")}><Check className="h-4 w-4" /> Start preparing</Button>
                )}
                {order.status === "preparing" && (
                  <Button className="w-full" onClick={() => act("ready", "Order marked ready")}><Check className="h-4 w-4" /> Mark as ready</Button>
                )}
                {order.status === "ready" && order.fulfillment === "pickup" && (
                  <Button className="w-full" onClick={() => act("delivered", "Marked as picked up")}><Check className="h-4 w-4" /> Mark as picked up</Button>
                )}
                {order.status === "ready" && order.fulfillment === "delivery" && (
                  <>
                    <Button className="w-full" onClick={() => act("out_for_delivery", "Out for delivery")}><Bike className="h-4 w-4" /> Mark out for delivery</Button>
                  </>
                )}
                {order.status === "out_for_delivery" && (
                  <Button className="w-full" onClick={() => act("delivered", "Order delivered")}><Check className="h-4 w-4" /> Mark as delivered</Button>
                )}
              </div>

              {order.status === "out_for_delivery" && order.fulfillment === "delivery" && (
                <div className="mt-3 border-t border-border pt-3">
                  <p className="mb-2 text-xs font-medium text-zinc-500">Assigned rider</p>
                  <div className="flex gap-2">
                    {["Ravi (Bike)", "Amit (Bike)", "Self-delivery"].map((rider) => (
                      <button
                        key={rider}
                        onClick={() => { assignDelivery(order.id, rider); toast(`Assigned to ${rider}`, "success"); }}
                        className={cn(
                          "flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                          order.assignedDelivery === rider
                            ? "border-brand-500 bg-brand-50 text-brand-700"
                            : "border-border text-zinc-600 hover:border-zinc-300"
                        )}
                      >
                        {rider}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
