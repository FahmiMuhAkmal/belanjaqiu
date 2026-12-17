import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Order, OrderStatus } from "@/data/types";
import { useStore } from "@/lib/store";

const ACTION_LABEL: Record<OrderStatus, string | null> = {
  "Menunggu Pembayaran": "Konfirmasi bayar",
  Dikemas: "Kirim pesanan",
  Dikirim: "Tandai selesai",
  Selesai: null,
};

export function AdvanceOrderButton({
  order,
  size = "sm",
  className,
}: {
  order: Pick<Order, "id" | "status" | "invoiceCode">;
  size?: "sm" | "default";
  className?: string;
}) {
  const { advanceOrder } = useStore();
  const label = ACTION_LABEL[order.status];
  if (!label) return null;

  return (
    <Button
      type="button"
      size={size}
      className={className}
      aria-label={`${label} untuk ${order.invoiceCode}`}
      onClick={() => {
        const result = advanceOrder(order.id);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        toast.success(`${result.value.invoiceCode} sekarang berstatus ${result.value.status}`);
      }}
    >
      {label} <ArrowRight />
    </Button>
  );
}
