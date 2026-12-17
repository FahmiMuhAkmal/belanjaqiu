import type { OrderStatus, Role, UserStatus } from "@/data/types";
import { LOW_STOCK_LIMIT, initials } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold";

const STATUS_STYLE: Record<OrderStatus, string> = {
  "Menunggu Pembayaran": "border-status-pending/30 bg-status-pending/12 text-status-pending",
  Dikemas: "border-status-packed/30 bg-status-packed/12 text-status-packed",
  Dikirim: "border-status-shipped/30 bg-status-shipped/12 text-status-shipped",
  Selesai: "border-status-done/30 bg-status-done/12 text-status-done",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn(base, STATUS_STYLE[status])}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={cn(
        base,
        role === "Admin"
          ? "border-transparent bg-primary-deep text-primary-foreground"
          : "border-primary/25 bg-primary-soft text-primary-deep",
      )}
    >
      {role}
    </span>
  );
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={cn(
        base,
        status === "Aktif"
          ? "border-status-done/30 bg-status-done/12 text-status-done"
          : "border-status-off/30 bg-status-off/12 text-status-off",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className={cn(base, "border-destructive/30 bg-destructive/10 text-destructive")}>Stok habis</span>;
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return (
      <span className={cn(base, "border-promo/40 bg-promo-soft text-status-pending")}>Sisa {stock}</span>
    );
  }
  return <span className="text-xs text-muted-foreground">Stok {stock}</span>;
}

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-deep",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
