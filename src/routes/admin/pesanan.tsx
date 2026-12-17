import { createFileRoute } from "@tanstack/react-router";
import { ClipboardX, Columns3, Eye, Rows3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AdminPageHeader, EmptyState, FilterChips } from "@/components/app/AdminLayout";
import { AdvanceOrderButton } from "@/components/app/AdvanceOrderButton";
import { OrderBoard } from "@/components/app/OrderBoard";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ORDER_STATUSES, type OrderStatus } from "@/data/types";
import { formatDateTime, formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";

type StatusFilter = "Semua" | OrderStatus;
type View = "tabel" | "papan";

export const Route = createFileRoute("/admin/pesanan")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; status?: OrderStatus; view?: View } => {
    const q = search["q"];
    const status = search["status"];
    const view = search["view"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(ORDER_STATUSES.includes(status as OrderStatus) ? { status: status as OrderStatus } : {}),
      ...(view === "papan" ? { view: "papan" as const } : {}),
    };
  },
  head: () => ({ meta: [{ title: "Kelola Pesanan — Admin BelanjaQiu" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { orders } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const filter: StatusFilter = search.status ?? "Semua";
  const view: View = search.view ?? "tabel";

  // Follow URL changes (e.g. from the Ctrl+K palette) while staying on this page.
  useEffect(() => setQuery(search.q ?? ""), [search.q]);

  const setSearch = (patch: { q?: string; status?: StatusFilter; view?: View }) => {
    const q = patch.q ?? query;
    const status = patch.status ?? filter;
    const nextView = patch.view ?? view;
    void navigate({
      replace: true,
      search: {
        ...(q.trim() ? { q } : {}),
        ...(status !== "Semua" ? { status } : {}),
        ...(nextView === "papan" ? { view: "papan" as const } : {}),
      },
    });
  };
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
      .filter((o) => view === "papan" || filter === "Semua" || o.status === filter)
      .filter(
        (o) =>
          !q ||
          o.invoiceCode.toLowerCase().includes(q) ||
          o.recipientName.toLowerCase().includes(q) ||
          (digits.length >= 3 && o.phone.replace(/\D/g, "").includes(digits)),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [orders, query, filter, view]);

  const openCount = orders.filter((o) => o.status !== "Selesai").length;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Kelola Pesanan"
        description={`${orders.length} pesanan · ${openCount} perlu diproses`}
        actions={
          <ToggleGroup
            type="single"
            variant="outline"
            value={view}
            onValueChange={(v) => v && setSearch({ view: v as View })}
            aria-label="Tampilan pesanan"
          >
            <ToggleGroupItem value="tabel" className="px-3">
              <Rows3 /> Tabel
            </ToggleGroupItem>
            <ToggleGroupItem value="papan" className="px-3">
              <Columns3 /> Papan
            </ToggleGroupItem>
          </ToggleGroup>
        }
      />

      <div className="space-y-3">
        <SearchInput
          value={query}
          onChange={(v) => {
            setQuery(v);
            setSearch({ q: v });
          }}
          placeholder="Cari invoice, nama penerima, atau nomor HP"
          label="Cari pesanan"
          className="md:max-w-sm"
        />
        {view === "tabel" && (
          <FilterChips
            label="Filter status pesanan"
            options={options}
            value={filter}
            onChange={(status) => setSearch({ status })}
          />
        )}
      </div>

      {view === "papan" ? (
        <OrderBoard orders={visible} onOpen={setOpenId} />
      ) : (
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
      )}

      <OrderDetailDialog
        order={openOrder}
        onOpenChange={(open) => !open && setOpenId(null)}
        footer={openOrder && <AdvanceOrderButton order={openOrder} size="default" />}
      />
    </div>
  );
}
