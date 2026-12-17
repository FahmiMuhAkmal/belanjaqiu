import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ProductImage } from "@/components/app/ProductImage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, type Category, type Product } from "@/data/types";
import { useStore } from "@/lib/store";

type Errors = Partial<Record<"name" | "price" | "unit" | "stock" | "imageUrl", string>>;

export function ProductFormDialog({
  open,
  product,
  onOpenChange,
}: {
  open: boolean;
  /** null = add a new product */
  product: Product | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {open && (
          <ProductForm
            key={product?.id ?? "new"}
            product={product}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProductForm({ product, onDone }: { product: Product | null; onDone: () => void }) {
  const { addProduct, updateProduct } = useStore();
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<Category>(product?.category ?? CATEGORIES[0]);
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [unit, setUnit] = useState(product?.unit ?? "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const priceNum = Number(price);
    const stockNum = Number(stock);
    const next: Errors = {};
    if (name.trim().length < 3) next.name = "Nama produk minimal 3 huruf.";
    if (!price.trim() || !Number.isInteger(priceNum) || priceNum <= 0)
      next.price = "Harga harus angka bulat di atas 0.";
    if (!unit.trim()) next.unit = "Isi satuan, misalnya 250 gr atau 1 ikat.";
    if (!stock.trim() || !Number.isInteger(stockNum) || stockNum < 0)
      next.stock = "Stok harus angka bulat, minimal 0.";
    if (imageUrl.trim() && !/^https?:\/\//.test(imageUrl.trim()))
      next.imageUrl = "URL gambar harus diawali http:// atau https://.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const input = {
      name: name.trim(),
      category,
      price: priceNum,
      unit: unit.trim(),
      stock: stockNum,
      imageUrl: imageUrl.trim(),
      description: description.trim(),
    };
    if (product) {
      updateProduct(product.id, input);
      toast.success(`${input.name} diperbarui`);
    } else {
      addProduct(input);
      toast.success(`${input.name} ditambahkan ke katalog`);
    }
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="font-display">
          {product ? "Ubah produk" : "Tambah produk"}
        </DialogTitle>
        <DialogDescription>
          {product
            ? "Perubahan langsung tampil di katalog pelanggan."
            : "Produk baru langsung tampil di katalog pelanggan."}
        </DialogDescription>
      </DialogHeader>

      <Field id="product-name" label="Nama produk" error={errors.name}>
        <Input
          id="product-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Bayam Hijau"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="product-category" label="Kategori">
          <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
            <SelectTrigger id="product-category" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="product-unit" label="Satuan" error={errors.unit}>
          <Input
            id="product-unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="1 ikat"
          />
        </Field>
        <Field id="product-price" label="Harga (Rp)" error={errors.price}>
          <Input
            id="product-price"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            placeholder="5000"
          />
        </Field>
        <Field id="product-stock" label="Stok" error={errors.stock}>
          <Input
            id="product-stock"
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
            placeholder="25"
          />
        </Field>
      </div>

      <Field id="product-image" label="URL gambar (opsional)" error={errors.imageUrl}>
        <div className="flex items-center gap-3">
          <ProductImage src={imageUrl.trim()} alt="" className="size-12 shrink-0 rounded-xl" />
          <Input
            id="product-image"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
      </Field>

      <Field id="product-description" label="Deskripsi">
        <Textarea
          id="product-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Segar dipetik pagi hari dari petani lokal."
        />
      </Field>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit">{product ? "Simpan perubahan" : "Tambah produk"}</Button>
      </DialogFooter>
    </form>
  );
}

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
