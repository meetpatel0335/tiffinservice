import type { ReactNode } from "react";
import { Suspense } from "react";
import { ProviderStoreProvider } from "@/lib/provider/store";
import { ProviderDashboardShell } from "@/components/provider/layout/dashboard-shell";

export default function ProviderDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProviderStoreProvider>
      <Suspense fallback={<div className="min-h-screen bg-muted" />}>
        <ProviderDashboardShell>
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            {children}
          </Suspense>
        </ProviderDashboardShell>
      </Suspense>
    </ProviderStoreProvider>
  );
}
