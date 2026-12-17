export type Role = "Admin" | "Client";
export type UserStatus = "Aktif" | "Nonaktif";

export const CATEGORIES = ["Sayur Segar", "Bumbu & Rempah", "Protein & Lauk", "Bahan Pokok"] as const;
export type Category = (typeof CATEGORIES)[number];

export const ORDER_STATUSES = ["Menunggu Pembayaran", "Dikemas", "Dikirim", "Selesai"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["QRIS", "Transfer Bank", "COD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DELIVERY_SLOTS = ["Pagi 06.00–09.00", "Siang 11.00–14.00", "Sore 16.00–19.00"] as const;
export type DeliverySlot = (typeof DELIVERY_SLOTS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: Role;
  status: UserStatus;
  /** YYYY-MM-DD */
  joinedDate: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  unit: string;
  stock: number;
  imageUrl: string;
  description: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  qty: number;
  note: string;
}

export interface Order {
  id: string;
  invoiceCode: string;
  clientId: string;
  recipientName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  promoCode: string | null;
  paymentMethod: PaymentMethod;
  deliverySlot: DeliverySlot;
  status: OrderStatus;
  /** Local time, YYYY-MM-DDTHH:mm:ss */
  createdAt: string;
}

export interface Promo {
  code: string;
  type: "percent" | "shipping";
  value: number;
  description: string;
}

export interface CartLine {
  productId: string;
  qty: number;
  note: string;
}
