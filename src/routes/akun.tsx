import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, PackageOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ClientLayout } from "@/components/app/ClientLayout";
import { OrderDetailDialog } from "@/components/app/OrderDetailDialog";
import { RoleBadge, StatusBadge, UserAvatar } from "@/components/app/badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/data/types";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/akun")({
  validateSearch: (search: Record<string, unknown>): { tab?: string } => {
    const tab = search["tab"];
    return typeof tab === "string" && tab ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Pesanan Saya & Profil — BelanjaQiu" },
      { name: "description", content: "Pantau status pesanan dan perbarui data akun serta alamat pengiriman Anda." },
      { property: "og:title", content: "Pesanan Saya & Profil — BelanjaQiu" },
      { property: "og:description", content: "Pantau status pesanan dan perbarui data akun serta alamat pengiriman Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AkunPage,
});

function AkunPage() {
  const { tab: rawTab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { currentUser, orders } = useStore();
  const [detail, setDetail] = useState<Order | null>(null);
  const tab = rawTab === "profil" ? "profil" : "pesanan";

  if (!currentUser) {
    return (
      <ClientLayout>
        <div className="mx-auto max-w-md rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
          <h1 className="text-2xl font-bold">Masuk dulu, ya</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih cara masuk. Riwayat pesanan dan profil tampil setelah Anda masuk.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              to="/login"
              search={{ role: "Client" }}
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Masuk sebagai Client
            </Link>
            <Link
              to="/login"
              search={{ role: "Admin" }}
              className="inline-flex h-11 items-center justify-center rounded-full border border-input bg-card px-6 text-sm font-semibold hover:bg-accent"
            >
              Masuk sebagai Admin
            </Link>
          </div>
        </div>
      </ClientLayout>
    );
  }

  const mine = orders.filter((o) => o.clientId === currentUser.id);

  return (
    <ClientLayout>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <UserAvatar name={currentUser.name} className="size-14 text-lg" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold">{currentUser.name}</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <RoleBadge role={currentUser.role} /> Bergabung {formatDate(currentUser.joinedDate)}
          </p>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => void navigate({ to: ".", search: { tab: value } })}
        className="mt-6"
      >
        <TabsList className="h-11 rounded-full p-1">
          <TabsTrigger value="pesanan" className="rounded-full px-5">
            Pesanan Saya
          </TabsTrigger>
          <TabsTrigger value="profil" className="rounded-full px-5">
            Profil
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pesanan" className="mt-5">
          {mine.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
              <PackageOpen className="size-10 text-muted-foreground" />
              <p className="mt-3 font-semibold">Belum ada pesanan</p>
              <p className="mt-1 text-sm text-muted-foreground">Pesanan pertama Anda akan muncul di sini.</p>
            </div>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {mine.map((order) => (
                <li key={order.id} data-testid={`order-${order.invoiceCode}`} className="rounded-3xl border bg-card p-4 shadow-soft md:p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold">{order.invoiceCode}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(order.createdAt)}</p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <Progress status={order.status} />

                  <p className="mt-4 truncate text-sm text-muted-foreground">
                    {order.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
                    <p className="text-lg font-bold tabular-nums text-primary-deep">{formatRupiah(order.total)}</p>
                    <Button variant="outline" className="rounded-full" onClick={() => setDetail(order)}>
                      Lihat detail
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="profil" className="mt-5">
          <ProfileForm key={currentUser.id} />
        </TabsContent>
      </Tabs>

      <OrderDetailDialog order={detail} onOpenChange={(open) => !open && setDetail(null)} />
    </ClientLayout>
  );
}

function Progress({ status }: { status: OrderStatus }) {
  const current = ORDER_STATUSES.indexOf(status);
  return (
    <ol className="mt-4 grid grid-cols-4 gap-1" aria-label={`Progres: ${status}`}>
      {ORDER_STATUSES.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} className="flex flex-col items-center gap-1.5 text-center">
            <span className="flex w-full items-center">
              <span className={cn("h-1 flex-1 rounded-full", index === 0 ? "opacity-0" : done ? "bg-primary" : "bg-border")} />
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {index < current ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  "h-1 flex-1 rounded-full",
                  index === ORDER_STATUSES.length - 1 ? "opacity-0" : index < current ? "bg-primary" : "bg-border",
                )}
              />
            </span>
            <span className={cn("text-[10px] leading-tight sm:text-xs", done ? "font-semibold text-foreground" : "text-muted-foreground")}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ProfileForm() {
  const { currentUser, updateProfile } = useStore();
  const [name, setName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [address, setAddress] = useState(currentUser?.address ?? "");

  // Saved data arrives from the browser after the first paint; pick it up once.
  const savedKey = `${currentUser?.name}|${currentUser?.email}|${currentUser?.phone}|${currentUser?.address}`;
  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setEmail(currentUser.email);
    setPhone(currentUser.phone);
    setAddress(currentUser.address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey]);

  return (
    <form
      className="max-w-2xl rounded-3xl border bg-card p-4 shadow-soft md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const result = updateProfile({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address: address.trim(),
        });
        if (result.ok) toast.success("Profil berhasil diperbarui");
        else toast.error(result.error);
      }}
    >
      <h2 className="text-lg font-bold">Profil akun</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pf-name">Nama</Label>
          <Input id="pf-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-email">Email</Label>
          <Input id="pf-email" type="email" required maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pf-phone">Nomor HP</Label>
          <Input
            id="pf-phone"
            type="tel"
            required
            pattern="[0-9+\-\s]{8,20}"
            title="Isi nomor HP yang benar, 8–20 digit"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pf-address">Alamat utama pengiriman</Label>
          <Textarea id="pf-address" required rows={3} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </div>
      <Button type="submit" className="mt-5 h-11 rounded-full px-6">
        Simpan perubahan
      </Button>
    </form>
  );
}
