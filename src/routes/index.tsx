import { createFileRoute } from "@tanstack/react-router";
import { Plus, SearchX, Sunrise, Truck } from "lucide-react";
import { toast } from "sonner";

import { ClientLayout } from "@/components/app/ClientLayout";
import { ProductImage } from "@/components/app/ProductImage";
import { QtyControl } from "@/components/app/QtyControl";
import { StockBadge } from "@/components/app/badges";
import { BANNER_IMAGE } from "@/data/mockData";
import { CATEGORIES, type Product } from "@/data/types";
import { formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TITLE = "BelanjaQiu — Sayur segar & bahan masakan harian";
const DESCRIPTION =
  "Katalog sayur segar, bumbu & rempah, protein, dan bahan pokok. Gratis ongkir untuk belanja di atas Rp 100.000.";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { q?: string; kategori?: string } => {
    const q = search["q"];
    const kategori = search["kategori"];
    return {
      ...(typeof q === "string" && q ? { q } : {}),
      ...(typeof kategori === "string" && kategori ? { kategori } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KatalogPage,
});

function KatalogPage() {
  const { q = "", kategori } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { products } = useStore();

  const active = CATEGORIES.find((c) => c === kategori) ?? null;
  const needle = q.trim().toLowerCase();
  const shown = products.filter(
    (p) => (!active || p.category === active) && (!needle || p.name.toLowerCase().includes(needle)),
  );

  const setQuery = (value: string) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => ({
        ...(prev.kategori ? { kategori: prev.kategori } : {}),
        ...(value ? { q: value } : {}),
      }),
    });

  const setCategory = (value: string | null) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => ({ ...(prev.q ? { q: prev.q } : {}), ...(value ? { kategori: value } : {}) }),
    });

  return (
    <ClientLayout search={{ value: q, onChange: setQuery }}>
      <section className="bg-banner relative overflow-hidden rounded-3xl text-primary-foreground shadow-soft">
        <div className="grid items-center md:grid-cols-[minmax(0,1fr)_42%]">
          <div className="p-6 md:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-promo px-3 py-1 text-xs font-bold uppercase tracking-wide text-promo-foreground">
              <Sunrise className="size-3.5" /> Promo sayur pagi
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
              Dipetik subuh, sampai sebelum Anda mulai masak.
            </h1>
            <p className="mt-3 max-w-md text-sm text-primary-foreground/85 md:text-base">
              Diskon 10% semua belanjaan dengan kode <strong className="font-bold">HEMAT10</strong>.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-semibold md:text-sm">
              <Truck className="size-4" /> Gratis ongkir untuk belanja di atas {formatRupiah(100000)}
            </p>
          </div>
          <img
            src={BANNER_IMAGE}
            alt="Keranjang bambu berisi sayur segar"
            fetchPriority="high"
            className="h-44 w-full object-cover md:h-full md:max-h-80"
          />
        </div>
      </section>

      <div
        role="group"
        aria-label="Filter kategori"
        className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
      >
        {[null, ...CATEGORIES].map((category) => {
          const selected = category === active;
          return (
            <button
              key={category ?? "semua"}
              type="button"
              aria-pressed={selected}
              onClick={() => setCategory(category)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary-soft",
              )}
            >
              {category ?? "Semua"}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold md:text-2xl">{active ?? "Semua bahan"}</h2>
        <p className="text-sm text-muted-foreground">{shown.length} produk</p>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">Bahan yang Anda cari belum ada</p>
          <p className="mt-1 text-sm text-muted-foreground">Coba kata lain atau pilih kategori Semua.</p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((product, index) => (
            <ProductCard key={product.id} product={product} eager={index < 5} />
          ))}
        </ul>
      )}
    </ClientLayout>
  );
}

function ProductCard({ product, eager }: { product: Product; eager: boolean }) {
  const { cart, addToCart, setCartQty } = useStore();
  const qty = cart.find((l) => l.productId === product.id)?.qty ?? 0;
  const soldOut = product.stock <= 0;

  return (
    <li
      data-testid={`product-${product.id}`}
      className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-transform hover:-translate-y-0.5"
    >
      <ProductImage
        src={product.imageUrl}
        alt={product.name}
        eager={eager}
        className={cn("aspect-square w-full", soldOut && "opacity-50 grayscale")}
      />
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{product.category}</p>
        <h3 className="mt-0.5 text-sm font-bold leading-snug md:text-base">{product.name}</h3>
        <p className="mt-1.5 text-base font-bold text-primary-deep md:text-lg">
          {formatRupiah(product.price)}
          <span className="text-xs font-medium text-muted-foreground"> / {product.unit}</span>
        </p>
        <div className="mt-1.5 min-h-6">
          <StockBadge stock={product.stock} />
        </div>
        <div className="mt-auto pt-3">
          {qty > 0 ? (
            <QtyControl
              className="w-full"
              qty={qty}
              name={product.name}
              max={product.stock}
              onChange={(next) => {
                const result = setCartQty(product.id, next);
                if (!result.ok) toast.error(result.error);
              }}
            />
          ) : (
            <button
              type="button"
              disabled={soldOut}
              onClick={() => {
                const result = addToCart(product.id);
                if (result.ok) toast.success(`${product.name} masuk keranjang`);
                else toast.error(result.error);
              }}
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              <Plus className="size-4" /> Keranjang
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
