"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardList, Search } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";

const statusTabs = [
  { key: "all", label: "All" },
  { key: "placed", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
] as const;

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest value" },
  { value: "lowest", label: "Lowest value" },
] as const;

export default function AdminOrdersPage() {
  const { orders } = useAdminStore();
  const [tab, setTab] = useState<(typeof statusTabs)[number]["key"]>("all");
  const [search, setSearch] = useState("");
  const [fulfillment, setFulfillment] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["value"]>("newest");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orders.filter((o) => {
      const matchTab = tab === "all" || o.status === tab;
      const matchSearch = !q || o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.providerName.toLowerCase().includes(q);
      const matchF = fulfillment === "all" || o.fulfillment === fulfillment;
      const matchP = paymentStatus === "all" || o.paymentStatus === paymentStatus;
      return matchTab && matchSearch && matchF && matchP;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case "oldest": return a.orderDate.localeCompare(b.orderDate);
        case "highest": return b.total - a.total;
        case "lowest": return a.total - b.total;
        default: return b.orderDate.localeCompare(a.orderDate);
      }
    });
  }, [orders, tab, search, fulfillment, paymentStatus, sort]);

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${orders.length} marketplace orders`} />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {statusTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                tab === t.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 text-[10px]", tab === t.key ? "bg-white/20" : "bg-muted")}>
                {counts[t.key] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search order #, customer or provider..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)} className="sm:w-40">
          <option value="all">All types</option>
          <option value="delivery">Delivery</option>
          <option value="pickup">Pickup</option>
        </Select>
        <Select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className="sm:w-40">
          <option value="all">All payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="sm:w-40">
          {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<ClipboardList className="h-10 w-10" />} title="No orders" description="Orders matching your filters will appear here." />
        ) : (
          <Table head={["Order", "Customer", "Provider", "Date", "Amount", "Commission", "Type", "Payment", "Status"]}>
            {filtered.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-muted/40">
                <Td className="font-mono text-xs">
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand-600 hover:underline">{o.orderNumber}</Link>
                  <p className="text-[10px] text-zinc-400">{formatDayLabel(o.orderDate)}</p>
                </Td>
                <Td className="font-medium text-zinc-800">{o.customerName}</Td>
                <Td className="max-w-36 truncate text-zinc-500">{o.providerName}</Td>
                <Td className="text-zinc-500">{formatDayLabel(o.scheduledDate)}</Td>
                <Td className="font-medium">{formatINR(o.total)}</Td>
                <Td className="text-zinc-500">{formatINR(o.commission)}</Td>
                <Td><Badge className={cn("capitalize", o.fulfillment === "delivery" ? "bg-blue-50 text-blue-700" : "bg-violet-50 text-violet-700")}>{o.fulfillment}</Badge></Td>
                <Td><AdminStatusBadge status={o.paymentStatus} /></Td>
                <Td><AdminStatusBadge status={o.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
