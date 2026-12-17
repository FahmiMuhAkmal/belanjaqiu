import { createFileRoute } from "@tanstack/react-router";
import { MoreHorizontal, Pencil, Power, Trash2, UserPlus, UserX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader, EmptyState, FilterChips } from "@/components/app/AdminLayout";
import { SearchInput } from "@/components/app/SearchInput";
import { UserFormDialog } from "@/components/app/UserFormDialog";
import { RoleBadge, UserAvatar, UserStatusBadge } from "@/components/app/badges";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Role, User } from "@/data/types";
import { formatDate, formatRupiah, isPaid } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/admin/pengguna")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () => ({ meta: [{ title: "Kelola Pengguna — Admin BelanjaQiu" }] }),
  component: UsersPage,
});

type RoleFilter = "Semua" | Role | "Nonaktif";

function UsersPage() {
  const { users, orders, currentUser, toggleUserStatus, deleteUser } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");

  // Follow URL changes (e.g. from the Ctrl+K palette) while staying on this page.
  useEffect(() => setQuery(search.q ?? ""), [search.q]);

  const onQuery = (q: string) => {
    setQuery(q);
    void navigate({ replace: true, search: q.trim() ? { q } : {} });
  };
  const [filter, setFilter] = useState<RoleFilter>("Semua");
  const [form, setForm] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  });
  const [toDelete, setToDelete] = useState<User | null>(null);

  const spending = useMemo(() => {
    const map = new Map<string, { orders: number; spent: number }>();
    for (const o of orders) {
      const row = map.get(o.clientId) ?? { orders: 0, spent: 0 };
      row.orders += 1;
      if (isPaid(o.status)) row.spent += o.total;
      map.set(o.clientId, row);
    }
    return map;
  }, [orders]);

  const adminCount = users.filter((u) => u.role === "Admin").length;
  const options: { value: RoleFilter; label: string; count: number }[] = [
    { value: "Semua", label: "Semua", count: users.length },
    { value: "Client", label: "Client", count: users.length - adminCount },
    { value: "Admin", label: "Admin", count: adminCount },
    {
      value: "Nonaktif",
      label: "Nonaktif",
      count: users.filter((u) => u.status === "Nonaktif").length,
    },
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "Nonaktif" ? u.status !== "Nonaktif" : filter !== "Semua" && u.role !== filter)
        return false;
      return (
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.includes(q)
      );
    });
  }, [users, query, filter]);

  const toggle = (user: User) => {
    const result = toggleUserStatus(user.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(
      result.value.status === "Aktif"
        ? `${user.name} diaktifkan kembali`
        : `${user.name} dinonaktifkan`,
    );
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Kelola Pengguna"
        description={`${users.length} akun · ${adminCount} admin`}
        actions={
          <Button className="rounded-full" onClick={() => setForm({ open: true, user: null })}>
            <UserPlus /> Tambah pengguna
          </Button>
        }
      />

      <div className="space-y-3">
        <SearchInput
          value={query}
          onChange={onQuery}
          placeholder="Cari nama, email, atau nomor HP"
          label="Cari pengguna"
          className="md:max-w-sm"
        />
        <FilterChips label="Filter role" options={options} value={filter} onChange={setFilter} />
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        {visible.length === 0 ? (
          <EmptyState
            icon={UserX}
            title="Pengguna tidak ditemukan"
            hint="Coba kata kunci atau filter lain."
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4 md:pl-6">Pengguna</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Status</TableHead>
                  <TableHead className="hidden text-right lg:table-cell">Belanja</TableHead>
                  <TableHead className="hidden lg:table-cell">Bergabung</TableHead>
                  <TableHead className="pr-4 text-right md:pr-6">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const stat = spending.get(u.id);
                  return (
                    <TableRow
                      key={u.id}
                      className={u.status === "Nonaktif" ? "opacity-70" : undefined}
                    >
                      <TableCell className="pl-4 md:pl-6">
                        <div className="flex min-w-52 items-center gap-3">
                          <UserAvatar name={u.name} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {u.name}
                              {isSelf && (
                                <span className="font-normal text-muted-foreground"> (Anda)</span>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                            <p className="text-xs text-muted-foreground md:hidden">{u.status}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <RoleBadge role={u.role} />
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <UserStatusBadge status={u.status} />
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap text-right lg:table-cell">
                        {u.role === "Client" ? (
                          <>
                            <p className="font-semibold tabular-nums">
                              {formatRupiah(stat?.spent ?? 0)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {stat?.orders ?? 0} pesanan
                            </p>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">
                        {formatDate(u.joinedDate)}
                      </TableCell>
                      <TableCell className="pr-4 text-right md:pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Aksi untuk ${u.name}`}>
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => setForm({ open: true, user: u })}>
                              <Pencil /> Ubah data
                            </DropdownMenuItem>
                            <DropdownMenuItem disabled={isSelf} onSelect={() => toggle(u)}>
                              <Power /> {u.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={isSelf}
                              onSelect={() => setToDelete(u)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 /> Hapus akun
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <UserFormDialog
        open={form.open}
        user={form.user}
        onOpenChange={(open) => setForm((f) => ({ ...f, open }))}
      />

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus akun {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Akun tidak bisa dipakai masuk lagi. Riwayat pesanannya tetap tersimpan. Jika hanya
              ingin memblokir sementara, pilih Nonaktifkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (!toDelete) return;
                const result = deleteUser(toDelete.id);
                if (!result.ok) toast.error(result.error);
                else toast.success(`Akun ${toDelete.name} dihapus`);
                setToDelete(null);
              }}
            >
              Hapus akun
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
