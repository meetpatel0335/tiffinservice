"use client";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
  BarChart,
  LineChart,
  PageHeader,
  StatCard,
  Table,
  Td,
  Toggle,
} from "@/components/provider/shared";

export {
  BarChart,
  LineChart,
  PageHeader,
  StatCard,
  Table,
  Td,
  Toggle,
};

const statusColors: Record<string, string> = {
  // orders
  placed: "bg-blue-50 text-blue-700",
  confirmed: "bg-indigo-50 text-indigo-700",
  preparing: "bg-amber-50 text-amber-700",
  ready: "bg-emerald-50 text-emerald-700",
  out_for_delivery: "bg-brand-50 text-brand-700",
  delivered: "bg-zinc-100 text-zinc-600",
  cancelled: "bg-red-50 text-red-600",
  refunded: "bg-violet-50 text-violet-700",
  // accounts
  active: "bg-emerald-50 text-emerald-700",
  deactivated: "bg-zinc-100 text-zinc-500",
  suspended: "bg-red-50 text-red-600",
  // providers / verification
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
  verified: "bg-emerald-50 text-emerald-700",
  unsubmitted: "bg-zinc-100 text-zinc-500",
  info_requested: "bg-blue-50 text-blue-700",
  // payments / payouts
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-600",
  processing: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  // reviews / complaints / offers / notifications / content
  visible: "bg-emerald-50 text-emerald-700",
  hidden: "bg-zinc-100 text-zinc-500",
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
  scheduled: "bg-violet-50 text-violet-700",
  sent: "bg-emerald-50 text-emerald-700",
  draft: "bg-zinc-100 text-zinc-500",
  published: "bg-emerald-50 text-emerald-700",
  paused: "bg-amber-50 text-amber-700",
  expired: "bg-zinc-100 text-zinc-500",
  low: "bg-zinc-100 text-zinc-500",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-red-50 text-red-600",
  order_quality: "bg-blue-50 text-blue-700",
  late_delivery: "bg-amber-50 text-amber-700",
  payment: "bg-violet-50 text-violet-700",
  behavior: "bg-rose-50 text-rose-700",
  other: "bg-zinc-100 text-zinc-500",
  order: "bg-blue-50 text-blue-700",
  subscription: "bg-brand-50 text-brand-700",
  customer: "bg-emerald-50 text-emerald-700",
  provider: "bg-indigo-50 text-indigo-700",
  announcement: "bg-brand-50 text-brand-700",
  system: "bg-violet-50 text-violet-700",
  super_admin: "bg-zinc-900 text-white",
  admin: "bg-blue-50 text-blue-700",
  support: "bg-emerald-50 text-emerald-700",
  finance: "bg-violet-50 text-violet-700",
};

const statusLabels: Record<string, string> = {
  out_for_delivery: "Out for delivery",
  in_progress: "In progress",
  info_requested: "Info requested",
  super_admin: "Super Admin",
  late_delivery: "Late delivery",
  order_quality: "Order quality",
};

export function AdminStatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        statusColors[status] ?? "bg-zinc-100 text-zinc-600",
        className
      )}
    >
      {statusLabels[status] ?? status.replace(/_/g, " ")}
    </span>
  );
}

export function AdminCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <Card className={className}>{children}</Card>;
}
