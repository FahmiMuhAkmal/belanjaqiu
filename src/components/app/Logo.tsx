import { cn } from "@/lib/utils";

export function Logo({ className, tone = "default" }: { className?: string; tone?: "default" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-primary" />
        <path
          d="M32 14c-9 3-14 10-14 19 0 9 6 16 14 17 8-1 14-8 14-17 0-9-5-16-14-19Z"
          className="fill-primary-soft"
        />
        <path
          d="M32 20v29M32 30l-7-6M32 38l8-7M32 44l-6-5"
          className="stroke-primary"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="46" cy="18" r="6" className="fill-promo" />
      </svg>
      <span
        className={cn(
          "font-display text-xl font-bold tracking-tight",
          tone === "light" ? "text-sidebar-foreground" : "text-primary-deep",
        )}
      >
        Belanja<span className="text-promo">Qiu</span>
      </span>
    </span>
  );
}
