"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bike, MapPin, Phone, Save, StickyNote, Store } from "lucide-react";
import { getAdminOrder } from "@/lib/admin/mock-data";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Textarea } from "@/components/ui/input";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";

const nextStatuses: Partial<Record<AdminOrder["status"], { status: AdminOrder["status"]; label: string }[]>> = {
  placed: [
    { status: "confirmed", label: "Confirm order" },
    { status: "cancelled", label: "Cancel order" },
  ],
  confirmed: [{ status: "preparing", label: "Start preparing" }],
  preparing: [{ status: "ready", label: "Mark ready" }],
  ready: [
    { status: "out_for_delivery", label: "Out for delivery" },
    { status: "delivered", label: "Mark delivered (pickup)" },
  ],
  out_for_delivery: [{ status: "delivered", label: "Mark delivered" }],
};

const timeline: { status: AdminOrder["status"]; label: string }[] = [
  { status: "placed", label: "Order placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "preparing", label: "Preparing" },
  { status: "ready", label: "Ready" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, updateOrderStatus, updateOrderNotes } = useAdminStore();
  const { toast } = useToast();
  const order = orders.find((o) => o.id === id) ?? getAdminOrder(id);
  const [notes, setNotes] = useState(order?.adminNotes ?? "");

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        action={<Link href="/admin/orders" className={buttonClasses({ size: "sm" })}>Back to orders</Link>}
      />
    );
  }

  const statusIdx = order.status === "cancelled" || order.status === "refunded"
    ? -1
    : timeline.findIndex((t) => t.status === order.status);

  const act = (status: AdminOrder["status"], label: string) => {
    updateOrderStatus(order.id, status);
    toast(label, status === "cancelled" ? "info" : "success");
  };

  return (
    <div>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-800">
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <PageHeader
        title={order.orderNumber}
        subtitle={`Placed ${new Date(order.orderDate).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`}
        actions={
          <div className="flex items-center gap-2">
            <AdminStatusBadge status={order.status} className="px-3 py-1 text-sm" />
            <AdminStatusBadge status={order.paymentStatus} className="px-3 py-1 text-sm" />
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Items</h2>
            <Table head={["Item", "Qty", "Price", "Total"]}>
              {order.items.map((item, i) => (
                <tr key={i} className="hover:bg-muted/40">
                  <Td className="font-medium text-zinc-800">{item.name}</Td>
                  <Td>{item.quantity}</Td>
                  <Td>{formatINR(item.price)}</Td>
                  <Td className="font-medium">{formatINR(item.price * item.quantity)}</Td>
                </tr>
              ))}
            </Table>
            <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-zinc-500"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
              <div className="flex justify-between text-zinc-500"><span>Delivery fee</span><span>{order.deliveryFee === 0 ? "Free" : formatINR(order.deliveryFee)}</span></div>
              <div className="flex justify-between text-zinc-500"><span>Tax</span><span>{formatINR(order.tax)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-zinc-900"><span>Customer paid</span><span>{formatINR(order.total)}</span></div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Revenue split</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-muted/50 p-4 text-center">
                <p className="text-xs text-zinc-500">Order total</p>
                <p className="mt-1 text-lg font-bold text-zinc-900">{formatINR(order.total)}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-4 text-center">
                <p className="text-xs text-amber-600">Platform commission ({Math.round((order.commission / order.total) * 100)}%)</p>
                <p className="mt-1 text-lg font-bold text-amber-700">{formatINR(order.commission)}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-4 text-center">
                <p className="text-xs text-emerald-600">Provider earning</p>
                <p className="mt-1 text-lg font-bold text-emerald-700">{formatINR(order.providerEarning)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Timeline</h2>
            {order.status === "cancelled" || order.status === "refunded" ? (
              <div className="rounded-lg bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">Order {order.status}</p>
                {order.cancellationReason && <p className="mt-1 text-sm text-red-600">Reason: {order.cancellationReason}</p>}
              </div>
            ) : (
              <div className="space-y-0">
                {timeline.map((step, i) => {
                  const done = i <= statusIdx;
                  const skipped = step.status === "out_for_delivery" && order.fulfillment === "pickup" && statusIdx >= 4;
                  return (
                    <div key={step.status} className={cn("flex gap-3", skipped && "opacity-40")}>
                      <div className="flex flex-col items-center">
                        <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold", done ? "bg-zinc-900 text-white" : "bg-zinc-200 text-zinc-500")}>
                          {done ? "✓" : i + 1}
                        </span>
                        {i < timeline.length - 1 && <span className={cn("w-px flex-1", done && i < statusIdx ? "bg-zinc-400" : "bg-border")} />}
                      </div>
                      <div className="pb-4">
                        <p className={cn("text-sm font-medium", done ? "text-zinc-900" : "text-zinc-400")}>{step.label}</p>
                        {skipped && <p className="text-xs text-zinc-400">(skipped — pickup order)</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
              <StickyNote className="h-4 w-4" /> Admin notes
            </h2>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal notes about this order..." className="min-h-20" />
            <Button size="sm" className="mt-3" onClick={() => { updateOrderNotes(order.id, notes); toast("Notes saved", "success"); }}>
              <Save className="h-3.5 w-3.5" /> Save notes
            </Button>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Customer</h2>
            <div className="space-y-2 text-sm">
              <Link href={`/admin/customers/${order.customerId}`} className="font-medium text-brand-600 hover:underline">{order.customerName}</Link>
              <p className="flex items-center gap-2 text-zinc-500"><Phone className="h-3.5 w-3.5" /> Contact via customer profile</p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Provider</h2>
            <div className="space-y-2 text-sm">
              <Link href={`/admin/providers/${order.providerId}`} className="font-medium text-brand-600 hover:underline">{order.providerName}</Link>
              <p className="text-xs text-zinc-400">Provider ID: {order.providerId.toUpperCase()}</p>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-zinc-900">
              {order.fulfillment === "delivery" ? <Bike className="h-4 w-4" /> : <Store className="h-4 w-4" />}
              {order.fulfillment === "delivery" ? "Delivery" : "Pickup"}
            </h2>
            <div className="space-y-2 text-sm">
              {order.fulfillment === "delivery" ? (
                <p className="flex items-start gap-2 text-zinc-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" /> {order.address}</p>
              ) : (
                <p className="text-zinc-600">Customer picks up from provider.</p>
              )}
              <div className="space-y-1 border-t border-border pt-3">
                <div className="flex justify-between"><span className="text-zinc-500">Scheduled</span><span className="font-medium text-zinc-800">{formatDayLabel(order.scheduledDate)}</span></div>
                <div className="flex justify-between"><span className="text-zinc-500">Payment method</span><span className="capitalize text-zinc-800">{order.paymentMethod}</span></div>
              </div>
            </div>
          </Card>

          {(nextStatuses[order.status]?.length ?? 0) > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-zinc-900">Actions</h2>
              <div className="space-y-2">
                {nextStatuses[order.status]!.map((a) => (
                  <Button
                    key={a.status}
                    size="sm"
                    variant={a.status === "cancelled" ? "outline" : "primary"}
                    className={cn("w-full", a.status === "cancelled" && "border-red-200 text-red-600 hover:bg-red-50")}
                    onClick={() => act(a.status, `Order ${a.label.toLowerCase()}`)}
                  >
                    {a.label}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
