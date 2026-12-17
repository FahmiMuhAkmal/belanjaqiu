import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function QtyControl({
  qty,
  name,
  onChange,
  max,
  className,
}: {
  qty: number;
  name: string;
  onChange: (qty: number) => void;
  max: number;
  className?: string;
}) {
  const btn =
    "flex size-9 cursor-pointer items-center justify-center rounded-full text-primary-deep transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div
      className={cn(
        "inline-flex items-center justify-between rounded-full border border-primary/30 bg-primary-soft",
        className,
      )}
    >
      <button type="button" className={btn} aria-label={`Kurangi ${name}`} onClick={() => onChange(qty - 1)}>
        <Minus className="size-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-bold tabular-nums" aria-label={`Jumlah ${name}`}>
        {qty}
      </span>
      <button
        type="button"
        className={btn}
        aria-label={`Tambah ${name}`}
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
