import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  PackageCheck,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { AdminPageHeader, EmptyState } from "@/components/app/AdminLayout";
import { AdvanceOrderButton } from "@/components/app/AdvanceOrderButton";
import { ProductImage } from "@/components/app/ProductImage";
import { StatusBadge, StockBadge } from "@/components/app/badges";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  LOW_STOCK_LIMIT,
  formatDateTime,
  formatRupiah,
  isPaid,
  monthLabel,
  monthlyRevenue,
  toLocalStamp,
} from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Dashboard Admin — BelanjaQiu" }] }),
  component: DashboardPage,
});

const chartConfig = {
  revenue: { label: "Pendapatan", color: "var(--chart-1)" },
} satisfies ChartConfig;

function compactRupiah(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")}jt`;
  if (value >= 1000) return `${Math.round(value / 1000)}rb`;
  return String(value);
}

function DashboardPage() {
  const { orders, products, users } = useStore();
  const thisMonth = toLocalStamp(new Date()).slice(0, 7);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => isPaid(o.status));
    const revenueThisMonth = paid
      .filter((o) => o.createdAt.startsWith(thisMonth))
      .reduce((s, o) => s + o.total, 0);
    const totalRevenue = paid.reduce((s, o) => s + o.total, 0);
    const open = orders
      .filter((o) => o.status !== "Selesai")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const lowStock = products
      .filter((p) => p.stock <= LOW_STOCK_LIMIT)
      .sort((a, b) => a.stock - b.stock);
    const clients = users.filter((u) => u.role === "Client");

    const sold = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const order of paid) {
      for (const item of order.items) {
        const row = sold.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0 };
        row.qty += item.qty;
        row.revenue += item.qty * item.price;
        sold.set(item.productId, row);
      }
    }
    const bestSellers = [...sold.entries()]
      .map(([id, row]) => ({ id, ...row, product: products.find((p) => p.id === id) }))
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
      .slice(0, 5);

    return {
      revenueThisMonth,
      totalRevenue,
      open,
      waitingPayment: open.filter((o) => o.status === "Menunggu Pembayaran").length,
      lowStock,
      activeClients: clients.filter((u) => u.status === "Aktif").length,
      totalClients: clients.length,
      bestSellers,
      chart: monthlyRevenue(orders, thisMonth, 6).map((m) => ({
        ...m,
        label: monthLabel(m.month),
      })),
    };
  }, [orders, products, users, thisMonth]);

  const chartHasData = stats.chart.some((m) => m.revenue > 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="Ringkasan toko hari ini: penjualan, pesanan, dan stok."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          icon={Wallet}
          tone="primary"
          label="Pendapatan bulan ini"
          value={formatRupiah(stats.revenueThisMonth)}
          hint={`Total ${formatRupiah(stats.totalRevenue)}`}
        />
        <StatCard
          icon={ClipboardList}
          tone="promo"
          label="Pesanan perlu diproses"
          value={String(stats.open.length)}
          hint={`${stats.waitingPayment} menunggu pembayaran`}
          to="/admin/pesanan"
        />
        <StatCard
          icon={AlertTriangle}
          tone={stats.lowStock.length > 0 ? "warn" : "primary"}
          label="Produk stok menipis"
          value={String(stats.lowStock.length)}
          hint={`dari ${products.length} produk`}
          to="/admin/produk"
        />
        <StatCard
          icon={Users}
          tone="primary"
          label="Pelanggan aktif"
          value={String(stats.activeClients)}
          hint={`dari ${stats.totalClients} pelanggan`}
          to="/admin/pengguna"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section
          className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
          aria-labelledby="chart-title"
        >
          <h2 id="chart-title" className="font-display text-lg font-bold">
            Pendapatan 6 bulan terakhir
          </h2>
          <p className="text-sm text-muted-foreground">Dari pesanan yang sudah dibayar.</p>
          {chartHasData ? (
            <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-64 w-full">
              <BarChart data={stats.chart} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={compactRupiah} />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value, _name, item) => (
                        <div className="flex w-full justify-between gap-4">
                          <span className="text-muted-foreground">
                            {item.payload.orders} pesanan
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatRupiah(Number(value))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="revenue"
                  fill="var(--color-revenue)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ChartContainer>
          ) : (
            <EmptyState
              icon={Wallet}
              title="Belum ada pendapatan"
              hint="Grafik muncul setelah ada pesanan yang dibayar."
            />
          )}
        </section>

        <section
          className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
          aria-labelledby="low-stock-title"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="low-stock-title" className="font-display text-lg font-bold">
              Stok menipis
            </h2>
            <Link to="/admin/produk" className="text-sm font-semibold text-primary hover:underline">
              Kelola
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">Sisa {LOW_STOCK_LIMIT} atau kurang.</p>
          {stats.lowStock.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="Stok aman"
              hint="Semua produk masih tersedia cukup."
            />
          ) : (
            <ul className="mt-3 divide-y">
              {stats.lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2.5">
                  <ProductImage
                    src={p.imageUrl}
                    alt=""
                    className="size-10 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.unit}</p>
                  </div>
                  <StockBadge stock={p.stock} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section
          className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
          aria-labelledby="open-orders-title"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="open-orders-title" className="font-display text-lg font-bold">
              Pesanan perlu diproses
            </h2>
            <Link
              to="/admin/pesanan"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Semua pesanan <ArrowRight className="size-4" />
            </Link>
          </div>
          {stats.open.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="Semua pesanan beres"
              hint="Tidak ada pesanan yang menunggu diproses."
            />
          ) : (
            <ul className="mt-3 divide-y">
              {stats.open.slice(0, 5).map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {o.invoiceCode}{" "}
                      <span className="font-normal text-muted-foreground">· {o.recipientName}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(o.createdAt)} · {formatRupiah(o.total)}
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                  <AdvanceOrderButton order={o} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
          aria-labelledby="best-title"
        >
          <h2 id="best-title" className="font-display text-lg font-bold">
            Produk terlaris
          </h2>
          <p className="text-sm text-muted-foreground">Berdasarkan jumlah terjual.</p>
          {stats.bestSellers.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="Belum ada penjualan"
              hint="Data muncul setelah ada pesanan dibayar."
            />
          ) : (
            <ol className="mt-3 space-y-3">
              {stats.bestSellers.map((row, index) => (
                <li key={row.id} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      index === 0
                        ? "bg-promo text-promo-foreground"
                        : "bg-primary-soft text-primary-deep",
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {row.product?.name ?? row.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatRupiah(row.revenue)}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{row.qty}×</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

const TONES = {
  primary: "bg-primary-soft text-primary-deep",
  promo: "bg-promo-soft text-status-pending",
  warn: "bg-destructive/10 text-destructive",
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  to,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  tone: keyof typeof TONES;
  to?: "/admin/pesanan" | "/admin/produk" | "/admin/pengguna";
}) {
  const body = (
    <>
      <span className={cn("flex size-10 items-center justify-center rounded-2xl", TONES[tone])}>
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-xs font-medium text-muted-foreground md:text-sm">{label}</p>
      <p className="mt-0.5 truncate font-display text-xl font-bold tabular-nums md:text-2xl">
        {value}
      </p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
    </>
  );
  const className = "block rounded-3xl border bg-card p-4 shadow-soft md:p-5";
  return to ? (
    <Link to={to} className={cn(className, "transition-colors hover:border-primary/40")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
