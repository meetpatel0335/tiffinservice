"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Phone, Search, Users } from "lucide-react";
import { providerCustomersSeed } from "@/lib/provider/mock-data";
import { PageHeader } from "@/components/provider/shared";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR } from "@/lib/utils";

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "subscribers" | "repeat">("all");

  const filtered = useMemo(() => {
    return providerCustomersSeed.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        c.area.toLowerCase().includes(search.toLowerCase());
      const matchFilter =
        filter === "all" ||
        (filter === "subscribers" ? c.activeSubscriptions > 0 : c.totalOrders >= 10);
      return matchSearch && matchFilter;
    });
  }, [search, filter]);

  const totalSpent = providerCustomersSeed.reduce((s, c) => s + c.totalSpent, 0);
  const totalOrders = providerCustomersSeed.reduce((s, c) => s + c.totalOrders, 0);

  return (
    <div>
      <PageHeader title="Customers" subtitle="People who order from your kitchen" />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <Card className="p-4"><p className="text-xs text-zinc-500">Total customers</p><p className="text-xl font-bold text-zinc-900">{providerCustomersSeed.length}</p></Card>
        <Card className="p-4"><p className="text-xs text-zinc-500">Total orders</p><p className="text-xl font-bold text-zinc-900">{totalOrders}</p></Card>
        <Card className="p-4"><p className="text-xs text-zinc-500">Lifetime revenue</p><p className="text-xl font-bold text-zinc-900">{formatINR(totalSpent)}</p></Card>
      </div>

      <Card className="mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search name, phone or area..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="sm:w-44">
          <option value="all">All customers</option>
          <option value="subscribers">Subscribers</option>
          <option value="repeat">Repeat customers</option>
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users className="h-10 w-10" />} title="No customers found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <Link key={c.id} href={`/provider/customers/${c.id}`}>
              <Card className="h-full p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start gap-3">
                  <Avatar name={c.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-zinc-900">{c.name}</p>
                    <p className="flex items-center gap-1 text-xs text-zinc-500"><Phone className="h-3 w-3" /> {c.phone}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">{c.area}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge className="bg-muted text-zinc-600">{c.totalOrders} orders</Badge>
                  <Badge className="bg-emerald-50 text-emerald-700">{formatINR(c.totalSpent)}</Badge>
                  {c.activeSubscriptions > 0 && <Badge className="bg-brand-50 text-brand-700">Subscriber</Badge>}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
