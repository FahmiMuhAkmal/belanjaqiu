import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/app/Logo";
import { RoleBadge, UserAvatar } from "@/components/app/badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Role } from "@/data/types";
import { useStore } from "@/lib/store";

interface LoginSearch {
  role?: Role;
}

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const role = search["role"];
    return role === "Admin" || role === "Client" ? { role } : {};
  },
  head: () => ({
    meta: [
      { title: "Masuk — BelanjaQiu" },
      { name: "description", content: "Masuk ke BelanjaQiu sebagai pembeli atau pengelola toko." },
      { property: "og:title", content: "Masuk — BelanjaQiu" },
      {
        property: "og:description",
        content: "Masuk ke BelanjaQiu sebagai pembeli atau pengelola toko.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { users, login } = useStore();
  const { role } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const demoUsers = role ? users.filter((u) => u.role === role) : users;

  const enter = (userId: string) => {
    const result = login(userId);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Selamat datang, ${result.value.name}`);
    void navigate({ to: result.value.role === "Admin" ? "/admin" : "/" });
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Kembali ke katalog
        </Link>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border bg-card p-6 shadow-soft md:p-8">
            <Logo />
            <h1 className="mt-6 text-2xl font-bold">
              {role ? `Masuk sebagai ${role}` : "Masuk ke akun Anda"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {role
                ? `Anda sudah keluar dari akun sebelumnya. Masuk dengan akun ${role} untuk melanjutkan.`
                : "Ini login simulasi untuk demo: pakai email salah satu akun, kata sandi bebas."}
            </p>
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const user = users.find(
                  (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
                );
                if (!user) {
                  toast.error("Email belum terdaftar.");
                  return;
                }
                enter(user.id);
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="siti.rahma@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="login-password">Kata sandi</Label>
                <Input
                  id="login-password"
                  type="password"
                  required
                  placeholder="Bebas diisi apa saja"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="h-11 w-full rounded-full text-base">
                Masuk
              </Button>
            </form>
          </section>

          <section className="rounded-3xl border bg-primary-soft p-6 md:p-8">
            <h2 className="text-lg font-bold text-primary-deep">
              {role ? `Atau pilih akun ${role} demo` : "Atau pilih akun demo"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sekali ketuk untuk langsung masuk.
              {role ? (
                <>
                  {" "}
                  <Link to="/login" className="font-semibold text-primary-deep underline">
                    Tampilkan semua akun
                  </Link>
                </>
              ) : null}
            </p>
            <ul className="mt-4 space-y-2">
              {demoUsers.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    disabled={user.status === "Nonaktif"}
                    onClick={() => enter(user.id)}
                    className="grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-3 text-left transition-colors hover:border-primary/50 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <UserAvatar name={user.name} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{user.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.status === "Nonaktif" ? "Akun nonaktif" : user.email}
                      </span>
                    </span>
                    <RoleBadge role={user.role} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
