import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownWideNarrow, Eye, Plus, SearchX, Sunrise, Truck } from "lucide-react";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { ClientLayout } from "@/components/app/ClientLayout";
import { ProductImage } from "@/components/app/ProductImage";
import { ProductQuickView } from "@/components/app/ProductQuickView";
import { QtyControl } from "@/components/app/QtyControl";
import { PromoCountdown } from "@/components/app/StoreExtras";
import { StockBadge } from "@/components/app/badges";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BANNER_IMAGE } from "@/data/mockData";
import { CATEGORIES, type Product } from "@/data/types";
import { useReveal } from "@/hooks/use-motion";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const SORTS = {
  rekomendasi: "Rekomendasi",
  termurah: "Harga termurah",
  termahal: "Harga termahal",
  nama: "Nama A–Z",
} as const;
type SortKey = keyof typeof SORTS;

function sortProducts(list: Product[], sort: SortKey): Product[] {
  if (sort === "rekomendasi") return list;
  const sorted = [...list];
  if (sort === "termurah") sorted.sort((a, b) => a.price - b.price);
  if (sort === "termahal") sorted.sort((a, b) => b.price - a.price);
  if (sort === "nama") sorted.sort((a, b) => a.name.localeCompare(b.name, "id"));
  return sorted;
}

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
  const [sort, setSort] = useState<SortKey>("rekomendasi");
  const [quickView, setQuickView] = useState<Product | null>(null);

  const active = CATEGORIES.find((c) => c === kategori) ?? null;
  const needle = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      sortProducts(
        products.filter(
          (p) =>
            (!active || p.category === active) &&
            (!needle || p.name.toLowerCase().includes(needle)),
        ),
        sort,
      ),
    [products, active, needle, sort],
  );
  // Keep the dialog in sync with live stock after adding to the cart.
  const quickProduct = quickView ? (products.find((p) => p.id === quickView.id) ?? null) : null;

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
      <section className="bg-banner group/banner relative overflow-hidden rounded-3xl text-primary-foreground shadow-soft animate-in fade-in zoom-in-[0.98] duration-700">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 size-56 rounded-full bg-primary-foreground/10 blur-2xl animate-float-slow"
        />
        <div className="grid items-center md:grid-cols-[minmax(0,1fr)_42%]">
          <div className="relative p-6 md:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-promo px-3 py-1 text-xs font-bold uppercase tracking-wide text-promo-foreground animate-in fade-in slide-in-from-left-4 duration-500">
              <Sunrise className="size-3.5" /> Promo sayur pagi
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight animate-in fade-in slide-in-from-bottom-3 duration-700 md:text-5xl">
              Dipetik subuh, sampai sebelum Anda mulai masak.
            </h1>
            <p className="mt-3 max-w-md text-sm text-primary-foreground/85 md:text-base">
              Diskon 10% semua belanjaan dengan kode{" "}
              <button
                type="button"
                title="Klik untuk menyalin"
                onClick={() => {
                  void navigator.clipboard?.writeText("HEMAT10").then(
                    () => toast.success("Kode HEMAT10 disalin. Tempel saat checkout."),
                    () => toast.info("Kode promo: HEMAT10"),
                  );
                }}
                className="cursor-pointer rounded-md border border-dashed border-primary-foreground/60 px-1.5 font-bold transition-colors hover:bg-primary-foreground/15"
              >
                HEMAT10
              </button>
              .
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-semibold md:text-sm">
              <Truck className="size-4" /> Gratis ongkir untuk belanja di atas {formatRupiah(100000)}
            </p>
            <PromoCountdown className="mt-4" />
          </div>
          <div className="h-44 overflow-hidden md:h-full md:max-h-96">
            <img
              src={BANNER_IMAGE}
              alt="Keranjang bambu berisi sayur segar"
              fetchPriority="high"
              className="h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover/banner:scale-105"
            />
          </div>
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

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="text-xl font-bold md:text-2xl">{active ?? "Semua bahan"}</h2>
          <p className="text-sm text-muted-foreground">{shown.length} produk</p>
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger aria-label="Urutkan produk" className="h-9 w-auto gap-2 rounded-full bg-card">
            <ArrowDownWideNarrow className="size-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {(Object.keys(SORTS) as SortKey[]).map((key) => (
              <SelectItem key={key} value={key}>
                {SORTS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
            <ProductCard
              key={product.id}
              product={product}
              eager={index < 5}
              delay={(index % 5) * 70}
              onOpen={() => setQuickView(product)}
            />
          ))}
        </ul>
      )}

      <ProductQuickView
        product={quickProduct}
        onSelect={setQuickView}
        onOpenChange={(open) => !open && setQuickView(null)}
      />
    </ClientLayout>
  );
}

function ProductCard({
  product,
  eager,
  delay,
  onOpen,
}: {
  product: Product;
  eager: boolean;
  delay: number;
  onOpen: () => void;
}) {
  const { cart, addToCart, setCartQty } = useStore();
  const [ref, shown] = useReveal<HTMLLIElement>();
  const imageBox = useRef<HTMLDivElement>(null);
  const qty = cart.find((l) => l.productId === product.id)?.qty ?? 0;
  const soldOut = product.stock <= 0;

  return (
    <li
      ref={ref}
      data-shown={shown}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      data-testid={`product-${product.id}`}
      className="reveal group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-[box-shadow,border-color] hover:border-primary/30 hover:shadow-lg"
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Lihat detail ${product.name}`}
        className="relative block cursor-pointer overflow-hidden"
      >
        <div ref={imageBox}>
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            eager={eager}
            className={cn(
              "aspect-square w-full transition-transform duration-500 group-hover:scale-110",
              soldOut && "opacity-50 grayscale",
            )}
          />
        </div>
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-1.5 bg-primary-deep/85 py-2 text-xs font-semibold text-primary-foreground backdrop-blur transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
          <Eye className="size-4" /> Lihat cepat
        </span>
      </button>
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">{product.category}</p>
        <h3 className="mt-0.5 text-sm font-bold leading-snug md:text-base">
          <button type="button" onClick={onOpen} className="cursor-pointer text-left hover:text-primary">
            {product.name}
          </button>
        </h3>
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
                if (result.ok) {
                  flyToCart(imageBox.current?.firstElementChild as HTMLElement | null);
                  toast.success(`${product.name} masuk keranjang`);
                } else toast.error(result.error);
              }}
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              <Plus className="size-4" /> Keranjang
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
