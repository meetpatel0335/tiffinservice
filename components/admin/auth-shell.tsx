"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChefHat, ShieldCheck } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export function AdminAuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="flex h-16 items-center justify-between border-b border-border bg-white px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
            <ChefHat className="h-4 w-4" />
          </span>
          <span className="text-base font-bold text-zinc-900">
            Tiffin<span className="text-brand-500">Wala</span>
          </span>
        </Link>
        <Link href="/" className={buttonClasses({ variant: "ghost", size: "sm" })}>
          ← Back to site
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-white">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <h1 className="text-xl font-bold text-zinc-900">Admin access</h1>
            <p className="mt-1 text-sm text-zinc-500">Sign in to manage the TiffinWala marketplace</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">{children}</div>
          <p className="mt-4 text-center text-xs text-zinc-400">
            Demo credentials: admin@tiffinwala.com / any password
          </p>
        </div>
      </main>
    </div>
  );
}
