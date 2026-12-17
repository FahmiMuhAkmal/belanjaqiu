import { Check, Minus, Plus, ShoppingBasket } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ProductImage } from "@/components/app/ProductImage";
import { StockBadge } from "@/components/app/badges";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Product } from "@/data/types";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductQuickView({
  product,
  onSelect,
  onOpenChange,
}: {
  product: Product | null;
  onSelect: (product: Product) => void;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={product !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-3xl">
        {product && <QuickViewBody key={product.id} product={product} onSelect={onSelect} />}
      </DialogContent>
    </Dialog>
  );
}

function QuickViewBody({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (product: Product) => void;
}) {
  const { products, cart, setCartQty } = useStore();
  const imageRef = useRef<HTMLDivElement>(null);
  const inCart = cart.find((l) => l.productId === product.id)?.qty ?? 0;
  const room = Math.max(0, product.stock - inCart);
  const [qty, setQty] = useState(room > 0 ? 1 : 0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty((q) => Math.min(Math.max(q, room > 0 ? 1 : 0), room));
  }, [room]);

  const similar = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const add = () => {
    if (qty <= 0) return;
    const result = setCartQty(product.id, inCart + qty);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    flyToCart(imageRef.current?.firstElementChild as HTMLElement | null);
    toast.success(`${qty} ${product.unit} ${product.name} masuk keranjang`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const stepBtn =
    "flex size-10 cursor-pointer items-center justify-center rounded-full text-primary-deep transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="grid md:grid-cols-2">
      <div ref={imageRef} className="relative overflow-hidden bg-primary-soft md:rounded-l-lg">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          eager
          className="aspect-square w-full animate-in fade-in zoom-in-95 duration-500 md:absolute md:inset-0 md:aspect-auto md:h-full"
        />
        <span className="absolute left-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-primary backdrop-blur">
          {product.category}
        </span>
      </div>

      <div className="flex flex-col p-5 md:p-6">
        <DialogTitle className="pr-8 font-display text-2xl font-bold leading-tight">
          {product.name}
        </DialogTitle>
        <p className="mt-2 text-2xl font-bold text-primary-deep">
          {formatRupiah(product.price)}
          <span className="text-sm font-medium text-muted-foreground"> / {product.unit}</span>
        </p>
        <div className="mt-2">
          <StockBadge stock={product.stock} />
        </div>
        <DialogDescription className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {product.description || "Bahan pilihan, dikemas rapi dan diantar segar ke rumah Anda."}
        </DialogDescription>

        <div className="mt-5 flex items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary-soft">
            <button
              type="button"
              className={stepBtn}
              aria-label="Kurangi jumlah"
              disabled={qty <= 1}
              onClick={() => setQty((q) => q - 1)}
            >
              <Minus className="size-4" />
            </button>
            <span className="min-w-10 text-center font-bold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className={stepBtn}
              aria-label="Tambah jumlah"
              disabled={qty >= room}
              onClick={() => setQty((q) => q + 1)}
            >
              <Plus className="size-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            Subtotal{" "}
            <span className="font-bold text-foreground tabular-nums">
              {formatRupiah(qty * product.price)}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={qty <= 0}
          onClick={add}
          className={cn(
            "mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
            added
              ? "bg-status-done text-primary-foreground"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {added ? (
            <>
              <Check className="size-4 animate-in zoom-in" /> Ditambahkan
            </>
          ) : (
            <>
              <ShoppingBasket className="size-4" />
              {room > 0 ? "Tambah ke keranjang" : "Stok di keranjang sudah maksimal"}
            </>
          )}
        </button>
        {inCart > 0 && (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Sudah ada {inCart} {product.unit} di keranjang
          </p>
        )}

        {similar.length > 0 && (
          <div className="mt-6 border-t pt-4">
            <p className="text-sm font-semibold">Bahan serupa</p>
            <ul className="mt-2 grid grid-cols-4 gap-2">
              {similar.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(p)}
                    className="group w-full cursor-pointer text-left"
                    aria-label={`Lihat ${p.name}`}
                  >
                    <div className="overflow-hidden rounded-xl">
                      <ProductImage
                        src={p.imageUrl}
                        alt=""
                        className="aspect-square w-full transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                    <p className="mt-1 truncate text-[11px] font-medium">{p.name}</p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
