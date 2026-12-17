import { useNavigate } from "@tanstack/react-router";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  RotateCcw,
  Search,
  Store,
  UserRound,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ProductImage } from "@/components/app/ProductImage";
import { StatusBadge } from "@/components/app/badges";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Ctrl/⌘+K search across admin pages, products, orders, and users. */
export function AdminCommandPalette({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { products, orders, users, resetDemo, logout } = useStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const recentOrders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground",
          className,
        )}
      >
        <Search className="size-4" />
        <span className="hidden lg:inline">Cari apa saja…</span>
        <kbd className="hidden rounded-md border bg-muted px-1.5 py-0.5 font-sans text-[11px] font-semibold sm:inline">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Pencarian cepat admin</DialogTitle>
          <DialogDescription className="sr-only">
            Cari halaman, produk, pesanan, atau pengguna lalu tekan Enter.
          </DialogDescription>
          <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:py-2.5">
            <CommandInput placeholder="Ketik nama produk, invoice, atau pengguna…" />
            <CommandList className="max-h-[60vh]">
              <CommandEmpty>Tidak ada hasil.</CommandEmpty>
              <CommandGroup heading="Halaman">
                {(
                  [
                    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
                    { to: "/admin/produk", label: "Kelola Produk", icon: Package },
                    { to: "/admin/pesanan", label: "Kelola Pesanan", icon: ClipboardList },
                    { to: "/admin/pengguna", label: "Kelola Pengguna", icon: Users },
                    { to: "/", label: "Lihat toko", icon: Store },
                  ] as const
                ).map(({ to, label, icon: Icon }) => (
                  <CommandItem
                    key={to}
                    value={`halaman ${label}`}
                    onSelect={() => run(() => void navigate({ to }))}
                  >
                    <Icon /> {label}
                  </CommandItem>
                ))}
              </CommandGroup>

              <CommandGroup heading="Produk">
                {products.map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`produk ${p.name} ${p.category} ${p.id}`}
                    onSelect={() =>
                      run(() => void navigate({ to: "/admin/produk", search: { q: p.name } }))
                    }
                  >
                    <ProductImage src={p.imageUrl} alt="" className="size-7 rounded-md" />
                    <span className="truncate">{p.name}</span>
                    <CommandShortcut className="tracking-normal">
                      {formatRupiah(p.price)} · stok {p.stock}
                    </CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>

              <CommandGroup heading="Pesanan">
                {recentOrders.map((o) => (
                  <CommandItem
                    key={o.id}
                    value={`pesanan ${o.invoiceCode} ${o.recipientName} ${o.id}`}
                    onSelect={() =>
                      run(
                        () =>
                          void navigate({ to: "/admin/pesanan", search: { q: o.invoiceCode } }),
                      )
                    }
                  >
                    <ClipboardList />
                    <span className="truncate">
                      {o.invoiceCode}{" "}
                      <span className="text-muted-foreground">· {o.recipientName}</span>
                    </span>
                    <span className="ml-auto">
                      <StatusBadge status={o.status} />
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>

              <CommandGroup heading="Pengguna">
                {users.map((u) => (
                  <CommandItem
                    key={u.id}
                    value={`pengguna ${u.name} ${u.email} ${u.id}`}
                    onSelect={() =>
                      run(() => void navigate({ to: "/admin/pengguna", search: { q: u.name } }))
                    }
                  >
                    <UserRound />
                    <span className="truncate">{u.name}</span>
                    <CommandShortcut className="tracking-normal">{u.role}</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>

              <CommandSeparator />
              <CommandGroup heading="Aksi">
                <CommandItem
                  value="aksi reset data demo"
                  onSelect={() =>
                    run(() => {
                      resetDemo();
                      toast.success("Data demo dikembalikan ke awal");
                    })
                  }
                >
                  <RotateCcw /> Reset data demo
                </CommandItem>
                <CommandItem
                  value="aksi keluar logout"
                  onSelect={() =>
                    run(() => {
                      logout();
                      toast.success("Anda sudah keluar");
                      void navigate({ to: "/login" });
                    })
                  }
                >
                  <LogOut /> Keluar
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
