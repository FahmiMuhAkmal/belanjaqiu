import { createFileRoute } from "@tanstack/react-router";
import { PackageSearch, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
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

export const Route = createFileRoute("/admin/produk")({
  head: () => ({ meta: [{ title: "Kelola Produk — Admin BelanjaQiu" }] }),
  component: ProductsPage,
});

type CategoryFilter = "Semua" | "Stok menipis" | Category;

function ProductsPage() {
  const { products, deleteProduct } = useStore();
  const [query, setQuery] = useState("");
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
    return products.filter((p) => {
      if (filter === "Stok menipis" && p.stock > LOW_STOCK_LIMIT) return false;
      if (filter !== "Semua" && filter !== "Stok menipis" && p.category !== filter) return false;
      return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [products, query, filter]);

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
          onChange={setQuery}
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
                  <TableHead className="pl-4 md:pl-6">Produk</TableHead>
                  <TableHead className="hidden md:table-cell">Kategori</TableHead>
                  <TableHead className="text-right">Harga</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead className="pr-4 text-right md:pr-6">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((p) => (
                  <TableRow key={p.id}>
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
                      <StockBadge stock={p.stock} />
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
                deleteProduct(toDelete.id);
                toast.success(`${toDelete.name} dihapus`);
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
