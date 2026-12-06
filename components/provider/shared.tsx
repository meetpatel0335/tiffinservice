"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  href,
  accent = "brand",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  href?: string;
  accent?: "brand" | "emerald" | "amber" | "blue" | "violet";
}) {
  const accents: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
  };
  const inner = (
    <Card className={cn("flex items-center gap-4 p-4", href && "transition-shadow hover:shadow-md")}>
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", accents[accent])}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-zinc-500">{label}</p>
        <p className="truncate text-xl font-bold text-zinc-900">{value}</p>
        {sub && <p className="truncate text-xs text-zinc-400">{sub}</p>}
      </div>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

const statusColors: Record<string, string> = {
  // order statuses
  new: "bg-blue-50 text-blue-700",
  accepted: "bg-indigo-50 text-indigo-700",
  rejected: "bg-red-50 text-red-600",
  preparing: "bg-amber-50 text-amber-700",
  ready: "bg-emerald-50 text-emerald-700",
  out_for_delivery: "bg-brand-50 text-brand-700",
  delivered: "bg-zinc-100 text-zinc-600",
  cancelled: "bg-red-50 text-red-600",
  // subscription statuses
  active: "bg-emerald-50 text-emerald-700",
  paused: "bg-amber-50 text-amber-700",
  expired: "bg-zinc-100 text-zinc-500",
  pending: "bg-blue-50 text-blue-700",
  // payment statuses
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-600",
  refunded: "bg-violet-50 text-violet-700",
  processing: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  // generic
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
  scheduled: "bg-violet-50 text-violet-700",
  verified: "bg-emerald-50 text-emerald-700",
  unsubmitted: "bg-zinc-100 text-zinc-500",
};

const statusLabels: Record<string, string> = {
  out_for_delivery: "Out for delivery",
  in_progress: "In progress",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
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

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-white px-4 py-3 text-left transition-colors",
        disabled ? "opacity-50" : "hover:border-zinc-300"
      )}
    >
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-medium text-zinc-800">{label}</span>}
          {description && <span className="block text-xs text-zinc-500">{description}</span>}
        </span>
      )}
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-brand-500" : "bg-zinc-300"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

/* ---------------------------------- charts ------------------------------------ */

export function BarChart({
  data,
  height = 180,
  formatValue,
}: {
  data: { label: string; value: number }[];
  height?: number;
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[10px] font-medium text-zinc-500">
              {formatValue ? formatValue(d.value) : d.value}
            </span>
            <div
              className="w-full rounded-t-md bg-brand-400/80 transition-all hover:bg-brand-500"
              style={{ height: `${Math.max(4, (d.value / max) * (height - 40))}px` }}
              title={`${d.label}: ${d.value}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-2">
        {data.map((d, i) => (
          <span key={i} className="flex-1 text-center text-[10px] text-zinc-400">{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function LineChart({
  data,
  height = 180,
  formatValue,
}: {
  data: { label: string; value: number }[];
  height?: number;
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const range = max - min || 1;
  const w = 100;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = height - 24 - ((d.value - min) / range) * (height - 44);
    return `${x},${y}`;
  });
  const areaPoints = `0,${height - 24} ${points.join(" ")} ${w},${height - 24}`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
        <polygon points={areaPoints} fill="rgba(225,78,31,0.08)" />
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="#e14e1f"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        {data.map((d, i) => {
          const [x, y] = points[i].split(",").map(Number);
          return <circle key={i} cx={x} cy={y} r="1.6" fill="#e14e1f" />;
        })}
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
        {data.map((d, i) => (
          <span key={i} className="flex-1 text-center">
            {d.label}
            {formatValue && <span className="block text-zinc-300">{formatValue(d.value)}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- data table ---------------------------------- */

export function Table({
  head,
  children,
  empty,
}: {
  head: string[];
  children: ReactNode;
  empty?: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 first:pl-5 last:pr-5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
      {empty}
    </div>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3 align-middle text-zinc-700 first:pl-5 last:pr-5", className)}>{children}</td>;
}
