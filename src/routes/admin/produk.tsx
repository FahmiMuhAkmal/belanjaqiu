import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Minus,
  PackageSearch,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { AdminPageHeader, EmptyState, FilterChips } from "@/components/app/AdminLayout";
import { ProductFormDialog } from "@/components/app/ProductFormDialog";
import { ProductImage } from "@/components/app/ProductImage";
import { SearchInput } from "@/components/app/SearchInput";
import { StockBadge } from "@/components/app/badges";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORIES, type Category, type Product } from "@/data/types";
import { LOW_STOCK_LIMIT, formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/produk")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () => ({ meta: [{ title: "Kelola Produk — Admin BelanjaQiu" }] }),
  component: ProductsPage,
});

type CategoryFilter = "Semua" | "Stok menipis" | Category;
type SortKey = "name" | "price" | "stock";
type Sort = { key: SortKey; dir: "asc" | "desc" } | null;

function ProductsPage() {
  const { products, deleteProduct, restoreProduct, setProductStock } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const [sort, setSort] = useState<Sort>(null);
  const [flash, setFlash] = useState<string | null>(null);

  // Follow URL changes (e.g. from the Ctrl+K palette) while staying on this page.
  useEffect(() => setQuery(search.q ?? ""), [search.q]);

  const onQuery = (q: string) => {
    setQuery(q);
    void navigate({ replace: true, search: q.trim() ? { q } : {} });
  };

  const toggleSort = (key: SortKey) =>
    setSort((s) =>
      s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null,
    );

  const changeStock = (p: Product, delta: number) => {
    setProductStock(p.id, p.stock + delta);
    setFlash(p.id);
  };
  const [filter, setFilter] = useState<CategoryFilter>("Semua");
  const [form, setForm] = useState<{ open: boolean; product: Product | null }>({
    open: false,
    product: null,
  });
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const lowStockCount = products.filter((p) => p.stock <= LOW_STOCK_LIMIT).length;
  const options: { value: CategoryFilter; label: string; count: number }[] = [
    { value: "Semua", label: "Semua", count: products.length },
    ...CATEGORIES.map((c) => ({
      value: c,
      label: c,
      count: products.filter((p) => p.category === c).length,
    })),
    { value: "Stok menipis", label: "Stok menipis", count: lowStockCount },
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = products.filter((p) => {
      if (filter === "Stok menipis" && p.stock > LOW_STOCK_LIMIT) return false;
      if (filter !== "Semua" && filter !== "Stok menipis" && p.category !== filter) return false;
      return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
    if (!sort) return rows;
    const sign = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) =>
      sort.key === "name"
        ? sign * a.name.localeCompare(b.name, "id")
        : sign * (a[sort.key] - b[sort.key]),
    );
  }, [products, query, filter, sort]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Kelola Produk"
        description={`${products.length} produk di katalog · ${lowStockCount} stok menipis`}
        actions={
          <Button className="rounded-full" onClick={() => setForm({ open: true, product: null })}>
            <Plus /> Tambah produk
          </Button>
        }
      />

      <div className="space-y-3">
        <SearchInput
          value={query}
          onChange={onQuery}
          placeholder="Cari nama produk atau kategori"
          label="Cari produk"
          className="md:max-w-sm"
        />
        <FilterChips
          label="Filter kategori"
          options={options}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        {visible.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="Produk tidak ditemukan"
            hint="Coba kata kunci atau filter lain."
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortableHead
                    label="Produk"
                    sortKey="name"
                    sort={sort}
                    onSort={toggleSort}
                    className="pl-4 md:pl-6"
                  />
                  <TableHead className="hidden md:table-cell">Kategori</TableHead>
                  <SortableHead
                    label="Harga"
                    sortKey="price"
                    sort={sort}
                    onSort={toggleSort}
                    className="text-right"
                    align="end"
                  />
                  <SortableHead label="Stok" sortKey="stock" sort={sort} onSort={toggleSort} />
                  <TableHead className="pr-4 text-right md:pr-6">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((p) => (
                  <TableRow key={p.id} className="animate-in fade-in duration-300">
                    <TableCell className="pl-4 md:pl-6">
                      <div className="flex min-w-48 items-center gap-3">
                        <ProductImage
                          src={p.imageUrl}
                          alt=""
                          className="size-11 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{p.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.unit}
                            <span className="md:hidden"> · {p.category}</span>
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {p.category}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                      {formatRupiah(p.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex min-w-36 items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7 rounded-full"
                          aria-label={`Kurangi stok ${p.name}`}
                          disabled={p.stock === 0}
                          onClick={() => changeStock(p, -1)}
                        >
                          <Minus />
                        </Button>
                        <span
                          key={flash === p.id ? `${p.id}-${p.stock}` : p.id}
                          className={cn("inline-flex rounded-full", flash === p.id && "animate-flash")}
                        >
                          <StockBadge stock={p.stock} />
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-7 rounded-full"
                          aria-label={`Tambah stok ${p.name}`}
                          onClick={() => changeStock(p, 1)}
                        >
                          <Plus />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="pr-4 md:pr-6">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Ubah ${p.name}`}
                          onClick={() => setForm({ open: true, product: p })}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${p.name}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setToDelete(p)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <ProductFormDialog
        open={form.open}
        product={form.product}
        onOpenChange={(open) => setForm((f) => ({ ...f, open }))}
      />

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Produk hilang dari katalog dan keranjang pelanggan. Riwayat pesanan lama tetap
              tersimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (!toDelete) return;
                const removed = toDelete;
                const index = products.findIndex((p) => p.id === removed.id);
                deleteProduct(removed.id);
                toast.success(`${removed.name} dihapus`, {
                  duration: 6000,
                  action: {
                    label: "Urungkan",
                    onClick: () => {
                      restoreProduct(removed, index);
                      toast.success(`${removed.name} dikembalikan`);
                    },
                  },
                });
                setToDelete(null);
              }}
            >
              Hapus produk
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SortableHead({
  label,
  sortKey,
  sort,
  onSort,
  className,
  align = "start",
}: {
  label: ReactNode;
  sortKey: SortKey;
  sort: Sort;
  onSort: (key: SortKey) => void;
  className?: string;
  align?: "start" | "end";
}) {
  const active = sort?.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <TableHead
      className={className}
      aria-sort={!active ? "none" : sort.dir === "asc" ? "ascending" : "descending"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-md py-1 font-medium transition-colors hover:text-foreground",
          align === "end" && "flex-row-reverse",
          active && "text-foreground",
        )}
      >
        {label}
        <Icon className={cn("size-3.5", !active && "opacity-50")} />
      </button>
    </TableHead>
  );
}
