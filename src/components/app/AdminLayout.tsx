import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  RotateCcw,
  ShieldAlert,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { AdminCommandPalette } from "@/components/app/AdminCommandPalette";
import { Logo } from "@/components/app/Logo";
import { RoleSwitch } from "@/components/app/RoleSwitch";
import { UserAvatar } from "@/components/app/badges";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNow } from "@/hooks/use-motion";
import { formatDate, toLocalStamp } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

function greetingFor(hour: number) {
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function AdminGreeting({ name }: { name: string }) {
  const now = useNow();
  if (!now) {
    return (
      <p className="text-sm text-muted-foreground">
        Selamat bekerja, <span className="font-semibold text-foreground">{name}</span>
      </p>
    );
  }
  const stamp = toLocalStamp(now);
  return (
    <div className="leading-tight">
      <p className="text-sm text-muted-foreground">
        {greetingFor(now.getHours())},{" "}
        <span className="font-semibold text-foreground">{name}</span> 👋
      </p>
      <p className="text-xs text-muted-foreground">
        {DAYS[now.getDay()]}, {formatDate(stamp)} ·{" "}
        <span className="font-semibold tabular-nums text-foreground">
          {stamp.slice(11).replaceAll(":", ".")}
        </span>
      </p>
    </div>
  );
}

type AdminPath = "/admin" | "/admin/produk" | "/admin/pesanan" | "/admin/pengguna";

const NAV: { to: AdminPath; label: string; short: string; icon: LucideIcon }[] = [
  { to: "/admin", label: "Dashboard", short: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/produk", label: "Kelola Produk", short: "Produk", icon: Package },
  { to: "/admin/pesanan", label: "Kelola Pesanan", short: "Pesanan", icon: ClipboardList },
  { to: "/admin/pengguna", label: "Kelola Pengguna", short: "Pengguna", icon: Users },
];

function isActive(pathname: string, to: AdminPath) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return to === "/admin" ? path === "/admin" : path.startsWith(to);
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { hydrated, currentUser, orders, logout, resetDemo } = useStore();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });

  // The session lives in localStorage, so wait for it before deciding who may enter.
  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Loader2 className="size-6 animate-spin" aria-label="Memuat" />
      </div>
    );
  }

  if (currentUser?.role !== "Admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md rounded-3xl border bg-card p-8 text-center shadow-soft">
          <Logo className="justify-center" />
          <ShieldAlert className="mx-auto mt-6 size-10 text-status-pending" />
          <h1 className="mt-3 text-2xl font-bold">Khusus pengelola toko</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {currentUser
              ? `Anda masuk sebagai ${currentUser.name} (Client). Beralih ke akun Admin untuk membuka halaman ini.`
              : "Masuk dengan akun Admin untuk membuka halaman ini."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <RoleSwitch tone="dark" />
            <Link
              to="/"
              className="inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold hover:bg-accent"
            >
              Ke katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const toProcess = orders.filter((o) => o.status !== "Selesai").length;

  const signOut = () => {
    logout();
    toast.success("Anda sudah keluar");
    void navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="px-5 pb-4 pt-5">
          <Link to="/admin" aria-label="Dashboard admin BelanjaQiu">
            <Logo tone="light" />
          </Link>
          <p className="mt-1.5 pl-10 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
            Panel Admin
          </p>
        </div>

        <nav aria-label="Menu admin" className="flex-1 space-y-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = isActive(pathname, to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                {active && (
                  <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-sidebar-primary" />
                )}
                <Icon className={cn("size-[18px]", active && "text-sidebar-primary")} />
                {label}
                {to === "/admin/pesanan" && toProcess > 0 && (
                  <span className="relative ml-auto flex">
                    <span className="absolute inset-0 animate-ping rounded-full bg-promo/60" />
                    <span className="relative rounded-full bg-promo px-2 py-0.5 text-[11px] font-bold text-promo-foreground">
                      {toProcess}
                    </span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-sidebar-border p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
          >
            <Store className="size-[18px]" /> Lihat toko
          </Link>
          <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/50 p-2.5">
            <UserAvatar
              name={currentUser.name}
              className="bg-sidebar-primary text-sidebar-primary-foreground"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{currentUser.name}</p>
              <p className="truncate text-xs text-sidebar-foreground/60">{currentUser.email}</p>
            </div>
            <button
              type="button"
              onClick={signOut}
              aria-label="Keluar"
              className="cursor-pointer rounded-lg p-1.5 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8">
            <Link to="/admin" className="md:hidden" aria-label="Dashboard admin BelanjaQiu">
              <Logo />
            </Link>
            <div className="hidden md:block">
              <AdminGreeting name={currentUser.name.split(" ")[0] ?? currentUser.name} />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <AdminCommandPalette />
              <RoleSwitch />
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
                    <Link to="/">
                      <Store /> Lihat toko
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
                  <DropdownMenuItem onSelect={signOut}>
                    <LogOut /> Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main
          key={pathname}
          className="mx-auto w-full max-w-6xl px-4 py-5 animate-in fade-in slide-in-from-bottom-2 duration-500 md:px-8 md:py-8"
        >
          {children}
        </main>
      </div>

      <nav
        aria-label="Menu admin bawah"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card/95 backdrop-blur-md md:hidden"
      >
        {NAV.map(({ to, short, icon: Icon }) => {
          const active = isActive(pathname, to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span className="relative">
                <Icon className="size-5" />
                {to === "/admin/pesanan" && toProcess > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-promo px-1 text-[10px] font-bold text-promo-foreground">
                    {toProcess}
                  </span>
                )}
              </span>
              {short}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary-soft",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  selected ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground",
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Icon className="size-10 text-muted-foreground" />
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}
