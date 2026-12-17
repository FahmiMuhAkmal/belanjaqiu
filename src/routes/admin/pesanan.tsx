import { createFileRoute } from "@tanstack/react-router";
import { ClipboardX, Eye } from "lucide-react";
import { useMemo, useState } from "react";

import { AdminPageHeader, EmptyState, FilterChips } from "@/components/app/AdminLayout";
import { AdvanceOrderButton } from "@/components/app/AdvanceOrderButton";
import { OrderDetailDialog } from "@/components/app/OrderDetailDialog";
import { SearchInput } from "@/components/app/SearchInput";
import { StatusBadge } from "@/components/app/badges";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ORDER_STATUSES, type OrderStatus } from "@/data/types";
import { formatDateTime, formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/pesanan")({
  head: () => ({ meta: [{ title: "Kelola Pesanan — Admin BelanjaQiu" }] }),
  component: OrdersPage,
});

type StatusFilter = "Semua" | OrderStatus;

function OrdersPage() {
  const { orders } = useStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("Semua");
  const [openId, setOpenId] = useState<string | null>(null);

  // Look the order up on every render so status changes show inside the open dialog.
  const openOrder = orders.find((o) => o.id === openId) ?? null;

  const options: { value: StatusFilter; label: string; count: number }[] = [
    { value: "Semua", label: "Semua", count: orders.length },
    ...ORDER_STATUSES.map((s) => ({
      value: s,
      label: s,
      count: orders.filter((o) => o.status === s).length,
    })),
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return orders
      .filter((o) => filter === "Semua" || o.status === filter)
      .filter(
        (o) =>
          !q ||
          o.invoiceCode.toLowerCase().includes(q) ||
          o.recipientName.toLowerCase().includes(q) ||
          (digits.length >= 3 && o.phone.replace(/\D/g, "").includes(digits)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, query, filter]);

  const openCount = orders.filter((o) => o.status !== "Selesai").length;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Kelola Pesanan"
        description={`${orders.length} pesanan · ${openCount} perlu diproses`}
      />

      <div className="space-y-3">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari invoice, nama penerima, atau nomor HP"
          label="Cari pesanan"
          className="md:max-w-sm"
        />
        <FilterChips
          label="Filter status pesanan"
          options={options}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        {visible.length === 0 ? (
          <EmptyState
            icon={ClipboardX}
            title="Pesanan tidak ditemukan"
            hint="Coba kata kunci atau status lain."
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4 md:pl-6">Pesanan</TableHead>
                  <TableHead className="hidden lg:table-cell">Pengiriman</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-4 text-right md:pr-6">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((o) => {
                  const itemCount = o.items.reduce((s, i) => s + i.qty, 0);
                  return (
                    <TableRow key={o.id}>
                      <TableCell className="pl-4 md:pl-6">
                        <div className="min-w-44">
                          <p className="font-semibold">{o.invoiceCode}</p>
                          <p className="text-xs text-muted-foreground">
                            {o.recipientName} · {formatDateTime(o.createdAt)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-xs text-muted-foreground lg:table-cell">
                        <p>{o.deliverySlot}</p>
                        <p>{o.paymentMethod}</p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        <p className="font-semibold tabular-nums">{formatRupiah(o.total)}</p>
                        <p className="text-xs text-muted-foreground">{itemCount} barang</p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="pr-4 md:pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <AdvanceOrderButton order={o} className="hidden sm:inline-flex" />
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`Lihat detail ${o.invoiceCode}`}
                            onClick={() => setOpenId(o.id)}
                          >
                            <Eye /> Detail
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <OrderDetailDialog
        order={openOrder}
        onOpenChange={(open) => !open && setOpenId(null)}
        footer={openOrder && <AdvanceOrderButton order={openOrder} size="default" />}
      />
    </div>
  );
}
