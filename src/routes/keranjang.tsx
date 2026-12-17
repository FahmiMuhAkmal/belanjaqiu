import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, ShoppingBasket, TicketPercent, Trash2, Truck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ClientLayout } from "@/components/app/ClientLayout";
import { ProductImage } from "@/components/app/ProductImage";
import { QtyControl } from "@/components/app/QtyControl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PROMOS } from "@/data/mockData";
import {
  DELIVERY_SLOTS,
  PAYMENT_METHODS,
  type DeliverySlot,
  type Order,
  type PaymentMethod,
} from "@/data/types";
import { FREE_SHIPPING_ABOVE, calcTotals, findPromo, formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/keranjang")({
  head: () => ({
    meta: [
      { title: "Keranjang & Checkout — BelanjaQiu" },
      { name: "description", content: "Periksa keranjang, pakai kode promo, pilih jadwal antar, dan selesaikan pesanan." },
      { property: "og:title", content: "Keranjang & Checkout — BelanjaQiu" },
      { property: "og:description", content: "Periksa keranjang, pakai kode promo, pilih jadwal antar, dan selesaikan pesanan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KeranjangPage,
});

const PAYMENT_HINT: Record<PaymentMethod, string> = {
  QRIS: "Pindai kode QRIS dari aplikasi bank atau e-wallet",
  "Transfer Bank": "Transfer ke rekening BelanjaQiu, lalu kirim bukti",
  COD: "Bayar tunai saat pesanan tiba",
};

const optionCard =
  "flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-3 text-sm transition-colors has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:ring-3 has-focus-visible:ring-ring/30";

function KeranjangPage() {
  const { cartItems, currentUser, setCartQty, setCartNote, removeFromCart, placeOrder } = useStore();
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState<DeliverySlot>(DELIVERY_SLOTS[0]);
  const [payment, setPayment] = useState<PaymentMethod>(PAYMENT_METHODS[0]);

  const userId = currentUser?.id;
  useEffect(() => {
    if (!currentUser) return;
    setRecipientName(currentUser.name);
    setPhone(currentUser.phone);
    setAddress(currentUser.address);
    // Refill only when the signed-in account changes, not on every profile edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const promo = promoCode ? findPromo(PROMOS, promoCode) : null;
  const totals = calcTotals(
    cartItems.map((i) => ({ price: i.product.price, qty: i.qty })),
    promo,
  );
  const toFreeShipping = FREE_SHIPPING_ABOVE - totals.subtotal;

  if (placed) return <OrderPlaced order={placed} />;

  if (cartItems.length === 0) {
    return (
      <ClientLayout>
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-16 text-center">
          <ShoppingBasket className="size-12 text-primary" />
          <h1 className="mt-4 text-2xl font-bold">Keranjang masih kosong</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pilih sayur dan bahan masakan dari katalog dulu.</p>
          <Link
            to="/"
            className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Mulai belanja
          </Link>
        </div>
      </ClientLayout>
    );
  }

  const applyPromo = () => {
    const found = findPromo(PROMOS, promoInput);
    if (!found) {
      toast.error("Kode promo tidak dikenal.");
      return;
    }
    setPromoCode(found.code);
    setPromoInput("");
    toast.success(`Kode ${found.code} dipakai: ${found.description}`);
  };

  const submit = () => {
    const result = placeOrder({
      recipientName,
      phone,
      address,
      deliverySlot: slot,
      paymentMethod: payment,
      promoCode,
    });
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setPlaced(result.value);
    toast.success(`Pesanan ${result.value.invoiceCode} berhasil dibuat`);
    window.scrollTo({ top: 0 });
  };

  return (
    <ClientLayout>
      <h1 className="text-2xl font-bold md:text-3xl">Keranjang & Checkout</h1>

      <div className="mt-5 grid gap-6 pb-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:pb-0">
        <div className="space-y-6">
          <section aria-labelledby="cart-items" className="rounded-3xl border bg-card p-4 shadow-soft md:p-6">
            <h2 id="cart-items" className="text-lg font-bold">
              Isi keranjang
            </h2>
            <ul className="mt-3 divide-y">
              {cartItems.map((item) => (
                <li key={item.productId} data-testid={`cart-${item.productId}`} className="py-4 first:pt-1 last:pb-1">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <ProductImage
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="size-20 rounded-xl md:size-24"
                    />
                    <div className="min-w-0">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatRupiah(item.product.price)} / {item.product.unit}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.product.name}`}
                          onClick={() => {
                            removeFromCart(item.productId);
                            toast.success(`${item.product.name} dihapus dari keranjang`);
                          }}
                          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <QtyControl
                          qty={item.qty}
                          name={item.product.name}
                          max={item.product.stock}
                          onChange={(next) => {
                            const result = setCartQty(item.productId, next);
                            if (!result.ok) toast.error(result.error);
                          }}
                        />
                        <p className="font-bold tabular-nums text-primary-deep">
                          {formatRupiah(item.qty * item.product.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Input
                    aria-label={`Catatan untuk ${item.product.name}`}
                    placeholder='Catatan, mis. "cabai dipisah" atau "ayam potong 8"'
                    value={item.note}
                    maxLength={120}
                    onChange={(e) => setCartNote(item.productId, e.target.value)}
                    className="mt-3 h-9 rounded-full bg-muted/60 text-sm"
                  />
                </li>
              ))}
            </ul>
          </section>

          <form
            id="checkout-form"
            aria-labelledby="checkout-title"
            className="rounded-3xl border bg-card p-4 shadow-soft md:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <h2 id="checkout-title" className="text-lg font-bold">
              Data pengiriman
            </h2>

            {!currentUser && (
              <p className="mt-3 rounded-2xl bg-promo-soft p-3 text-sm text-status-pending">
                Anda belum masuk.{" "}
                <Link to="/login" className="font-semibold underline">
                  Masuk dulu
                </Link>{" "}
                supaya pesanan tercatat di akun Anda.
              </p>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="co-name">Nama penerima</Label>
                <Input id="co-name" required maxLength={80} value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-phone">Nomor WhatsApp</Label>
                <Input
                  id="co-phone"
                  required
                  type="tel"
                  inputMode="tel"
                  pattern="[0-9+\-\s]{8,20}"
                  title="Isi nomor WhatsApp yang benar, 8–20 digit"
                  placeholder="0812-3456-7890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="co-address">Alamat pengiriman lengkap</Label>
                <Textarea
                  id="co-address"
                  required
                  minLength={10}
                  maxLength={300}
                  rows={3}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, patokan"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-semibold">Jadwal antar</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {DELIVERY_SLOTS.map((option) => (
                  <label key={option} className={optionCard}>
                    <input
                      type="radio"
                      name="slot"
                      className="mt-0.5 accent-primary"
                      checked={slot === option}
                      onChange={() => setSlot(option)}
                    />
                    <span className="font-medium">{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="text-sm font-semibold">Metode pembayaran</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {PAYMENT_METHODS.map((option) => (
                  <label key={option} className={optionCard}>
                    <input
                      type="radio"
                      name="payment"
                      className="mt-0.5 accent-primary"
                      checked={payment === option}
                      onChange={() => setPayment(option)}
                    />
                    <span>
                      <span className="block font-medium">{option}</span>
                      <span className="block text-xs text-muted-foreground">{PAYMENT_HINT[option]}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="summary-title" className="rounded-3xl border bg-card p-4 shadow-soft md:p-6">
            <h2 id="summary-title" className="text-lg font-bold">
              Ringkasan belanja
            </h2>

            <div className="mt-4">
              <Label htmlFor="promo-code" className="flex items-center gap-1.5">
                <TicketPercent className="size-4 text-promo" /> Kode promo
              </Label>
              {promo ? (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-promo/40 bg-promo-soft p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-status-pending">{promo.code}</p>
                    <p className="text-xs text-muted-foreground">{promo.description}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Lepas kode promo"
                    onClick={() => setPromoCode(null)}
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-promo/20"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Input
                    id="promo-code"
                    placeholder="HEMAT10"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        applyPromo();
                      }
                    }}
                    className="rounded-full uppercase"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    disabled={!promoInput.trim()}
                    className="h-9 shrink-0 cursor-pointer rounded-full border border-primary px-4 text-sm font-semibold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Pakai
                  </button>
                </div>
              )}
              <p className="mt-2 text-xs text-muted-foreground">Coba HEMAT10 atau GRATISONGKIR.</p>
            </div>

            <dl className="mt-5 space-y-2 text-sm">
              <SummaryRow label="Subtotal belanja" value={formatRupiah(totals.subtotal)} testId="sum-subtotal" />
              <SummaryRow
                label="Diskon promo"
                value={totals.discount > 0 ? `-${formatRupiah(totals.discount)}` : formatRupiah(0)}
                testId="sum-discount"
                highlight={totals.discount > 0}
              />
              <SummaryRow
                label="Ongkos kirim"
                value={formatRupiah(totals.shippingFee)}
                testId="sum-shipping"
              />
              <div className="flex items-baseline justify-between border-t pt-3">
                <dt className="text-base font-bold">Total Akhir</dt>
                <dd data-testid="sum-total" className="text-xl font-bold tabular-nums text-primary-deep">
                  {formatRupiah(totals.total)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 flex items-start gap-2 rounded-2xl bg-primary-soft p-3 text-xs text-primary-deep">
              <Truck className="mt-0.5 size-4 shrink-0" />
              {toFreeShipping >= 0
                ? `Tambah belanja lebih dari ${formatRupiah(toFreeShipping)} lagi untuk gratis ongkir.`
                : "Selamat, belanja Anda sudah gratis ongkir."}
            </p>

            <button
              type="submit"
              form="checkout-form"
              className="mt-4 hidden h-12 w-full cursor-pointer items-center justify-center rounded-full bg-promo text-base font-bold text-promo-foreground shadow-soft transition-colors hover:bg-promo/90 lg:inline-flex"
            >
              Checkout · {formatRupiah(totals.total)}
            </button>
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-[57px] z-30 border-t bg-card/95 px-4 py-3 backdrop-blur-md md:bottom-0 lg:hidden">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Total Akhir</p>
            <p className="truncate text-lg font-bold tabular-nums text-primary-deep">{formatRupiah(totals.total)}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            className="h-11 cursor-pointer rounded-full bg-promo px-6 text-sm font-bold text-promo-foreground hover:bg-promo/90"
          >
            Checkout
          </button>
        </div>
      </div>
    </ClientLayout>
  );
}

function SummaryRow({
  label,
  value,
  testId,
  highlight = false,
}: {
  label: string;
  value: string;
  testId: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd data-testid={testId} className={highlight ? "font-semibold tabular-nums text-promo" : "tabular-nums"}>
        {value}
      </dd>
    </div>
  );
}

function OrderPlaced({ order }: { order: Order }) {
  return (
    <ClientLayout>
      <div className="mx-auto max-w-lg rounded-3xl border bg-card p-6 text-center shadow-soft md:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <BadgeCheck className="size-9" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Pesanan berhasil dibuat</h1>
        <p className="mt-1 text-sm text-muted-foreground">Terima kasih, {order.recipientName}. Simpan nomor invoice Anda.</p>

        <p
          data-testid="invoice-code"
          className="mx-auto mt-5 inline-block rounded-2xl border border-dashed border-primary/50 bg-primary-soft px-5 py-3 font-display text-2xl font-bold tracking-wide text-primary-deep"
        >
          {order.invoiceCode}
        </p>

        <dl className="mt-6 space-y-2 rounded-2xl bg-muted p-4 text-left text-sm">
          <Line label="Jumlah barang" value={`${order.items.reduce((n, i) => n + i.qty, 0)} item`} />
          <Line label="Jadwal antar" value={order.deliverySlot} />
          <Line label="Pembayaran" value={order.paymentMethod} />
          <Line label="Status" value={order.status} />
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <dt>Total Akhir</dt>
            <dd className="tabular-nums">{formatRupiah(order.total)}</dd>
          </div>
        </dl>

        <p className="mt-4 text-sm text-muted-foreground">
          {order.paymentMethod === "COD"
            ? "Siapkan uang tunai saat kurir tiba. Pesanan Anda langsung kami kemas."
            : `${PAYMENT_HINT[order.paymentMethod]}. Pesanan dikemas setelah pembayaran diterima.`}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to="/akun"
            search={{ tab: "pesanan" }}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Lihat Riwayat Pesanan
          </Link>
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-input px-6 text-sm font-semibold hover:bg-accent"
          >
            Belanja lagi
          </Link>
        </div>
      </div>
    </ClientLayout>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
