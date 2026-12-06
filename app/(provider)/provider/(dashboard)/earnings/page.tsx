"use client";

import { useMemo } from "react";
import { IndianRupee, Landmark, Wallet } from "lucide-react";
import { payoutsSeed, providerPaymentsSeed, monthlyRevenueSeed } from "@/lib/provider/mock-data";
import { PageHeader, StatCard, StatusBadge, Table, Td, LineChart } from "@/components/provider/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/lib/store";
import { formatINR, formatDayLabel } from "@/lib/utils";

const COMMISSION_RATE = 0.15; // 15% platform commission

export default function EarningsPage() {
  const { toast } = useToast();

  const gross = useMemo(() => providerPaymentsSeed.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0), []);
  const commission = Math.round(gross * COMMISSION_RATE);
  const net = gross - commission;
  const pendingPayout = payoutsSeed.find((p) => p.status === "processing");
  const completedPayouts = payoutsSeed.filter((p) => p.status === "completed");

  return (
    <div>
      <PageHeader
        title="Earnings & payouts"
        subtitle="Your revenue, commission and payout history"
        actions={
          <Button size="sm" onClick={() => toast("Payout request submitted — arrives in 2-3 business days", "success")}>
            <IndianRupee className="h-4 w-4" /> Request payout
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Available balance" value={formatINR(net - (pendingPayout?.amount ?? 0))} sub="Ready for payout" accent="emerald" />
        <StatCard icon={Landmark} label="Pending payout" value={formatINR(pendingPayout?.amount ?? 0)} sub={pendingPayout ? `Processing · ${pendingPayout.period}` : "Nothing pending"} accent="amber" />
        <StatCard icon={IndianRupee} label="Total earned" value={formatINR(gross)} sub="All time (mock)" accent="brand" />
        <StatCard icon={IndianRupee} label="Commission paid" value={formatINR(commission)} sub={`${Math.round(COMMISSION_RATE * 100)}% platform fee`} accent="violet" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-zinc-900">Monthly revenue</h2>
          <LineChart data={monthlyRevenueSeed} formatValue={(v) => `₹${(v / 1000).toFixed(0)}k`} />
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold text-zinc-900">Payout details</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-500">Gross earnings</dt><dd className="font-medium text-zinc-800">{formatINR(gross)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Commission (15%)</dt><dd className="font-medium text-red-600">−{formatINR(commission)}</dd></div>
            <div className="flex justify-between border-t border-border pt-3"><dt className="font-semibold text-zinc-900">Net earnings</dt><dd className="font-bold text-emerald-600">{formatINR(net)}</dd></div>
          </dl>
          <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-zinc-500">
            Payouts are processed monthly to your registered bank account. Minimum payout: ₹1,000.
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-zinc-900">Payout history</h2>
        </div>
        <Table head={["Payout ID", "Period", "Amount", "Method", "Status", "Date"]}>
          {payoutsSeed.map((p) => (
            <tr key={p.id} className="transition-colors hover:bg-muted/40">
              <Td className="font-mono text-xs">{p.id.toUpperCase()}</Td>
              <Td>{p.period}</Td>
              <Td className="font-medium text-zinc-800">{formatINR(p.amount)}</Td>
              <Td className="text-zinc-500">{p.method}</Td>
              <Td><StatusBadge status={p.status} /></Td>
              <Td className="text-zinc-500">{formatDayLabel(p.date)}</Td>
            </tr>
          ))}
          {completedPayouts.length > 0 && (
            <tr>
              <td colSpan={6} className="bg-muted/30 px-4 py-3 text-center text-xs font-medium text-zinc-500 first:pl-5 last:pr-5">
                {completedPayouts.length} completed payout{completedPayouts.length > 1 ? "s" : ""} totaling {formatINR(completedPayouts.reduce((s, p) => s + p.amount, 0))}
              </td>
            </tr>
          )}
        </Table>
      </Card>
    </div>
  );
}
