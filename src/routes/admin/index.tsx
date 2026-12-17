import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  PackageCheck,
  PieChart as PieIcon,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type ComponentProps } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, Sector, XAxis, YAxis } from "recharts";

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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ORDER_STATUSES, type OrderStatus } from "@/data/types";
import { useCountUp } from "@/hooks/use-motion";
import {
  LOW_STOCK_LIMIT,
  formatDateTime,
  formatRupiah,
  isPaid,
  monthLabel,
  monthlyRevenue,
  percentChange,
  toLocalStamp,
} from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Dashboard Admin — BelanjaQiu" }] }),
  component: DashboardPage,
});

type Metric = "revenue" | "orders";
type Range = "3" | "6" | "12";

const chartConfig = {
  revenue: { label: "Pendapatan", color: "var(--chart-1)" },
  orders: { label: "Pesanan dibayar", color: "var(--chart-5)" },
} satisfies ChartConfig;

const STATUS_KEY: Record<OrderStatus, "pending" | "packed" | "shipped" | "done"> = {
  "Menunggu Pembayaran": "pending",
  Dikemas: "packed",
  Dikirim: "shipped",
  Selesai: "done",
};

const statusConfig = {
  pending: { label: "Menunggu Pembayaran", color: "var(--status-pending)" },
  packed: { label: "Dikemas", color: "var(--status-packed)" },
  shipped: { label: "Dikirim", color: "var(--status-shipped)" },
  done: { label: "Selesai", color: "var(--status-done)" },
} satisfies ChartConfig;

