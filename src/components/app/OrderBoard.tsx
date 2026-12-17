import { GripVertical, Inbox } from "lucide-react";
import { useState, type DragEvent } from "react";
import { toast } from "sonner";

import { AdvanceOrderButton } from "@/components/app/AdvanceOrderButton";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/data/types";
import { formatDateTime, formatRupiah, nextStatus } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const COLUMN_STYLE: Record<OrderStatus, { dot: string; ring: string }> = {
  "Menunggu Pembayaran": { dot: "bg-status-pending", ring: "ring-status-pending/50" },
  Dikemas: { dot: "bg-status-packed", ring: "ring-status-packed/50" },
  Dikirim: { dot: "bg-status-shipped", ring: "ring-status-shipped/50" },
  Selesai: { dot: "bg-status-done", ring: "ring-status-done/50" },
};

/** Kanban view: drag a card into the next status column to advance it. */
export function OrderBoard({
  orders,
  onOpen,
}: {
  orders: Order[];
  onOpen: (id: string) => void;
}) {
  const { advanceOrder } = useStore();
  const [dragging, setDragging] = useState<Order | null>(null);
  const [over, setOver] = useState<OrderStatus | null>(null);
  const [justMoved, setJustMoved] = useState<string | null>(null);

  const target = dragging ? nextStatus(dragging.status) : null;

  const drop = (status: OrderStatus) => (e: DragEvent) => {
    e.preventDefault();
    setOver(null);
    const order = dragging;
    setDragging(null);
    if (!order || order.status === status) return;
    if (status !== nextStatus(order.status)) {
      toast.error(`Pesanan hanya bisa maju satu tahap ke "${nextStatus(order.status) ?? "-"}"`);
      return;
    }
    const result = advanceOrder(order.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setJustMoved(order.id);
    toast.success(`${result.value.invoiceCode} dipindah ke ${result.value.status}`);
  };

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
      <p className="mb-3 text-xs text-muted-foreground">
        Seret kartu ke kolom berikutnya untuk memajukan status, atau klik kartu untuk detail.
      </p>
      <div className="grid min-w-[880px] grid-cols-4 gap-3">
        {ORDER_STATUSES.map((status) => {
          const items = orders.filter((o) => o.status === status);
          const valid = target === status;
          const dimmed = dragging !== null && !valid && dragging.status !== status;
          return (
            <section
              key={status}
              aria-label={`Kolom ${status}`}
              onDragOver={(e) => {
                if (!valid) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (over !== status) setOver(status);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
              }}
              onDrop={drop(status)}
              className={cn(
                "flex min-h-72 flex-col rounded-3xl border bg-muted/40 p-2.5 transition-all duration-200",
                valid && "border-dashed border-primary/60 bg-primary-soft/40",
                valid && over === status && cn("scale-[1.02] ring-2", COLUMN_STYLE[status].ring),
                dimmed && "opacity-40",
              )}
            >
              <header className="flex items-center gap-2 px-1.5 pb-2.5 pt-1">
                <span className={cn("size-2.5 rounded-full", COLUMN_STYLE[status].dot)} />
                <h3 className="truncate text-sm font-bold">{status}</h3>
                <span className="ml-auto rounded-full bg-card px-2 py-0.5 text-xs font-semibold tabular-nums">
                  {items.length}
                </span>
              </header>
              <ul className="flex flex-1 flex-col gap-2">
                {items.length === 0 && (
                  <li className="flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                    <Inbox className="size-5" />
                    {valid ? "Lepas di sini" : "Kosong"}
                  </li>
                )}
                {items.map((o) => {
                  const canDrag = nextStatus(o.status) !== null;
                  return (
                    <li
                      key={o.id}
                      draggable={canDrag}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", o.id);
                        setDragging(o);
                      }}
                      onDragEnd={() => {
                        setDragging(null);
                        setOver(null);
                      }}
                      className={cn(
                        "group rounded-2xl border bg-card p-3 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-md",
                        canDrag && "cursor-grab active:cursor-grabbing",
                        dragging?.id === o.id && "rotate-1 opacity-50",
                        justMoved === o.id && "animate-in zoom-in-95 fade-in duration-500",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onOpen(o.id)}
                        className="block w-full cursor-pointer text-left"
                      >
                        <div className="flex items-start gap-1.5">
                          <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                            {o.invoiceCode}
                          </p>
                          {canDrag && (
                            <GripVertical className="size-4 shrink-0 text-muted-foreground/60 group-hover:text-muted-foreground" />
                          )}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{o.recipientName}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {formatDateTime(o.createdAt)}
                        </p>
                        <p className="mt-1.5 font-semibold tabular-nums">{formatRupiah(o.total)}</p>
                      </button>
                      <AdvanceOrderButton order={o} className="mt-2 w-full" />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
