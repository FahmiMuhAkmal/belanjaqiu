import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field } from "@/components/app/ProductFormDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Role, User, UserStatus } from "@/data/types";
import { useStore } from "@/lib/store";

type Errors = Partial<Record<"name" | "email" | "phone", string>>;

export function UserFormDialog({
  open,
  user,
  onOpenChange,
}: {
  open: boolean;
  /** null = add a new user */
  user: User | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {open && (
          <UserForm key={user?.id ?? "new"} user={user} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function UserForm({ user, onDone }: { user: User | null; onDone: () => void }) {
  const { addUser, updateUser, currentUser } = useStore();
  const isSelf = user !== null && user.id === currentUser?.id;
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "Client");
  const [status, setStatus] = useState<UserStatus>(user?.status ?? "Aktif");
  const [errors, setErrors] = useState<Errors>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 3) next.name = "Nama minimal 3 huruf.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Format email belum benar.";
    if (!/^0\d{8,13}$/.test(phone.replace(/[\s-]/g, "")))
      next.phone = "Nomor HP diawali 0, 9–14 digit.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const input = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      role,
      status,
    };
    const result = user ? updateUser(user.id, input) : addUser(input);
    if (!result.ok) {
      if (result.error.toLowerCase().includes("email")) setErrors({ email: result.error });
      toast.error(result.error);
      return;
    }
    toast.success(user ? `Data ${input.name} diperbarui` : `${input.name} ditambahkan`);
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="font-display">
          {user ? "Ubah pengguna" : "Tambah pengguna"}
        </DialogTitle>
        <DialogDescription>
          {isSelf
            ? "Ini akun Anda sendiri. Role dan status tidak bisa diubah."
            : "Atur data kontak, role, dan status akun."}
        </DialogDescription>
      </DialogHeader>

      <Field id="user-name" label="Nama lengkap" error={errors.name}>
        <Input
          id="user-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="user-email" label="Email" error={errors.email}>
          <Input
            id="user-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field id="user-phone" label="Nomor HP" error={errors.phone}>
          <Input
            id="user-phone"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812..."
          />
        </Field>
        <Field id="user-role" label="Role">
          <Select value={role} onValueChange={(v) => setRole(v as Role)} disabled={isSelf}>
            <SelectTrigger id="user-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Client">Client</SelectItem>
              <SelectItem value="Admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field id="user-status" label="Status">
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as UserStatus)}
            disabled={isSelf}
          >
            <SelectTrigger id="user-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Aktif">Aktif</SelectItem>
              <SelectItem value="Nonaktif">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field id="user-address" label="Alamat">
        <Textarea
          id="user-address"
          rows={2}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </Field>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit">{user ? "Simpan perubahan" : "Tambah pengguna"}</Button>
      </DialogFooter>
    </form>
  );
}
