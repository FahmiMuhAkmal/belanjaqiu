import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ORDERS, PRODUCTS, PROMOS, USERS } from "@/data/mockData";
import type {
  CartLine,
  DeliverySlot,
  Order,
  OrderItem,
  PaymentMethod,
  Product,
  User,
} from "@/data/types";
import { calcTotals, findPromo, nextInvoiceCode, nextStatus, toLocalStamp } from "@/lib/pricing";

const STORAGE_KEY = "belanjaqiu:v1";

interface Session {
  userId: string | null;
  lastClientId: string;
  lastAdminId: string;
}

export interface AppState {
  users: User[];
  products: Product[];
  orders: Order[];
  cart: CartLine[];
  session: Session;
}

function seedState(): AppState {
  return {
    users: USERS,
    products: PRODUCTS,
    orders: ORDERS,
    cart: [],
    session: { userId: null, lastClientId: "u3", lastAdminId: "u1" },
  };
}

function loadState(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (
      !parsed ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.cart) ||
      !parsed.session
    ) {
      return null;
    }
    return parsed as AppState;
  } catch {
    return null;
  }
}

export interface CartItem extends CartLine {
  product: Product;
}

export interface CheckoutInput {
  recipientName: string;
  phone: string;
  address: string;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  promoCode: string | null;
}

export type Result<T = undefined> = { ok: true; value: T } | { ok: false; error: string };

export type ProductInput = Omit<Product, "id">;
export type UserInput = Omit<User, "id" | "joinedDate">;

interface Store extends AppState {
  hydrated: boolean;
  currentUser: User | null;
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  login: (userId: string) => Result<User>;
  logout: () => void;
  addToCart: (productId: string) => Result;
  setCartQty: (productId: string, qty: number) => Result;
  setCartNote: (productId: string, note: string) => void;
  removeFromCart: (productId: string) => void;
  placeOrder: (input: CheckoutInput) => Result<Order>;
  updateProfile: (patch: Pick<User, "name" | "email" | "phone" | "address">) => Result;
  addProduct: (input: ProductInput) => void;
  updateProduct: (id: string, input: ProductInput) => void;
  deleteProduct: (id: string) => void;
  restoreProduct: (product: Product, index: number) => void;
  setProductStock: (id: string, stock: number) => void;
  advanceOrder: (id: string) => Result<Order>;
  addUser: (input: UserInput) => Result;
  updateUser: (id: string, input: UserInput) => Result;
  toggleUserStatus: (id: string) => Result<User>;
  deleteUser: (id: string) => Result;
  resetDemo: () => void;
}

const StoreContext = createContext<Store | null>(null);

