"use client";

import { useState } from "react";
import { Check, Eye, FileText, RotateCcw, X } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge } from "@/components/admin/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { Textarea } from "@/components/ui/input";
import { formatDayLabel, cn } from "@/lib/utils";
import type { AdminProvider } from "@/types/admin";

const docTypes = [
  { name: "Aadhaar Card", desc: "Government-issued identity proof" },
  { name: "Address Proof", desc: "Utility bill or rental agreement" },
  { name: "FSSAI License", desc: "Food safety compliance certificate" },
  { name: "PAN Card", desc: "Tax identification document" },
  { name: "Menu & Price List", desc: "Current offerings and pricing" },
];

export default function ProviderVerificationPage() {
  const { providers, setProviderVerification } = useAdminStore();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showReject, setShowReject] = useState<string | null>(null);

  const verificationQueue = providers.filter((p) => p.verification === "pending" || p.verification === "rejected");
  const selected = providers.find((p) => p.id === selectedId) ?? verificationQueue[0];

  const act = (id: string, status: AdminProvider["verification"], providerName: string) => {
    setProviderVerification(id, status);
    toast(`${providerName} verification ${status === "verified" ? "approved" : status === "rejected" ? "rejected" : "updated"}`, status === "verified" ? "success" : "info");
    setShowReject(null);
    setRejectReason("");
  };

  return (
    <div>
      <PageHeader title="Provider verification" subtitle="Review submitted documents and identity proofs" />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Queue */}
        <Card className="h-fit p-3 lg:col-span-1">
          <p className="px-2 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Verification queue ({verificationQueue.length})
          </p>
          <div className="space-y-1">
            {verificationQueue.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                  selected?.id === p.id ? "bg-zinc-900 text-white" : "hover:bg-muted"
                )}
              >
                <FoodImage src={p.coverImage} alt={p.businessName} width={36} height={36} className="h-9 w-9 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium", selected?.id === p.id ? "text-white" : "text-zinc-800")}>{p.businessName}</p>
                  <p className={cn("text-xs", selected?.id === p.id ? "text-white/60" : "text-zinc-400")}>{formatDayLabel(p.registeredAt)}</p>
                </div>
                <AdminStatusBadge status={p.verification} className={selected?.id === p.id ? "bg-white/15 text-white" : ""} />
              </button>
            ))}
            {verificationQueue.length === 0 && (
              <p className="px-3 py-6 text-sm text-zinc-400">No providers pending verification.</p>
            )}
          </div>
        </Card>

        {/* Detail */}
        <div className="space-y-5 lg:col-span-2">
          {!selected ? (
            <EmptyState icon={<FileText className="h-10 w-10" />} title="Select a provider" description="Choose a provider from the queue to review their documents." />
          ) : (
            <>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <FoodImage src={selected.coverImage} alt={selected.businessName} width={64} height={64} className="h-16 w-16 rounded-xl" />
                    <div>
                      <h2 className="text-lg font-bold text-zinc-900">{selected.businessName}</h2>
                      <p className="text-sm text-zinc-500">{selected.ownerName} · {selected.phone}</p>
                      <p className="text-xs text-zinc-400">{selected.address}, {selected.area}, {selected.city} {selected.pincode}</p>
                    </div>
                  </div>
                  <AdminStatusBadge status={selected.verification} className="px-3 py-1 text-sm" />
                </div>
                <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-zinc-500">Business type</p>
                    <p className="font-medium capitalize text-zinc-800">{selected.businessType.replace("_", " ")}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-zinc-500">Categories</p>
                    <p className="font-medium text-zinc-800">{selected.foodCategories.join(", ")}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-xs text-zinc-500">Service areas</p>
                    <p className="font-medium text-zinc-800">{selected.serviceAreas.join(", ")}</p>
                  </div>
                </div>
                {selected.rejectionReason && (
                  <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    Previous rejection: {selected.rejectionReason}
                  </p>
                )}
              </Card>

              <Card className="p-5">
                <h2 className="mb-4 font-semibold text-zinc-900">Submitted documents</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {docTypes.map((doc, i) => {
                    const isUploaded = i < 4 || selected.verification === "verified";
                    return (
                      <div key={doc.name} className="flex items-center gap-3 rounded-xl border border-border p-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-zinc-500">
                          <Eye className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-zinc-800">{doc.name}</p>
                          <p className="text-xs text-zinc-400">{doc.desc}</p>
                        </div>
                        <AdminStatusBadge status={isUploaded ? "verified" : "pending"} />
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-zinc-400">Document preview is simulated — click an item to view in production.</p>
              </Card>

              <Card className="p-5">
                <h2 className="mb-4 font-semibold text-zinc-900">Decision</h2>
                {showReject === selected.id ? (
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-zinc-700">Rejection / resubmission reason</label>
                    <Textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Address proof is unclear, please upload a clearer document..."
                      className="min-h-24"
                    />
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={!rejectReason.trim()}
                        onClick={() => act(selected.id, "rejected", selected.businessName)}
                      >
                        <X className="h-4 w-4" /> Reject verification
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!rejectReason.trim()}
                        onClick={() => act(selected.id, "pending", selected.businessName)}
                      >
                        <RotateCcw className="h-4 w-4" /> Request resubmission
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setShowReject(null); setRejectReason(""); }}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => act(selected.id, "verified", selected.businessName)}>
                      <Check className="h-4 w-4" /> Approve verification
                    </Button>
                    <Button variant="outline" className="border-amber-200 text-amber-700 hover:bg-amber-50" onClick={() => setShowReject(selected.id)}>
                      <RotateCcw className="h-4 w-4" /> Request resubmission
                    </Button>
                    <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => setShowReject(selected.id)}>
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
