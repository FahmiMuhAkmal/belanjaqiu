import type { ReactNode } from "react";

import { StatusBadge } from "@/components/app/badges";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Order } from "@/data/types";
import { formatDateTime, formatRupiah } from "@/lib/pricing";

export function OrderDetailDialog({
  order,
  onOpenChange,
  footer,
}: {
  order: Order | null;
  onOpenChange: (open: boolean) => void;
  footer?: ReactNode;
}) {
  return (
    <Dialog open={order !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {order && (
          <>
            <DialogHeader>
              <DialogTitle className="font-display">Pesanan {order.invoiceCode}</DialogTitle>
              <DialogDescription>{formatDateTime(order.createdAt)}</DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <span className="text-xs text-muted-foreground">
                {order.paymentMethod} · {order.deliverySlot}
              </span>
            </div>

            <div className="rounded-xl bg-muted p-3 text-sm">
              <p className="font-semibold">{order.recipientName}</p>
              <p className="text-muted-foreground">{order.phone}</p>
              <p className="text-muted-foreground">{order.address}</p>
            </div>

            <ul className="divide-y rounded-xl border">
              {order.items.map((item) => (
                <li key={item.productId} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.qty} × {formatRupiah(item.price)} / {item.unit}
                    </p>
                    {item.note && <p className="mt-1 text-xs italic text-status-pending">Catatan: {item.note}</p>}
                  </div>
                  <p className="font-semibold tabular-nums">{formatRupiah(item.qty * item.price)}</p>
                </li>
              ))}
            </ul>

            <dl className="space-y-1.5 text-sm">
              <Row label="Subtotal" value={formatRupiah(order.subtotal)} />
              {order.discount > 0 && (
                <Row
                  label={`Diskon${order.promoCode ? ` (${order.promoCode})` : ""}`}
                  value={`-${formatRupiah(order.discount)}`}
                />
              )}
              <Row label="Ongkos kirim" value={order.shippingFee === 0 ? "Gratis" : formatRupiah(order.shippingFee)} />
              <div className="flex justify-between border-t pt-2 text-base font-bold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatRupiah(order.total)}</dd>
              </div>
            </dl>

            {footer && <DialogFooter>{footer}</DialogFooter>}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
