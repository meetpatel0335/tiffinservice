import Link from "next/link";
import type { ReactNode } from "react";
import { Store } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <Link href="/provider/login" className="mb-6 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
          <Store className="h-5 w-5" />
        </span>
        <span className="text-xl font-bold tracking-tight">
          Tiffin<span className="text-brand-500">Wala</span>
        </span>
      </Link>
      <div className={`w-full rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8 ${wide ? "max-w-3xl" : "max-w-md"}`}>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-4 text-sm text-zinc-500">{footer}</div>}
    </div>
  );
}
