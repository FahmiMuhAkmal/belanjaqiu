import { Outlet, createFileRoute } from "@tanstack/react-router";

import { AdminLayout } from "@/components/app/AdminLayout";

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
  component: AdminRoute,
});

function AdminRoute() {
  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
