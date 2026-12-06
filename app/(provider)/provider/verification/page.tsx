"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  RefreshCw,
  Upload,
  XCircle,
} from "lucide-react";
import { AuthShell } from "@/components/provider/auth-shell";
import { verificationDocsSeed, verificationStatus, providerProfile } from "@/lib/provider/mock-data";
import { useToast } from "@/lib/store";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type VStatus = "verified" | "pending" | "rejected" | "unsubmitted";

const statusConfig: Record<VStatus, { label: string; icon: typeof CheckCircle2; color: string; bg: string }> = {
  verified: { label: "Verified", icon: BadgeCheck, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
  pending: { label: "Under review", icon: Clock, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-600", bg: "bg-red-50 border-red-200" },
  unsubmitted: { label: "Not submitted", icon: FileText, color: "text-zinc-500", bg: "bg-zinc-50 border-zinc-200" },
};

export default function VerificationPage() {
  const { toast } = useToast();
  const [status, setStatus] = useState<VStatus>(verificationStatus.status);
  const [docs, setDocs] = useState(verificationDocsSeed);
  const [uploading, setUploading] = useState<string | null>(null);
  const [rejectionReason] = useState<string | null>(
    verificationStatus.status === "rejected"
      ? "The FSSAI license image is blurry. Please upload a clear, readable copy."
      : null
  );

  const uploadDoc = (id: string) => {
    setUploading(id);
    setTimeout(() => {
      setDocs((d) => d.map((x) => (x.id === id ? { ...x, uploaded: true, fileName: `${x.name.toLowerCase().replace(/\s+/g, "-")}.pdf` } : x)));
      setUploading(null);
      toast("Document uploaded");
    }, 900);
  };

  const requiredDone = docs.filter((d) => d.required).every((d) => d.uploaded);

  const submit = () => {
    if (!requiredDone) {
      toast("Please upload all required documents first", "error");
      return;
    }
    setStatus("pending");
    toast("Documents submitted for review!");
  };

  const cfg = statusConfig[status];
  const Icon = cfg.icon;

  return (
    <AuthShell
      wide
      title="Business verification"
      subtitle="Verify your business to start receiving orders"
      footer={
        <Link href="/provider/dashboard" className={buttonClasses({ variant: "outline" })}>
          Go to dashboard
        </Link>
      }
    >
      {/* Status banner */}
      <Card className={cn("flex items-start gap-4 border p-4", cfg.bg)}>
        <Icon className={cn("mt-0.5 h-8 w-8 shrink-0", cfg.color)} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={cn("font-bold", cfg.color)}>{cfg.label}</p>
            <Badge className="bg-white/70 text-zinc-600">{providerProfile.businessName}</Badge>
          </div>
          {status === "verified" && (
            <p className="mt-1 text-sm text-emerald-700">
              Verified on {verificationStatus.verifiedAt ? formatDate(verificationStatus.verifiedAt) : "—"}. Your business is live on TiffinWala.
            </p>
          )}
          {status === "pending" && (
            <p className="mt-1 text-sm text-amber-700">
              Submitted {verificationStatus.submittedAt ? formatDate(verificationStatus.submittedAt) : "—"}. Our team typically reviews within 24–48 hours.
            </p>
          )}
          {status === "rejected" && rejectionReason && (
            <div className="mt-2 rounded-lg bg-red-100/60 p-3">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-red-700">
                <AlertTriangle className="h-4 w-4" /> Rejection reason
              </p>
              <p className="mt-1 text-sm text-red-600">{rejectionReason}</p>
            </div>
          )}
          {status === "unsubmitted" && (
            <p className="mt-1 text-sm text-zinc-600">Upload the documents below and submit for review.</p>
          )}
        </div>
      </Card>

      {/* Documents */}
      <h2 className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wide text-zinc-500">Required documents</h2>
      <div className="space-y-3">
        {docs.map((doc) => (
          <Card key={doc.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", doc.uploaded ? "bg-emerald-50 text-emerald-600" : "bg-zinc-100 text-zinc-400")}>
              {doc.uploaded ? <CheckCircle2 className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-900">
                {doc.name}
                {doc.required ? <span className="ml-1.5 text-xs font-medium text-red-500">Required</span> : <span className="ml-1.5 text-xs text-zinc-400">Optional</span>}
              </p>
              <p className="text-xs text-zinc-500">{doc.description}</p>
              {doc.fileName && <p className="mt-0.5 truncate text-xs text-emerald-600">{doc.fileName}</p>}
            </div>
            {doc.uploaded ? (
              <Button size="sm" variant="outline" onClick={() => uploadDoc(doc.id)}>
                <RefreshCw className="h-3.5 w-3.5" /> Replace
              </Button>
            ) : (
              <Button size="sm" variant="outline" onClick={() => uploadDoc(doc.id)} disabled={uploading === doc.id}>
                {uploading === doc.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Upload
              </Button>
            )}
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-400">
          {docs.filter((d) => d.uploaded).length}/{docs.length} documents uploaded
        </p>
        {status !== "verified" && (
          <div className="flex gap-2">
            {status === "rejected" && (
              <Button variant="outline" onClick={() => { setStatus("pending"); toast("Documents resubmitted"); }}>
                Resubmit documents
              </Button>
            )}
            <Button onClick={submit} disabled={!requiredDone || status === "pending"}>
              {status === "pending" ? "Under review..." : status === "rejected" ? "Resubmit for review" : "Submit for verification"}
            </Button>
          </div>
        )}
      </div>

      {/* Demo state switcher */}
      <Card className="mt-6 border-dashed p-3">
        <p className="mb-2 text-xs font-medium text-zinc-500">Preview states (demo):</p>
        <div className="flex flex-wrap gap-2">
          {(["unsubmitted", "pending", "rejected", "verified"] as VStatus[]).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium capitalize",
                status === s ? "border-brand-500 bg-brand-50 text-brand-700" : "border-border text-zinc-500 hover:border-zinc-300"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </Card>
    </AuthShell>
  );
}


