import { Leaf } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export function ProductImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn("flex items-center justify-center bg-primary-soft text-primary", className)}
      >
        <Leaf className="size-1/3" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
