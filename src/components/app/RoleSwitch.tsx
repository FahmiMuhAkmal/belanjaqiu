import { useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function RoleSwitch({ tone = "default" }: { tone?: "default" | "dark" }) {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  const target = currentUser?.role === "Admin" ? "Client" : "Admin";

  return (
    <button
      type="button"
      aria-label={`Beralih ke tampilan ${target}`}
      onClick={async () => {
        // Switching role always ends the session so the other account must log in again.
        await navigate({ to: "/login", search: { role: target } });
        logout();
        toast.info(`Silakan masuk dengan akun ${target}`);
      }}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
        tone === "dark"
          ? "border-primary/30 bg-primary-soft text-primary-deep hover:bg-primary/15"
          : "border-promo/40 bg-promo-soft text-status-pending hover:bg-promo/20",
      )}
    >
      <ArrowLeftRight className="size-3.5" />
      <span className="hidden sm:inline">Beralih ke</span> {target}
    </button>
  );
}
