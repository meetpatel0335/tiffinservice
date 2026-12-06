"use client";

import { useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/provider/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function ProviderLocationPage() {
  const { profile, updateProfile } = useProviderStore();
  const { toast } = useToast();
  const [form, setForm] = useState({
    address: profile.address,
    city: profile.city,
    state: profile.state,
    pincode: profile.pincode,
  });

  return (
    <div>
      <PageHeader title="Business location" subtitle="Where your kitchen is based — customers see approximate area only" />

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Address details</h2>
          <div className="space-y-4">
            <div>
              <Label>Street address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Flat, building, street, landmark" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>City</Label>
                <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div>
                <Label>State</Label>
                <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
              <div>
                <Label>Pincode</Label>
                <Input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} inputMode="numeric" />
              </div>
            </div>
            <Button
              onClick={() => {
                updateProfile(form);
                toast("Location saved");
              }}
            >
              Save location
            </Button>
          </div>
        </Card>

        {/* Map preview placeholder */}
        <Card className="overflow-hidden">
          <div className="relative flex h-64 flex-col items-center justify-center bg-muted/60">
            {/* Stylized map placeholder */}
            <svg viewBox="0 0 400 240" className="absolute inset-0 h-full w-full opacity-60">
              <rect width="400" height="240" fill="#f0ebe3" />
              {[40, 90, 140, 190, 240, 290, 340].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="240" stroke="#e2d9cd" strokeWidth="6" />)}
              {[30, 70, 110, 150, 190, 230].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#e2d9cd" strokeWidth="6" />)}
              <path d="M0,180 C80,140 160,200 240,160 S360,120 400,150" stroke="#f6c6ab" strokeWidth="8" fill="none" />
              <circle cx="250" cy="140" r="10" fill="#e14e1f" />
              <circle cx="250" cy="140" r="18" fill="#e14e1f" opacity="0.25" />
            </svg>
            <div className="relative flex flex-col items-center rounded-xl bg-white/95 px-4 py-3 text-center shadow">
              <MapPin className="h-6 w-6 text-brand-500" />
              <p className="mt-1 text-sm font-semibold text-zinc-900">{profile.businessName}</p>
              <p className="text-xs text-zinc-500">{form.address}, {form.city} {form.pincode}</p>
            </div>
            <Button size="sm" variant="outline" className="absolute bottom-3 right-3 bg-white">
              <Navigation className="h-3.5 w-3.5" /> Get directions
            </Button>
          </div>
          <div className="p-4 text-xs text-zinc-500">
            <p>Map preview is a placeholder — integrate Google Maps for live location.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
