"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge, Table, Td } from "@/components/admin/shared";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { formatINR, formatDayLabel, cn } from "@/lib/utils";
import type { AccountStatus } from "@/types/admin";

const PAGE_SIZE = 8;
const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "spent", label: "Highest spender" },
  { value: "orders", label: "Most orders" },
] as const;

export default function AdminCustomersPage() {
  const { customers, setCustomerStatus } = useAdminStore();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | AccountStatus>("all");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["value"]>("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = customers.filter((c) => {
      const matchSearch = !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q) || c.area.toLowerCase().includes(q);
      const matchStatus = status === "all" || c.status === status;
      return matchSearch && matchStatus;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case "oldest": return a.registeredAt.localeCompare(b.registeredAt);
        case "spent": return b.totalSpent - a.totalSpent;
        case "orders": return b.totalOrders - a.totalOrders;
        default: return b.registeredAt.localeCompare(a.registeredAt);
      }
    });
  }, [customers, search, status, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleStatus = (id: string, current: AccountStatus) => {
    const next = current === "active" ? "deactivated" : "active";
    setCustomerStatus(id, next);
    toast(`Customer ${next === "active" ? "activated" : "deactivated"}`, next === "active" ? "success" : "info");
  };

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${customers.length} registered customers`} />

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input className="pl-9" placeholder="Search name, email, phone or area..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }} className="sm:w-40">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
          <option value="suspended">Suspended</option>
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="sm:w-44">
          {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Card>

      <Card>
        {paged.length === 0 ? (
          <EmptyState icon={<Users className="h-10 w-10" />} title="No customers found" description="Try adjusting your search or filters." />
        ) : (
          <Table head={["Customer", "Contact", "Area", "Orders", "Spent", "Status", "Joined", ""]}>
            {paged.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-muted/40">
                <Td>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={c.name} size="sm" />
                    <div>
                      <Link href={`/admin/customers/${c.id}`} className="font-medium text-zinc-900 hover:text-brand-600">{c.name}</Link>
                      <p className="text-xs text-zinc-400">{c.email}</p>
                    </div>
                  </div>
                </Td>
                <Td className="text-zinc-500">{c.phone}</Td>
                <Td>{c.area}</Td>
                <Td className="font-medium">{c.totalOrders}</Td>
                <Td className="font-medium">{formatINR(c.totalSpent)}</Td>
                <Td><AdminStatusBadge status={c.status} /></Td>
                <Td className="text-zinc-500">{formatDayLabel(c.registeredAt)}</Td>
                <Td>
                  <Button
                    size="sm"
                    variant={c.status === "active" ? "outline" : "primary"}
                    className={cn(c.status !== "active" && "bg-emerald-600 hover:bg-emerald-700")}
                    onClick={() => toggleStatus(c.id, c.status)}
                  >
                    {c.status === "active" ? "Deactivate" : "Activate"}
                  </Button>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-zinc-500">Page {page} of {totalPages} · {filtered.length} results</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
