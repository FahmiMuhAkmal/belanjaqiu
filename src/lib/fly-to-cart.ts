import { prefersReducedMotion } from "@/hooks/use-motion";

export const CART_BUMP_EVENT = "bq:cart-bump";

/**
 * Flies a copy of `source` (usually the product photo) into the first visible
 * element marked `data-cart-target`, then tells the cart icon to bounce.
 */
export function flyToCart(source: HTMLElement | null) {
  if (typeof document === "undefined") return;
  const bump = () => window.dispatchEvent(new Event(CART_BUMP_EVENT));
  const target = [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find(
    (el) => el.getClientRects().length > 0,
  );
  if (!source || !target || prefersReducedMotion() || typeof source.animate !== "function") {
    bump();
    return;
  }

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = Math.min(from.width, from.height, 140);
  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + (from.width - size) / 2}px`,
    top: `${from.top + (from.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    margin: "0",
    zIndex: "9999",
    pointerEvents: "none",
    borderRadius: "9999px",
    objectFit: "cover",
    overflow: "hidden",
    boxShadow: "0 12px 30px -8px rgb(0 0 0 / 0.35)",
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const animation = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(0.55)`,
        opacity: 0.95,
        offset: 0.55,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.4 },
    ],
    { duration: 720, easing: "cubic-bezier(0.55, 0, 0.3, 1)" },
  );
  const finish = () => {
    ghost.remove();
    bump();
  };
  animation.onfinish = finish;
  animation.oncancel = finish;
}
