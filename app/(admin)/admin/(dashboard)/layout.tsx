import type { ReactNode } from "react";
import { Suspense } from "react";
import { AdminStoreProvider } from "@/lib/admin/store";
import { AdminDashboardShell } from "@/components/admin/layout/topbar";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AdminStoreProvider>
      <Suspense fallback={<div className="min-h-screen bg-muted/40" />}>
        <AdminDashboardShell>
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            {children}
          </Suspense>
        </AdminDashboardShell>
      </Suspense>
    </AdminStoreProvider>
  );
}
