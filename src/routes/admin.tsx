import { createFileRoute } from "@tanstack/react-router";

import { Logo } from "@/components/app/Logo";
import { RoleSwitch } from "@/components/app/RoleSwitch";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — BelanjaQiu" },
      { name: "description", content: "Halaman pengelola toko BelanjaQiu." },
      { property: "og:title", content: "Dashboard Admin — BelanjaQiu" },
      { property: "og:description", content: "Halaman pengelola toko BelanjaQiu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-3xl border bg-card p-8 text-center shadow-soft">
        <Logo className="justify-center" />
        <h1 className="mt-6 text-2xl font-bold">Halaman admin belum selesai</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Dashboard, kelola produk & pesanan, dan kelola pengguna belum dibuat.
        </p>
        <div className="mt-6 flex justify-center">
          <RoleSwitch tone="dark" />
        </div>
      </div>
    </div>
  );
}
