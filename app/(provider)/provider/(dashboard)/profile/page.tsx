"use client";

import { useState } from "react";
import { BadgeCheck, Camera, Store } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { useToast } from "@/lib/store";
import { PageHeader } from "@/components/provider/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const businessTypes: Record<string, string> = {
  home_kitchen: "Home Kitchen",
  cloud_kitchen: "Cloud Kitchen",
  restaurant: "Restaurant",
  caterer: "Caterer",
};

export default function ProviderProfilePage() {
  const { profile, updateProfile } = useProviderStore();
  const { toast } = useToast();
  const [form, setForm] = useState({
    businessName: profile.businessName,
    ownerName: profile.ownerName,
    email: profile.email,
    phone: profile.phone,
    businessType: profile.businessType,
    description: profile.description,
    categories: profile.foodCategories.join(", "),
    cuisines: profile.cuisines.join(", "),
  });

  const save = () => {
    updateProfile({
      businessName: form.businessName,
      ownerName: form.ownerName,
      email: form.email,
      phone: form.phone,
      businessType: form.businessType as typeof profile.businessType,
      description: form.description,
      foodCategories: form.categories.split(",").map((s) => s.trim()).filter(Boolean),
      cuisines: form.cuisines.split(",").map((s) => s.trim()).filter(Boolean),
    });
    toast("Profile updated");
  };

  return (
    <div>
      <PageHeader
        title="Business profile"
        subtitle="This information is shown to customers on your provider page"
        actions={
          profile.isVerified ? (
            <Badge className="bg-emerald-50 px-3 py-1 text-emerald-700">
              <BadgeCheck className="mr-1 h-3.5 w-3.5" /> Verified
            </Badge>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold text-zinc-900">Business details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Business name</Label>
                <Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
              </div>
              <div>
                <Label>Owner name</Label>
                <Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <Label>Business type</Label>
                <Select value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value as typeof form.businessType })}>
                  {Object.entries(businessTypes).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Select>
              </div>
              <div>
                <Label>Food categories (comma separated)</Label>
                <Input value={form.categories} onChange={(e) => setForm({ ...form, categories: e.target.value })} placeholder="Gujarati, Jain" />
              </div>
              <div className="sm:col-span-2">
                <Label>Cuisine types (comma separated)</Label>
                <Input value={form.cuisines} onChange={(e) => setForm({ ...form, cuisines: e.target.value })} placeholder="Gujarati, Rajasthani" />
              </div>
              <div className="sm:col-span-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                />
                <p className="mt-1 text-xs text-zinc-400">{form.description.length}/500 characters</p>
              </div>
            </div>
            <Button className="mt-5" onClick={save}>Save changes</Button>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Logo / cover */}
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Business images</h2>
            <div className="space-y-3">
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-500">Cover photo</p>
                <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-border">
                  <FoodImage src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80" alt="Cover" fill />
                  <button className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow hover:bg-white">
                    <Camera className="h-3.5 w-3.5" /> Change
                  </button>
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-500">Logo</p>
                <div className="flex items-center gap-3">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                    <Store className="h-7 w-7" />
                  </span>
                  <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-muted">
                    <Camera className="h-3.5 w-3.5" /> Upload logo
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Stats */}
          <Card className="p-5">
            <h2 className="mb-3 font-semibold text-zinc-900">Profile strength</h2>
            <div className="space-y-2">
              {[
                { label: "Business description", done: form.description.length > 20 },
                { label: "Cover photo", done: true },
                { label: "Logo", done: false },
                { label: "Menu items (10+)", done: true },
                { label: "Verified badge", done: profile.isVerified },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <span className={cn(item.done ? "text-zinc-700" : "text-zinc-400")}>{item.label}</span>
                  <span className={cn("h-2 w-2 rounded-full", item.done ? "bg-emerald-500" : "bg-zinc-200")} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
