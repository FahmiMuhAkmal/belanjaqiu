import { ArrowUp, Timer } from "lucide-react";
import { useEffect, useState } from "react";

import { useNow } from "@/hooks/use-motion";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** Counts down to midnight, when today's morning promo ends. */
export function PromoCountdown({ className }: { className?: string }) {
  const now = useNow();
  let parts = ["--", "--", "--"];
  if (now) {
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const left = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    parts = [pad(Math.floor(left / 3600)), pad(Math.floor((left % 3600) / 60)), pad(left % 60)];
  }
  const labels = ["jam", "mnt", "dtk"];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-foreground/85">
        <Timer className="size-4" /> Promo berakhir dalam
      </span>
      <div className="flex items-center gap-1" role="timer" aria-label="Sisa waktu promo">
        {parts.map((value, i) => (
          <span key={labels[i]} className="flex items-center gap-1">
            <span className="flex min-w-11 flex-col items-center rounded-xl bg-primary-foreground/15 px-2 py-1 backdrop-blur">
              <span
                key={value}
                className="font-display text-lg font-bold leading-none tabular-nums animate-in fade-in slide-in-from-top-1 duration-300"
              >
                {value}
              </span>
              <span className="text-[10px] uppercase tracking-wide text-primary-foreground/70">
                {labels[i]}
              </span>
            </span>
            {i < 2 && <span className="font-bold text-primary-foreground/70">:</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Kembali ke atas"
      tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "fixed bottom-24 right-4 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full bg-primary-deep text-primary-foreground shadow-soft transition-all duration-300 hover:-translate-y-1 hover:bg-primary md:bottom-8 md:right-8",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ArrowUp className="size-5" />
    </button>
  );
}
