"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bike,
  CalendarDays,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  MapPin,
  Store,
  User,
} from "lucide-react";
import { providers } from "@/lib/mock-data";
import { useCart, useOrders, useToast } from "@/lib/store";
import { formatINR, formatDayLabel, toISODate } from "@/lib/utils";
import type { Address } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FoodImage } from "@/components/shared/food-image";
import { cn } from "@/lib/utils";

const TAX_RATE = 0.05;

const savedAddresses: Address[] = [
  { id: "a1", label: "Home", line1: "201, Sunshine Heights", line2: "Near ORN Hotel", city: "Ahmedabad", state: "Gujarat", pincode: "380015", phone: "9876543210" },
  { id: "a2", label: "Office", line1: "WeWork, CG Road", line2: "3rd Floor", city: "Ahmedabad", state: "Gujarat", pincode: "380009", phone: "9876543210" },
];

const timeSlots = ["12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "07:00 PM", "07:30 PM"];
const paymentMethods = [
  { id: "upi", label: "UPI", desc: "Google Pay, PhonePe, Paytm", icon: Landmark },
  { id: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay", icon: CreditCard },
  { id: "cod", label: "Cash on Delivery", desc: "Pay when you receive", icon: Store },
];

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const providerId = searchParams.get("provider") ?? "";
  const { items, fulfillment, setFulfillment, clearProvider } = useCart();
  const { placeOrder } = useOrders();
  const { toast } = useToast();

  const provider = providers.find((p) => p.id === providerId);
  const cartItems = useMemo(
    () => items.filter((i) => i.food.providerId === providerId),
    [items, providerId]
  );

  const [name, setName] = useState("Meet Patel");
  const [phone, setPhone] = useState("9876543210");
  const [addressId, setAddressId] = useState(savedAddresses[0].id);
  const [newAddress, setNewAddress] = useState({ line1: "", city: "Ahmedabad", pincode: "" });
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [date, setDate] = useState(toISODate(new Date()));
  const [time, setTime] = useState(timeSlots[2]);
  const [payment, setPayment] = useState("upi");
  const [placing, setPlacing] = useState(false);

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return toISODate(d);
  });

  const subtotal = cartItems.reduce((s, i) => s + i.food.price * i.quantity, 0);
  const itemCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const deliveryFee = fulfillment === "delivery" && provider ? provider.deliveryFee : 0;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + deliveryFee + tax;
  const address = useNewAddress
    ? { ...savedAddresses[0], ...newAddress, id: "new" }
    : savedAddresses.find((a) => a.id === addressId) ?? savedAddresses[0];

  if (!provider || cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-zinc-900">Nothing to check out</h1>
        <p className="mt-2 text-sm text-zinc-500">Your cart for this provider is empty.</p>
        <Link href="/cart" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
          Back to cart
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = () => {
    if (!name.trim() || !phone.trim()) {
      toast("Please enter your name and phone number", "error");
      return;
    }
    if (fulfillment === "delivery" && !useNewAddress && !address.line1) {
      toast("Please select a delivery address", "error");
      return;
    }
    setPlacing(true);
    setTimeout(() => {
      const order = placeOrder({
        providerId: provider.id,
        providerName: provider.name,
        providerSlug: provider.slug,
        providerImage: provider.coverImage,
        items: cartItems.map((i) => ({
          foodId: i.food.id,
          name: i.food.name,
          price: i.food.price,
          quantity: i.quantity,
          image: i.food.image,
        })),
        subtotal,
        deliveryFee,
        tax,
        total,
        fulfillment,
        address: fulfillment === "delivery" ? address : undefined,
        scheduledDate: date,
        scheduledTime: time,
        paymentMethod: paymentMethods.find((p) => p.id === payment)?.label ?? "UPI",
      });
      clearProvider(provider.id);
      toast("Order placed successfully!");
      router.push(`/order-success?order=${order.id}`);
    }, 900);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {itemCount} item{itemCount === 1 ? "" : "s"} from {provider.name}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Left: form */}
        <div className="space-y-6">
          {/* Contact */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
              <User className="h-4 w-4 text-brand-500" /> Contact details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
              </div>
            </div>
          </Card>

          {/* Fulfillment */}
          <Card className="p-5">
            <h2 className="font-semibold text-zinc-900">How would you like your order?</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(
                [
                  { value: "delivery", label: "Home delivery", icon: Bike, desc: provider.deliveryMode !== "pickup" ? `In ${provider.deliveryTimeMinutes} min · ${formatINR(provider.deliveryFee)} fee` : "Not available" },
                  { value: "pickup", label: "Pickup", icon: Store, desc: provider.deliveryMode !== "delivery" ? `Ready in ~${provider.deliveryTimeMinutes} min` : "Not available" },
                ] as const
              ).map((opt) => {
                const available = opt.value === "delivery" ? provider.deliveryMode !== "pickup" : provider.deliveryMode !== "delivery";
                const selected = fulfillment === opt.value;
                return (
                  <button
                    key={opt.value}
                    disabled={!available}
                    onClick={() => available && setFulfillment(opt.value)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                      selected
                        ? "border-brand-500 bg-brand-50"
                        : available
                          ? "border-border hover:border-zinc-300"
                          : "border-border opacity-50"
                    )}
                  >
                    <opt.icon className={cn("mt-0.5 h-5 w-5", selected ? "text-brand-600" : "text-zinc-400")} />
                    <span>
                      <span className={cn("block text-sm font-semibold", selected ? "text-brand-700" : "text-zinc-800")}>
                        {opt.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">{opt.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Address (delivery only) */}
          {fulfillment === "delivery" && (
            <Card className="p-5">
              <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
                <MapPin className="h-4 w-4 text-brand-500" /> Delivery address
              </h2>
              <div className="mt-4 space-y-2">
                {savedAddresses.map((a) => (
                  <label
                    key={a.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm",
                      !useNewAddress && addressId === a.id
                        ? "border-brand-500 bg-brand-50"
                        : "border-border hover:border-zinc-300"
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={!useNewAddress && addressId === a.id}
                      onChange={() => { setUseNewAddress(false); setAddressId(a.id); }}
                      className="mt-1 accent-brand-500"
                    />
                    <span>
                      <span className="block font-semibold text-zinc-900">{a.label}</span>
                      <span className="text-zinc-600">
                        {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.pincode}
                      </span>
                    </span>
                  </label>
                ))}
                <label
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm",
                    useNewAddress ? "border-brand-500 bg-brand-50" : "border-border hover:border-zinc-300"
                  )}
                >
                  <input
                    type="radio"
                    name="address"
                    checked={useNewAddress}
                    onChange={() => setUseNewAddress(true)}
                    className="mt-1 accent-brand-500"
                  />
                  <span className="font-semibold text-zinc-900">Add new address</span>
                </label>
              </div>
              {useNewAddress && (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Input
                    placeholder="Flat / building / street"
                    value={newAddress.line1}
                    onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                    className="sm:col-span-2"
                  />
                  <Input
                    placeholder="Pincode"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                  />
                </div>
              )}
            </Card>
          )}
          {fulfillment === "pickup" && (
            <Card className="flex items-start gap-3 p-4">
              <Store className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <p className="text-sm text-zinc-600">
                Pickup from <span className="font-semibold">{provider.name}</span>, {provider.location}.
                Please bring your order ID. Ready in ~{provider.deliveryTimeMinutes} min.
              </p>
            </Card>
          )}

          {/* Schedule */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
              <CalendarDays className="h-4 w-4 text-brand-500" /> Schedule your order
            </h2>
            <div className="mt-4">
              <Label>Date</Label>
              <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {dates.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDate(d)}
                    className={cn(
                      "shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                      date === d ? "border-brand-500 bg-brand-50 text-brand-700" : "border-border text-zinc-600 hover:border-zinc-300"
                    )}
                  >
                    {formatDayLabel(d)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="time">Time slot</Label>
              <Select id="time" value={time} onChange={(e) => setTime(e.target.value)} className="sm:w-48">
                {timeSlots.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
            </div>
          </Card>

          {/* Payment */}
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
              <Lock className="h-4 w-4 text-brand-500" /> Payment method
              <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">MOCK</span>
            </h2>
            <div className="mt-4 space-y-2">
              {paymentMethods.map((pm) => (
                <label
                  key={pm.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-3",
                    payment === pm.id ? "border-brand-500 bg-brand-50" : "border-border hover:border-zinc-300"
                  )}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === pm.id}
                    onChange={() => setPayment(pm.id)}
                    className="accent-brand-500"
                  />
                  <pm.icon className="h-5 w-5 text-zinc-500" />
                  <span>
                    <span className="block text-sm font-semibold text-zinc-900">{pm.label}</span>
                    <span className="block text-xs text-zinc-500">{pm.desc}</span>
                  </span>
                </label>
              ))}
            </div>
            {payment !== "cod" && (
              <p className="mt-3 text-xs text-zinc-400">
                This is a demo checkout — no real payment will be processed.
              </p>
            )}
          </Card>
        </div>

        {/* Right: summary */}
        <div>
          <Card className="sticky top-24 p-5">
            <h2 className="font-semibold text-zinc-900">Order summary</h2>
            <div className="mt-3 flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <FoodImage src={provider.coverImage} alt={provider.name} width={44} height={44} className="h-11 w-11 rounded-lg" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900">{provider.name}</p>
                <p className="text-xs text-zinc-500">{provider.location}</p>
              </div>
            </div>
            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
              {cartItems.map((i) => (
                <div key={`${i.food.id}-${i.mealType}-${i.date}`} className="flex gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                    <FoodImage src={i.food.image} alt={i.food.name} fill sizes="48px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">{i.food.name}</p>
                    <p className="text-xs text-zinc-500">
                      {i.mealType === "lunch" ? "Lunch" : "Dinner"} · {formatDayLabel(i.date)} · Qty {i.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-zinc-900">{formatINR(i.food.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-sm">
              <div className="flex justify-between text-zinc-600"><span>Item total</span><span>{formatINR(subtotal)}</span></div>
              <div className="flex justify-between text-zinc-600">
                <span>{fulfillment === "delivery" ? "Delivery fee" : "Pickup"}</span>
                <span>{deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-zinc-600"><span>Taxes & charges</span><span>{formatINR(tax)}</span></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-zinc-900">
                <span>Total</span><span>{formatINR(total)}</span>
              </div>
            </div>
            <Button size="lg" className="mt-5 w-full" onClick={handlePlaceOrder} disabled={placing}>
              {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {placing ? "Placing order..." : `Place order · ${formatINR(total)}`}
            </Button>
            <p className="mt-2 text-center text-xs text-zinc-400">
              By placing this order you agree to our terms of service.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutInner />
    </Suspense>
  );
}
