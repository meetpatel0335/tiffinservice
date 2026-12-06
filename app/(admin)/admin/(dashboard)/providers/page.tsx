"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Star, Store } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { AdminProvider } from "@/types/admin";

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "rating", label: "Highest rated" },
  { value: "orders", label: "Most orders" },
  { value: "earnings", label: "Highest earnings" },
] as const;

export default function AdminProvidersPage() {
  const { providers, setProviderStatus } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AdminProvider["status"]>("all");
  const [verification, setVerification] = useState<"all" | AdminProvider["verification"]>("all");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["value"]>("newest");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = providers.filter((p) => {
      const matchSearch = !q || p.businessName.toLowerCase().includes(q) || p.ownerName.toLowerCase().includes(q) || p.area.toLowerCase().includes(q) || p.email.toLowerCase().includes(q);
      const matchStatus = status === "all" || p.status === status;
      const matchVer = verification === "all" || p.verification === verification;
      return matchSearch && matchStatus && matchVer;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case "oldest": return a.registeredAt.localeCompare(b.registeredAt);
        case "rating": return b.rating - a.rating;
        case "orders": return b.totalOrders - a.totalOrders;
        case "earnings": return b.totalEarnings - a.totalEarnings;
        default: return b.registeredAt.localeCompare(a.registeredAt);
      }
    });
  }, [providers, search, status, verification, sort]);

  const toggleStatus = (p: AdminProvider) => {
    const next = p.status === "approved" ? "suspended" : "approved";
    setProviderStatus(p.id, next);
    toast(`${p.businessName} ${next === "approved" ? "activated" : "suspended"}`, "success");
  };

  return (
    <div>
      <PageHeader title="Providers" subtitle={`${providers.length} registered providers`} />

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search providers..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="sm:w-40">
          <option value="all">All statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </Select>
        <Select value={verification} onChange={(e) => setVerification(e.target.value as typeof verification)} className="sm:w-44">
          <option value="all">All verification</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="unsubmitted">Unsubmitted</option>
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="sm:w-44">
          {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Store className="h-10 w-10" />} title="No providers found" description="Try adjusting your filters." />
        ) : (
          <Table head={["Provider", "Contact", "Area", "Verification", "Rating", "Orders", "Earnings", "Status", ""]}>
            {filtered.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <div className="flex items-center gap-3">
                    <FoodImage src={p.coverImage} alt={p.businessName} width={40} height={40} className="h-10 w-10 rounded-lg" />
                    <div>
                      <Link href={`/admin/providers/${p.id}`} className="font-medium text-zinc-900 hover:text-brand-600">{p.businessName}</Link>
                      <p className="text-xs text-zinc-400">{p.ownerName} · {formatDayLabel(p.registeredAt)}</p>
                    </div>
                  </div>
                </Td>
                <Td className="text-zinc-500">
                  <p>{p.phone}</p>
                  <p className="text-xs text-zinc-400">{p.email}</p>
                </Td>
                <Td>{p.area}</Td>
                <Td><AdminStatusBadge status={p.verification} /></Td>
                <Td>
                  <span className="flex items-center gap-1 font-medium">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {p.rating.toFixed(1)}
                  </span>
                </Td>
                <Td className="font-medium">{p.totalOrders}</Td>
                <Td className="font-medium">{formatINR(p.totalEarnings)}</Td>
                <Td><AdminStatusBadge status={p.status} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Link href={`/admin/providers/${p.id}`} className="text-xs font-medium text-brand-600 hover:underline">View</Link>
                    {p.status === "approved" || p.status === "suspended" ? (
                      <Button size="sm" variant="outline" className={cn("h-7 px-2 text-xs", p.status === "suspended" && "border-emerald-200 text-emerald-600 hover:bg-emerald-50")} onClick={() => toggleStatus(p)}>
                        {p.status === "approved" ? "Suspend" : "Activate"}
                      </Button>
                    ) : null}
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
