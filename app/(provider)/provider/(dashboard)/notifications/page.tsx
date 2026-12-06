"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, ClipboardList, CreditCard, MessageSquare, RefreshCcw, UtensilsCrossed } from "lucide-react";
import { useProviderStore } from "@/lib/provider/store";
import { PageHeader } from "@/components/provider/shared";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";
import type { ProviderNotificationType } from "@/types/provider";

const typeIcons: Record<ProviderNotificationType, typeof Bell> = {
  order: ClipboardList,
  subscription: RefreshCcw,
  payment: CreditCard,
  review: MessageSquare,
  system: UtensilsCrossed,
};

const typeColors: Record<ProviderNotificationType, string> = {
  order: "bg-blue-50 text-blue-600",
  subscription: "bg-brand-50 text-brand-600",
  payment: "bg-emerald-50 text-emerald-600",
  review: "bg-amber-50 text-amber-600",
  system: "bg-violet-50 text-violet-600",
};

const tabs: { key: "all" | "unread" | ProviderNotificationType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "order", label: "Orders" },
  { key: "subscription", label: "Subscriptions" },
  { key: "payment", label: "Payments" },
  { key: "review", label: "Reviews" },
  { key: "system", label: "System" },
];

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useProviderStore();
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("all");

  const filtered = useMemo(
    () =>
      notifications.filter((n) => {
        if (tab === "all") return true;
        if (tab === "unread") return !n.read;
        return n.type === tab;
      }),
    [notifications, tab]
  );

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : "You're all caught up"}
        actions={
          unread > 0 ? (
            <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Button>
          ) : undefined
        }
      />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                tab === t.key ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState icon={<Bell className="h-10 w-10" />} title="No notifications" description="New orders, payments and reviews will show up here." />
      ) : (
        <Card className="divide-y divide-border">
          {filtered.map((n) => {
            const Icon = typeIcons[n.type];
            const inner = (
              <div className={cn("flex items-start gap-3 p-4 transition-colors", !n.read && "bg-brand-50/40")}>
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", typeColors[n.type])}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={cn("text-sm", n.read ? "font-medium text-zinc-700" : "font-semibold text-zinc-900")}>{n.title}</p>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500">{n.body}</p>
                  <p className="mt-1 text-xs text-zinc-400">{formatDayLabel(n.createdAt)}</p>
                </div>
              </div>
            );
            return n.link ? (
              <Link key={n.id} href={n.link} onClick={() => markNotificationRead(n.id)}>{inner}</Link>
            ) : (
              <button key={n.id} className="block w-full text-left" onClick={() => markNotificationRead(n.id)}>{inner}</button>
            );
          })}
        </Card>
      )}
    </div>
  );
}
