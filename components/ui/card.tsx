import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]",
        className
      )}
      {...props}
    />
  );
}
