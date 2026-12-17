import { Link, useLocation, useNavigate, useSearch } from "@tanstack/react-router";
import { ClipboardList, LogIn, LogOut, RotateCcw, ShoppingBasket, Store, UserRound, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/app/Logo";
import { SearchInput } from "@/components/app/SearchInput";
import { BackToTop } from "@/components/app/StoreExtras";
import { UserAvatar } from "@/components/app/badges";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRupiah } from "@/lib/pricing";
import { CART_BUMP_EVENT } from "@/lib/fly-to-cart";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function ClientLayout({ children, search }: { children: ReactNode; search?: SearchProps }) {
  const { cartCount, cartSubtotal, currentUser, logout, resetDemo } = useStore();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const params = useSearch({ strict: false });
  const tab = params.tab === "profil" ? "profil" : "pesanan";
  const [bump, setBump] = useState(0);

  useEffect(() => {
    const onBump = () => setBump((n) => n + 1);
    window.addEventListener(CART_BUMP_EVENT, onBump);
    return () => window.removeEventListener(CART_BUMP_EVENT, onBump);
  }, []);
  const bumpClass = bump > 0 ? "animate-cart-bump" : "";

  const onCatalog = pathname === "/";
  const onOrders = pathname === "/akun" && tab === "pesanan";
  const onProfile = pathname === "/akun" && tab === "profil";
  const onCart = pathname === "/keranjang";

  const navLink = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
      active ? "bg-primary-soft text-primary-deep" : "text-muted-foreground hover:text-foreground",
    );
  const tabLink = (active: boolean) =>
    cn(
      "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
      active ? "text-primary" : "text-muted-foreground",
    );

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2.5 px-4 py-3">
          <Link to="/" aria-label="BelanjaQiu, ke katalog" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
            <Link to="/" className={navLink(onCatalog)}>
              Katalog
            </Link>
            <Link to="/akun" search={{ tab: "pesanan" }} className={navLink(onOrders)}>
              Pesanan Saya
            </Link>
            <Link to="/akun" search={{ tab: "profil" }} className={navLink(onProfile)}>
              Profil
            </Link>
          </nav>

          <SearchInput
            className="order-last w-full md:order-none md:w-auto md:flex-1"
            label="Cari bahan masakan"
            placeholder="Cari bayam, bawang, ayam…"
            value={search?.value ?? ""}
            {...(search
              ? { onChange: search.onChange }
              : {
                  onSubmit: (value: string) => {
                    void navigate({ to: "/", search: value.trim() ? { q: value.trim() } : {} });
                  },
                })}
          />

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Link
              to="/keranjang"
              aria-label={`Keranjang, ${cartCount} item`}
              className="relative inline-flex h-10 items-center gap-2 rounded-full bg-primary px-3 text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span key={bump} data-cart-target className={cn("relative inline-flex", bumpClass)}>
                <ShoppingBasket className="size-5" />
                {cartCount > 0 && (
                  <span
                    data-testid="cart-badge"
                    className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-promo px-1 text-[11px] font-bold text-promo-foreground ring-2 ring-primary"
                  >
                    {cartCount}
                  </span>
                )}
              </span>
              <span data-testid="cart-total" className="hidden text-sm font-semibold tabular-nums sm:inline">
                {formatRupiah(cartSubtotal)}
              </span>
            </Link>

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Menu akun ${currentUser.name}`}
                  className="cursor-pointer rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <UserAvatar name={currentUser.name} className="size-10" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel>
                    <p className="truncate">{currentUser.name}</p>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {currentUser.email} · {currentUser.role}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/akun" search={{ tab: "pesanan" }}>
                      <ClipboardList /> Pesanan Saya
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/akun" search={{ tab: "profil" }}>
                      <UserRound /> Profil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/login">
                      <Users /> Ganti akun
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      resetDemo();
                      toast.success("Data demo dikembalikan ke awal");
                    }}
                  >
                    <RotateCcw /> Reset data demo
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      logout();
                      toast.success("Anda sudah keluar");
                      void navigate({ to: "/login" });
                    }}
                  >
                    <LogOut /> Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-input bg-card px-3 text-sm font-semibold hover:bg-accent"
              >
                <LogIn className="size-4" /> Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      <main
        key={pathname}
        className="mx-auto max-w-7xl px-4 py-5 animate-in fade-in slide-in-from-bottom-2 duration-500 md:py-8"
      >
        {children}
      </main>

      <BackToTop />

      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card/95 backdrop-blur-md md:hidden"
      >
        <Link to="/" className={tabLink(onCatalog)}>
          <Store className="size-5" /> Katalog
        </Link>
        <Link to="/keranjang" className={tabLink(onCart)}>
          <span key={bump} className={cn("relative", bumpClass)}>
            <ShoppingBasket className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-promo px-1 text-[10px] font-bold text-promo-foreground">
                {cartCount}
              </span>
            )}
          </span>
          Keranjang
        </Link>
        <Link to="/akun" search={{ tab: "pesanan" }} className={tabLink(onOrders)}>
          <ClipboardList className="size-5" /> Pesanan
        </Link>
        <Link to="/akun" search={{ tab: "profil" }} className={tabLink(onProfile)}>
          <UserRound className="size-5" /> Profil
        </Link>
      </nav>
    </div>
  );
}
