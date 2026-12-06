"use client";

import { useState } from "react";
import { Check, ChevronDown, MessageSquareWarning, X } from "lucide-react";
import { useAdminStore } from "@/lib/admin/store";
import { useToast } from "@/lib/store";
import { PageHeader, AdminStatusBadge } from "@/components/admin/shared";
import { FoodImage } from "@/components/shared/food-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDayLabel, cn } from "@/lib/utils";

export default function ProviderApprovalsPage() {
  const { applications, providers, setApplicationStatus } = useAdminStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [infoRequests, setInfoRequests] = useState<Record<string, string>>({});

  const filtered = applications.filter((a) => tab === "all" || a.status === "pending" || a.status === "info_requested");

  const act = (appId: string, status: "approved" | "rejected" | "info_requested", providerName: string) => {
    setApplicationStatus(appId, status);
    const labels = { approved: "approved", rejected: "rejected", info_requested: "info requested" };
    toast(`Application ${labels[status]} — ${providerName}`, status === "approved" ? "success" : "info");
  };

  return (
    <div>
      <PageHeader title="Provider approvals" subtitle="Review and approve new provider applications" />

      <Card className="mb-4 p-3">
        <div className="flex gap-1.5">
          {(["pending", "all"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium capitalize transition-colors",
                tab === t ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-muted"
              )}
            >
              {t === "pending" ? "Needs review" : "All applications"}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="No applications" description="New provider applications will appear here for review." />
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const provider = providers.find((p) => p.id === app.providerId);
            const isOpen = expanded === app.id;
            return (
              <Card key={app.id} className="overflow-hidden">
                <button className="flex w-full flex-wrap items-center gap-3 p-4 text-left sm:px-5" onClick={() => setExpanded(isOpen ? null : app.id)}>
                  {provider && <FoodImage src={provider.coverImage} alt={provider.businessName} width={44} height={44} className="h-11 w-11 rounded-lg" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-zinc-900">{provider?.businessName ?? app.providerId}</span>
                      <AdminStatusBadge status={app.status} />
                    </div>
                    <p className="mt-0.5 text-sm text-zinc-500">
                      {provider?.ownerName} · {provider?.phone} · {provider?.area}, {provider?.city}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">Submitted {formatDayLabel(app.submittedAt)}</p>
                  </div>
                  <ChevronDown className={cn("h-5 w-5 text-zinc-400 transition-transform", isOpen && "rotate-180")} />
                </button>

                {isOpen && provider && (
                  <div className="border-t border-border bg-muted/30 px-4 py-4 sm:px-5">
                    <div className="grid gap-4 lg:grid-cols-3">
                      <div>
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Business info</h4>
                        <dl className="space-y-1.5 text-sm">
                          <div className="flex justify-between"><dt className="text-zinc-500">Type</dt><dd className="capitalize text-zinc-800">{provider.businessType.replace("_", " ")}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Categories</dt><dd className="text-right text-zinc-800">{provider.foodCategories.join(", ")}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Cuisines</dt><dd className="text-right text-zinc-800">{provider.cuisines.join(", ")}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Service areas</dt><dd className="text-right text-zinc-800">{provider.serviceAreas.join(", ")}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Pincode</dt><dd className="text-zinc-800">{provider.pincode}</dd></div>
                        </dl>
                      </div>
                      <div>
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Owner & contact</h4>
                        <dl className="space-y-1.5 text-sm">
                          <div className="flex justify-between"><dt className="text-zinc-500">Owner</dt><dd className="text-zinc-800">{provider.ownerName}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Email</dt><dd className="text-zinc-800">{provider.email}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Phone</dt><dd className="text-zinc-800">{provider.phone}</dd></div>
                          <div className="flex justify-between"><dt className="text-zinc-500">Address</dt><dd className="text-right text-zinc-800">{provider.address}</dd></div>
                        </dl>
                      </div>
                      <div>
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Documents</h4>
                        <div className="space-y-1.5">
                          {app.documents.map((d) => (
                            <div key={d.name} className="flex items-center justify-between rounded-lg border border-border bg-white px-3 py-2 text-sm">
                              <span className="text-zinc-700">{d.name}</span>
                              <AdminStatusBadge status={d.status === "uploaded" ? "verified" : d.status === "missing" ? "pending" : "rejected"} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {app.status === "pending" || app.status === "info_requested" ? (
                      <div className="mt-4 border-t border-border pt-4">
                        {app.status === "info_requested" && (
                          <div className="mb-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                            <MessageSquareWarning className="mr-1 inline h-4 w-4" />
                            Additional information requested: {infoRequests[app.id] ?? "Please clarify your service areas and operating hours."}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <Button size="sm" onClick={() => act(app.id, "approved", provider.businessName)}>
                            <Check className="h-3.5 w-3.5" /> Approve provider
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => {
                            const msg = prompt("What additional information do you need?");
                            if (msg) { setInfoRequests((r) => ({ ...r, [app.id]: msg })); act(app.id, "info_requested", provider.businessName); }
                          }}>
                            Request info
                          </Button>
                          <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => act(app.id, "rejected", provider.businessName)}>
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 border-t border-border pt-4 text-sm text-zinc-500">
                        Application <AdminStatusBadge status={app.status} /> — no further action needed.
                      </p>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
