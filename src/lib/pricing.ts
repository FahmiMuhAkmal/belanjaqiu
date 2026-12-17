import { ORDER_STATUSES, type Order, type OrderStatus, type Promo } from "@/data/types";

export const SHIPPING_FEE = 15000;
export const FREE_SHIPPING_ABOVE = 100000;
export const LOW_STOCK_LIMIT = 10;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** Rp 15.000 */
export function formatRupiah(value: number): string {
  const rounded = Math.round(value);
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${rounded < 0 ? "-" : ""}Rp ${digits}`;
}

export interface Totals {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
}

export function calcTotals(lines: { price: number; qty: number }[], promo: Promo | null): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const shippingFee = subtotal === 0 || subtotal > FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  let discount = 0;
  if (promo && subtotal > 0) {
    discount =
      promo.type === "percent"
        ? Math.round((subtotal * promo.value) / 100)
        : Math.min(promo.value, shippingFee);
  }
  return { subtotal, discount, shippingFee, total: subtotal - discount + shippingFee };
}

export function findPromo(promos: Promo[], code: string): Promo | null {
  const wanted = code.trim().toUpperCase();
  return promos.find((p) => p.code === wanted) ?? null;
}

/** BQ-202612-001: running number per month. */
export function nextInvoiceCode(orders: Pick<Order, "invoiceCode">[], createdAt: string): string {
  const prefix = `BQ-${createdAt.slice(0, 4)}${createdAt.slice(5, 7)}-`;
  let max = 0;
  for (const order of orders) {
    if (order.invoiceCode.startsWith(prefix)) {
      const n = Number(order.invoiceCode.slice(prefix.length));
      if (Number.isFinite(n) && n > max) max = n;
    }
  }
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_STATUSES.indexOf(status);
  return ORDER_STATUSES[index + 1] ?? null;
}

/** Orders still waiting for payment are not counted as revenue yet. */
export function isPaid(status: OrderStatus): boolean {
  return status !== "Menunggu Pembayaran";
}

export interface MonthRevenue {
  /** YYYY-MM */
  month: string;
  revenue: number;
  orders: number;
}

/** Paid revenue for the `count` months ending at `endMonth` (YYYY-MM), oldest first. */
export function monthlyRevenue(
  orders: Pick<Order, "status" | "total" | "createdAt">[],
  endMonth: string,
  count: number,
): MonthRevenue[] {
  let year = Number(endMonth.slice(0, 4));
  let month = Number(endMonth.slice(5, 7));
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    months.unshift(`${year}-${String(month).padStart(2, "0")}`);
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return months.map((key) => {
    const paid = orders.filter((o) => isPaid(o.status) && o.createdAt.startsWith(key));
    return { month: key, revenue: paid.reduce((sum, o) => sum + o.total, 0), orders: paid.length };
  });
}

/** Whole-number % change from `previous` to `current`; null when there is no base to compare. */
export function percentChange(previous: number, current: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Local timestamp string for "now", YYYY-MM-DDTHH:mm:ss. */
export function toLocalStamp(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

/** 16 Des 2026 */
export function formatDate(stamp: string): string {
  const month = MONTHS[Number(stamp.slice(5, 7)) - 1] ?? "";
  return `${Number(stamp.slice(8, 10))} ${month} ${stamp.slice(0, 4)}`;
}

/** 16 Des 2026, 08.15 */
export function formatDateTime(stamp: string): string {
  const time = stamp.slice(11, 16).replace(":", ".");
  return time ? `${formatDate(stamp)}, ${time}` : formatDate(stamp);
}

export function monthLabel(yearMonth: string): string {
  return `${MONTHS[Number(yearMonth.slice(5, 7)) - 1] ?? ""} ${yearMonth.slice(2, 4)}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + second).toUpperCase() || "?";
}
