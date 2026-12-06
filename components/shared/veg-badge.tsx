import type { VegType } from "@/types";
import { cn } from "@/lib/utils";

const config: Record<VegType, { label: string; color: string; bg: string }> = {
  veg: { label: "Veg", color: "border-veg", bg: "bg-veg-bg" },
  "non-veg": { label: "Non-veg", color: "border-nonveg", bg: "bg-nonveg-bg" },
  egg: { label: "Egg", color: "border-amber-500", bg: "bg-amber-100" },
};

export function VegBadge({ type, className }: { type: VegType; className?: string }) {
  const c = config[type];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border bg-white px-2 py-0.5 text-[11px] font-semibold",
        c.color,
        className
      )}
      title={c.label}
    >
      <span
        className={cn(
          "inline-block h-2 w-2 rounded-full",
          type === "veg" ? "bg-veg" : type === "non-veg" ? "bg-nonveg" : "bg-amber-500"
        )}
      />
      {c.label}
    </span>
  );
}
