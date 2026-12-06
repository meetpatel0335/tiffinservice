import type { ReactNode } from "react";
import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b border-border bg-white" />}>
        <Header />
      </Suspense>
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          {children}
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