function compactRupiah(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(".", ",")}jt`;
  if (value >= 1000) return `${Math.round(value / 1000)}rb`;
  return String(value);
}

function DashboardPage() {
  const { orders, products, users } = useStore();
  const thisMonth = toLocalStamp(new Date()).slice(0, 7);
  const [range, setRange] = useState<Range>("6");
  const [metric, setMetric] = useState<Metric>("revenue");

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
      lastTwo: monthlyRevenue(orders, thisMonth, 2),
      statuses: ORDER_STATUSES.map((status) => ({
        status,
        key: STATUS_KEY[status],
        count: orders.filter((o) => o.status === status).length,
        fill: `var(--status-${STATUS_KEY[status]})`,
      })),
    };
  }, [orders, products, users, thisMonth]);

  const chart = useMemo(
    () =>
      monthlyRevenue(orders, thisMonth, Number(range)).map((m) => ({
        ...m,
        label: monthLabel(m.month),
      })),
    [orders, thisMonth, range],
  );

  const chartHasData = chart.some((m) => m.revenue > 0);
  const [prev, curr] = stats.lastTwo;
  const change = prev && curr ? percentChange(prev[metric], curr[metric]) : null;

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
          value={stats.revenueThisMonth}
          format={formatRupiah}
          hint={`Total ${formatRupiah(stats.totalRevenue)}`}
          delay={0}
        />
        <StatCard
          icon={ClipboardList}
          tone="promo"
          label="Pesanan perlu diproses"
          value={stats.open.length}
          hint={`${stats.waitingPayment} menunggu pembayaran`}
          to="/admin/pesanan"
          delay={80}
        />
        <StatCard
          icon={AlertTriangle}
          tone={stats.lowStock.length > 0 ? "warn" : "primary"}
          label="Produk stok menipis"
          value={stats.lowStock.length}
          hint={`dari ${products.length} produk`}
          to="/admin/produk"
          delay={160}
        />
        <StatCard
          icon={Users}
          tone="primary"
          label="Pelanggan aktif"
          value={stats.activeClients}
          hint={`dari ${stats.totalClients} pelanggan`}
          to="/admin/pengguna"
          delay={240}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section
          className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
          aria-labelledby="chart-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="chart-title" className="font-display text-lg font-bold">
                {metric === "revenue" ? "Pendapatan" : "Pesanan dibayar"} {range} bulan terakhir
              </h2>
              {change !== null ? (
                <p
                  className={cn(
                    "mt-0.5 inline-flex items-center gap-1 text-sm font-semibold",
                    change >= 0 ? "text-primary" : "text-destructive",
                  )}
                >
                  {change >= 0 ? (
                    <TrendingUp className="size-4" />
                  ) : (
                    <TrendingDown className="size-4" />
                  )}
                  {change >= 0 ? "Naik" : "Turun"} {Math.abs(change)}% dari bulan lalu
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Dari pesanan yang sudah dibayar.</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={metric}
                onValueChange={(v) => v && setMetric(v as Metric)}
                aria-label="Data grafik"
              >
                <ToggleGroupItem value="revenue" className="px-3">
                  Rupiah
                </ToggleGroupItem>
                <ToggleGroupItem value="orders" className="px-3">
                  Pesanan
                </ToggleGroupItem>
              </ToggleGroup>
              <ToggleGroup
                type="single"
                variant="outline"
                size="sm"
                value={range}
                onValueChange={(v) => v && setRange(v as Range)}
                aria-label="Rentang bulan"
              >
                {(["3", "6", "12"] as const).map((r) => (
                  <ToggleGroupItem key={r} value={r} className="px-3">
                    {r} bln
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
          {chartHasData ? (
            <ChartContainer config={chartConfig} className="mt-4 aspect-auto h-64 w-full">
              <BarChart data={chart} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  allowDecimals={false}
                  tickFormatter={metric === "revenue" ? compactRupiah : String}
                />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)", radius: 8 }}
                  content={
                    <ChartTooltipContent
                      formatter={(_value, _name, item) => (
                        <div className="flex w-full justify-between gap-4">
                          <span className="text-muted-foreground">
                            {item.payload.orders} pesanan
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatRupiah(Number(item.payload.revenue))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  key={metric}
                  dataKey={metric}
                  fill={`var(--color-${metric})`}
                  radius={[8, 8, 0, 0]}
                  maxBarSize={48}
                  animationDuration={700}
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

        <StatusDonut data={stats.statuses} total={orders.length} />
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
              search={{ view: "papan" }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Buka papan <ArrowRight className="size-4" />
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
                <li
                  key={`${o.id}-${o.status}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 animate-in fade-in slide-in-from-left-2 duration-500"
                >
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
                <li key={p.id}>
                  <Link
                    to="/admin/produk"
                    search={{ q: p.name }}
                    className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-muted"
                  >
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
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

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
          <ol className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {stats.bestSellers.map((row, index) => (
              <BestSellerRow
                key={row.id}
                rank={index + 1}
                name={row.product?.name ?? row.name}
                imageUrl={row.product?.imageUrl}
                qty={row.qty}
                revenue={row.revenue}
                max={stats.bestSellers[0]?.qty ?? row.qty}
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function StatusDonut({
  data,
  total,
}: {
  data: { status: OrderStatus; key: string; count: number; fill: string }[];
  total: number;
}) {
  const navigate = useNavigate();
  const [active, setActive] = useState<number | null>(null);
  const focused = active !== null ? data[active] : undefined;
  const open = (status: OrderStatus) => void navigate({ to: "/admin/pesanan", search: { status } });

  return (
    <section
      className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
      aria-labelledby="status-title"
    >
      <h2 id="status-title" className="font-display text-lg font-bold">
        Status pesanan
      </h2>
      <p className="text-sm text-muted-foreground">Klik untuk melihat pesanannya.</p>
      {total === 0 ? (
        <EmptyState icon={PieIcon} title="Belum ada pesanan" hint="Diagram muncul otomatis." />
      ) : (
        <>
          <div className="relative mx-auto mt-2 aspect-square w-full max-w-56">
            <ChartContainer config={statusConfig} className="aspect-square w-full">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="count"
                  nameKey="key"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={3}
                  cornerRadius={6}
                  strokeWidth={0}
                  {...(active !== null ? { activeIndex: active } : {})}
                  activeShape={(props: ComponentProps<typeof Sector>) => (
                    <Sector {...props} outerRadius={Number(props.outerRadius ?? 0) + 8} />
                  )}
                  onMouseEnter={(_, index) => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  onClick={(_, index) => {
                    const row = data[index];
                    if (row) open(row.status);
                  }}
                  className="cursor-pointer"
                >
                  {data.map((d) => (
                    <Cell key={d.key} fill={d.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                key={focused?.status ?? "all"}
                className="font-display text-3xl font-bold tabular-nums animate-in fade-in zoom-in-90 duration-300"
              >
                {focused ? focused.count : total}
              </span>
              <span className="max-w-24 text-xs text-muted-foreground">
                {focused ? focused.status : "total pesanan"}
              </span>
            </div>
          </div>
          <ul className="mt-3 grid gap-1">
            {data.map((d, index) => (
              <li key={d.key}>
                <button
                  type="button"
                  onClick={() => open(d.status)}
                  onMouseEnter={() => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-muted",
                    active === index && "bg-muted",
                  )}
                >
                  <span className="size-2.5 rounded-full" style={{ background: d.fill }} />
                  <span className="flex-1">{d.status}</span>
                  <span className="font-semibold tabular-nums">{d.count}</span>
                  <ArrowRight className="size-3.5 text-muted-foreground" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function BestSellerRow({
  rank,
  name,
  imageUrl,
  qty,
  revenue,
  max,
}: {
  rank: number;
  name: string;
  imageUrl: string | undefined;
  qty: number;
  revenue: number;
  max: number;
}) {
  const shown = useCountUp(qty, 700);
  const percent = max > 0 ? Math.max(6, Math.round((shown / max) * 100)) : 0;
  return (
    <li className="flex items-center gap-3">
      <span
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          rank === 1 ? "bg-promo text-promo-foreground" : "bg-primary-soft text-primary-deep",
        )}
      >
        {rank}
      </span>
      {imageUrl && (
        <ProductImage src={imageUrl} alt="" className="size-10 shrink-0 rounded-xl object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-sm font-semibold">{name}</p>
          <span className="text-sm font-bold tabular-nums">{shown}×</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full", rank === 1 ? "bg-promo" : "bg-primary")}
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{formatRupiah(revenue)}</p>
      </div>
    </li>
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
  format = String,
  hint,
  tone,
  to,
  delay,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  format?: (value: number) => string;
  hint: string;
  tone: keyof typeof TONES;
  to?: "/admin/pesanan" | "/admin/produk" | "/admin/pengguna";
  delay: number;
}) {
  const shown = useCountUp(value);
  const body = (
    <>
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6",
          TONES[tone],
        )}
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-xs font-medium text-muted-foreground md:text-sm">{label}</p>
      <p className="mt-0.5 truncate font-display text-xl font-bold tabular-nums lg:text-lg xl:text-2xl">
        {format(shown)}
      </p>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
    </>
  );
  const className =
    "group block rounded-3xl border bg-card p-4 shadow-soft animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-500 md:p-5";
  const style = { animationDelay: `${delay}ms` };
  return to ? (
    <Link
      to={to}
      style={style}
      className={cn(
        className,
        "transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md",
      )}
    >
      {body}
    </Link>
  ) : (
    <div style={style} className={className}>
      {body}
    </div>
  );
}