const ok = (): Result => ({ ok: true, value: undefined });
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(seedState);
  const [hydrated, setHydrated] = useState(false);
  const ref = useRef(state);

  const commit = useCallback((fn: (s: AppState) => AppState) => {
    const next = fn(ref.current);
    ref.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      ref.current = saved;
      setState(saved);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the demo keeps working in memory.
    }
  }, [state, hydrated]);

  const actions = useMemo(() => {
    const emailTaken = (email: string, exceptId?: string) =>
      ref.current.users.some(
        (u) => u.id !== exceptId && u.email.toLowerCase() === email.trim().toLowerCase(),
      );

    const login: Store["login"] = (userId) => {
      const user = ref.current.users.find((u) => u.id === userId);
      if (!user) return fail("Akun tidak ditemukan.");
      if (user.status === "Nonaktif") return fail("Akun ini nonaktif. Hubungi admin.");
      commit((s) => ({
        ...s,
        session: {
          userId,
          lastClientId: user.role === "Client" ? userId : s.session.lastClientId,
          lastAdminId: user.role === "Admin" ? userId : s.session.lastAdminId,
        },
      }));
      return { ok: true, value: user };
    };

    const logout: Store["logout"] = () =>
      commit((s) => ({ ...s, session: { ...s.session, userId: null } }));

    const setCartQty: Store["setCartQty"] = (productId, qty) => {
      const product = ref.current.products.find((p) => p.id === productId);
      if (!product) return fail("Produk tidak ditemukan.");
      if (qty > product.stock) return fail(`Stok ${product.name} tinggal ${product.stock}.`);
      commit((s) => {
        const existing = s.cart.find((l) => l.productId === productId);
        if (qty <= 0) return { ...s, cart: s.cart.filter((l) => l.productId !== productId) };
        if (existing) {
          return {
            ...s,
            cart: s.cart.map((l) => (l.productId === productId ? { ...l, qty } : l)),
          };
        }
        return { ...s, cart: [...s.cart, { productId, qty, note: "" }] };
      });
      return ok();
    };

    const addToCart: Store["addToCart"] = (productId) => {
      const line = ref.current.cart.find((l) => l.productId === productId);
      return setCartQty(productId, (line?.qty ?? 0) + 1);
    };

    const setCartNote: Store["setCartNote"] = (productId, note) =>
      commit((s) => ({
        ...s,
        cart: s.cart.map((l) => (l.productId === productId ? { ...l, note } : l)),
      }));

    const removeFromCart: Store["removeFromCart"] = (productId) =>
      commit((s) => ({ ...s, cart: s.cart.filter((l) => l.productId !== productId) }));

    const placeOrder: Store["placeOrder"] = (input) => {
      const s = ref.current;
      const user = s.users.find((u) => u.id === s.session.userId);
      if (!user) return fail("Masuk dulu untuk membuat pesanan.");
      const items: OrderItem[] = [];
      for (const line of s.cart) {
        const product = s.products.find((p) => p.id === line.productId);
        if (!product) continue;
        if (line.qty > product.stock) {
          return fail(`Stok ${product.name} tinggal ${product.stock}. Kurangi jumlahnya dulu.`);
        }
        items.push({
          productId: product.id,
          name: product.name,
          unit: product.unit,
          price: product.price,
          qty: line.qty,
          note: line.note.trim(),
        });
      }
      if (items.length === 0) return fail("Keranjang masih kosong.");
      const promo = input.promoCode ? findPromo(PROMOS, input.promoCode) : null;
      const createdAt = toLocalStamp(new Date());
      const order: Order = {
        id: `o${Date.now().toString(36)}`,
        invoiceCode: nextInvoiceCode(s.orders, createdAt),
        clientId: user.id,
        recipientName: input.recipientName.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        items,
        ...calcTotals(items, promo),
        promoCode: promo?.code ?? null,
        paymentMethod: input.paymentMethod,
        deliverySlot: input.deliverySlot,
        status: input.paymentMethod === "COD" ? "Dikemas" : "Menunggu Pembayaran",
        createdAt,
      };
      commit((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        cart: [],
        products: prev.products.map((p) => {
          const item = items.find((i) => i.productId === p.id);
          return item ? { ...p, stock: p.stock - item.qty } : p;
        }),
      }));
      return { ok: true, value: order };
    };

    const updateProfile: Store["updateProfile"] = (patch) => {
      const id = ref.current.session.userId;
      if (!id) return fail("Masuk dulu untuk mengubah profil.");
      if (emailTaken(patch.email, id)) return fail("Email sudah dipakai akun lain.");
      commit((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) }));
      return ok();
    };

    const addProduct: Store["addProduct"] = (input) =>
      commit((s) => ({
        ...s,
        products: [{ ...input, id: `p${Date.now().toString(36)}` }, ...s.products],
      }));

    const updateProduct: Store["updateProduct"] = (id, input) =>
      commit((s) => ({
        ...s,
        products: s.products.map((p) => (p.id === id ? { ...input, id } : p)),
        cart: s.cart
          .map((l) => (l.productId === id ? { ...l, qty: Math.min(l.qty, input.stock) } : l))
          .filter((l) => l.qty > 0),
      }));

    const deleteProduct: Store["deleteProduct"] = (id) =>
      commit((s) => ({
        ...s,
        products: s.products.filter((p) => p.id !== id),
        cart: s.cart.filter((l) => l.productId !== id),
      }));

    const restoreProduct: Store["restoreProduct"] = (product, index) =>
      commit((s) => {
        if (s.products.some((p) => p.id === product.id)) return s;
        const products = [...s.products];
        products.splice(Math.min(Math.max(index, 0), products.length), 0, product);
        return { ...s, products };
      });

    const setProductStock: Store["setProductStock"] = (id, stock) => {
      const next = Math.max(0, Math.floor(stock));
      commit((s) => ({
        ...s,
        products: s.products.map((p) => (p.id === id ? { ...p, stock: next } : p)),
        cart: s.cart
          .map((l) => (l.productId === id ? { ...l, qty: Math.min(l.qty, next) } : l))
          .filter((l) => l.qty > 0),
      }));
    };

    const advanceOrder: Store["advanceOrder"] = (id) => {
      const order = ref.current.orders.find((o) => o.id === id);
      if (!order) return fail("Pesanan tidak ditemukan.");
      const status = nextStatus(order.status);
      if (!status) return fail("Pesanan ini sudah selesai.");
      const updated = { ...order, status };
      commit((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? updated : o)) }));
      return { ok: true, value: updated };
    };

    const addUser: Store["addUser"] = (input) => {
      if (emailTaken(input.email)) return fail("Email sudah dipakai akun lain.");
      const joinedDate = toLocalStamp(new Date()).slice(0, 10);
      commit((s) => ({
        ...s,
        users: [{ ...input, id: `u${Date.now().toString(36)}`, joinedDate }, ...s.users],
      }));
      return ok();
    };

    const guardSelf = (id: string, input: Pick<User, "role" | "status">): string | null => {
      if (id !== ref.current.session.userId) return null;
      if (input.status === "Nonaktif") return "Anda tidak bisa menonaktifkan akun sendiri.";
      if (input.role !== "Admin") return "Anda tidak bisa mengubah role akun sendiri.";
      return null;
    };

    const updateUser: Store["updateUser"] = (id, input) => {
      if (emailTaken(input.email, id)) return fail("Email sudah dipakai akun lain.");
      const blocked = guardSelf(id, input);
      if (blocked) return fail(blocked);
      commit((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? { ...u, ...input } : u)) }));
      return ok();
    };

    const toggleUserStatus: Store["toggleUserStatus"] = (id) => {
      const user = ref.current.users.find((u) => u.id === id);
      if (!user) return fail("Pengguna tidak ditemukan.");
      const updated: User = { ...user, status: user.status === "Aktif" ? "Nonaktif" : "Aktif" };
      const blocked = guardSelf(id, updated);
      if (blocked) return fail(blocked);
      commit((s) => ({ ...s, users: s.users.map((u) => (u.id === id ? updated : u)) }));
      return { ok: true, value: updated };
    };

    const deleteUser: Store["deleteUser"] = (id) => {
      if (id === ref.current.session.userId) return fail("Anda tidak bisa menghapus akun sendiri.");
      commit((s) => ({ ...s, users: s.users.filter((u) => u.id !== id) }));
      return ok();
    };

    // Resetting the demo data must not sign the current user out.
    const resetDemo: Store["resetDemo"] = () =>
      commit((s) => ({ ...seedState(), session: s.session }));

    return {
      login,
      logout,
      addToCart,
      setCartQty,
      setCartNote,
      removeFromCart,
      placeOrder,
      updateProfile,
      addProduct,
      updateProduct,
      deleteProduct,
      restoreProduct,
      setProductStock,
      advanceOrder,
      addUser,
      updateUser,
      toggleUserStatus,
      deleteUser,
      resetDemo,
    };
  }, [commit]);

  const value = useMemo<Store>(() => {
    const cartItems = state.cart.flatMap((line) => {
      const product = state.products.find((p) => p.id === line.productId);
      return product ? [{ ...line, product }] : [];
    });
    return {
      ...state,
      ...actions,
      hydrated,
      currentUser: state.users.find((u) => u.id === state.session.userId) ?? null,
      cartItems,
      cartCount: cartItems.reduce((sum, i) => sum + i.qty, 0),
      cartSubtotal: cartItems.reduce((sum, i) => sum + i.qty * i.product.price, 0),
    };
  }, [state, actions, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
