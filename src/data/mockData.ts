import bayamImg from "@/assets/products/bayam.jpg.asset.json";
import kangkungImg from "@/assets/products/kangkung.jpg.asset.json";
import wortelImg from "@/assets/products/wortel.jpg.asset.json";
import brokoliImg from "@/assets/products/brokoli.jpg.asset.json";
import tomatImg from "@/assets/products/tomat.jpg.asset.json";
import sawiImg from "@/assets/products/sawi.jpg.asset.json";
import bawangMerahImg from "@/assets/products/bawang-merah.jpg.asset.json";
import bawangPutihImg from "@/assets/products/bawang-putih.jpg.asset.json";
import cabaiImg from "@/assets/products/cabai.jpg.asset.json";
import jaheImg from "@/assets/products/jahe.jpg.asset.json";
import seraiImg from "@/assets/products/serai.jpg.asset.json";
import ayamImg from "@/assets/products/ayam.jpg.asset.json";
import telurImg from "@/assets/products/telur.jpg.asset.json";
import tahuImg from "@/assets/products/tahu.jpg.asset.json";
import tempeImg from "@/assets/products/tempe.jpg.asset.json";
import ikanImg from "@/assets/products/ikan.jpg.asset.json";
import berasImg from "@/assets/products/beras.jpg.asset.json";
import minyakImg from "@/assets/products/minyak.jpg.asset.json";
import kecapImg from "@/assets/products/kecap.jpg.asset.json";
import gulaImg from "@/assets/products/gula.jpg.asset.json";
import bannerImg from "@/assets/banner.jpg.asset.json";
import { calcTotals } from "@/lib/pricing";

import type { DeliverySlot, Order, OrderItem, OrderStatus, PaymentMethod, Product, Promo, User } from "./types";

export const BANNER_IMAGE = bannerImg.url;

export const USERS: User[] = [
  { id: "u1", name: "Fahmi Ramadhan", email: "fahmi@belanjaqiu.id", phone: "0812-3456-7801", address: "Jl. Ahmad Yani No. 12, Balikpapan Kota, Balikpapan", role: "Admin", status: "Aktif", joinedDate: "2026-01-08" },
  { id: "u2", name: "Dewi Lestari", email: "dewi@belanjaqiu.id", phone: "0813-2201-4477", address: "Jl. Jenderal Sudirman No. 45, Klandasan Ilir, Balikpapan", role: "Admin", status: "Aktif", joinedDate: "2026-02-14" },
  { id: "u3", name: "Siti Rahmawati", email: "siti.rahma@gmail.com", phone: "0821-5566-7788", address: "Perum Graha Indah Blok C4 No. 7, Balikpapan Utara, Balikpapan", role: "Client", status: "Aktif", joinedDate: "2026-03-02" },
  { id: "u4", name: "Budi Santoso", email: "budi.santoso@yahoo.co.id", phone: "0852-4410-9921", address: "Jl. MT Haryono Gg. Mawar No. 3, Damai, Balikpapan", role: "Client", status: "Aktif", joinedDate: "2026-04-19" },
  { id: "u5", name: "Ayu Wulandari", email: "ayu.wulan@gmail.com", phone: "0811-5432-109", address: "Jl. Marsma Iswahyudi No. 88, Sepinggan, Balikpapan", role: "Client", status: "Aktif", joinedDate: "2026-06-25" },
  { id: "u6", name: "Rizky Pratama", email: "rizky.pratama@outlook.com", phone: "0857-9080-1122", address: "Jl. Soekarno Hatta KM 5 No. 21, Batu Ampar, Balikpapan", role: "Client", status: "Aktif", joinedDate: "2026-08-11" },
  { id: "u7", name: "Nur Aini", email: "nuraini88@gmail.com", phone: "0823-7001-6654", address: "Jl. Mulawarman RT 14 No. 9, Manggar, Balikpapan", role: "Client", status: "Nonaktif", joinedDate: "2026-09-03" },
  { id: "u8", name: "Agus Setiawan", email: "agus.setiawan@gmail.com", phone: "0812-9900-3412", address: "Jl. Syarifuddin Yoes No. 17, Gunung Bahagia, Balikpapan", role: "Client", status: "Aktif", joinedDate: "2026-11-20" },
];

export const PRODUCTS: Product[] = [
  { id: "p1", name: "Bayam Hijau", category: "Sayur Segar", price: 4000, unit: "ikat", stock: 42, imageUrl: bayamImg.url, description: "Bayam hijau petik pagi, daun lebar dan renyah. Cocok untuk sayur bening." },
  { id: "p2", name: "Kangkung", category: "Sayur Segar", price: 3500, unit: "ikat", stock: 38, imageUrl: kangkungImg.url, description: "Kangkung darat segar, batang muda. Enak ditumis terasi atau bawang putih." },
  { id: "p3", name: "Wortel Brastagi", category: "Sayur Segar", price: 18000, unit: "kg", stock: 25, imageUrl: wortelImg.url, description: "Wortel Brastagi manis dan padat, pas untuk sop, capcay, atau jus." },
  { id: "p4", name: "Brokoli Segar", category: "Sayur Segar", price: 12000, unit: "250g", stock: 6, imageUrl: brokoliImg.url, description: "Brokoli hijau pekat dengan kuntum rapat. Dipanen dari kebun dataran tinggi." },
  { id: "p5", name: "Tomat Merah", category: "Sayur Segar", price: 9000, unit: "500g", stock: 30, imageUrl: tomatImg.url, description: "Tomat merah matang pohon, segar untuk sambal, sop, dan lalapan." },
  { id: "p6", name: "Sawi Putih", category: "Sayur Segar", price: 11000, unit: "buah", stock: 18, imageUrl: sawiImg.url, description: "Sawi putih bonggol padat dan manis. Favorit untuk sop dan capcay." },
  { id: "p7", name: "Bawang Merah", category: "Bumbu & Rempah", price: 12000, unit: "250g", stock: 40, imageUrl: bawangMerahImg.url, description: "Bawang merah Brebes kering, harum dan tidak mudah busuk." },
  { id: "p8", name: "Bawang Putih", category: "Bumbu & Rempah", price: 11000, unit: "250g", stock: 35, imageUrl: bawangPutihImg.url, description: "Bawang putih kating siung besar, aromanya kuat." },
  { id: "p9", name: "Cabai Rawit Merah", category: "Bumbu & Rempah", price: 15000, unit: "250g", stock: 8, imageUrl: cabaiImg.url, description: "Cabai rawit merah pedas nampol, dipilih yang segar dan utuh." },
  { id: "p10", name: "Jahe Emprit", category: "Bumbu & Rempah", price: 8000, unit: "250g", stock: 3, imageUrl: jaheImg.url, description: "Jahe emprit tua, pedas hangat. Cocok untuk wedang dan bumbu masak." },
  { id: "p11", name: "Serai", category: "Bumbu & Rempah", price: 3000, unit: "ikat", stock: 22, imageUrl: seraiImg.url, description: "Serai segar isi 5 batang, wangi untuk soto, rendang, dan tumisan." },
  { id: "p12", name: "Dada Ayam Fillet", category: "Protein & Lauk", price: 32000, unit: "500g", stock: 15, imageUrl: ayamImg.url, description: "Dada ayam tanpa tulang dan kulit, dipotong pagi hari dan dikirim dingin." },
  { id: "p13", name: "Telur Ayam Negeri", category: "Protein & Lauk", price: 29000, unit: "kg", stock: 50, imageUrl: telurImg.url, description: "Telur ayam negeri segar isi ±16 butir, cangkang bersih." },
  { id: "p14", name: "Tahu Putih", category: "Protein & Lauk", price: 6000, unit: "pack", stock: 28, imageUrl: tahuImg.url, description: "Tahu putih lembut isi 10 potong, dibuat tanpa pengawet." },
  { id: "p15", name: "Tempe Papan", category: "Protein & Lauk", price: 7000, unit: "papan", stock: 26, imageUrl: tempeImg.url, description: "Tempe kedelai bungkus daun, padat dan gurih." },
  { id: "p16", name: "Ikan Kembung", category: "Protein & Lauk", price: 28000, unit: "500g", stock: 4, imageUrl: ikanImg.url, description: "Ikan kembung segar isi 3–4 ekor, sudah dibersihkan bila diminta." },
  { id: "p17", name: "Beras Premium", category: "Bahan Pokok", price: 78000, unit: "5 kg", stock: 20, imageUrl: berasImg.url, description: "Beras pulen kualitas premium, putih bersih dan wangi." },
  { id: "p18", name: "Minyak Goreng", category: "Bahan Pokok", price: 38000, unit: "2 liter", stock: 24, imageUrl: minyakImg.url, description: "Minyak goreng kelapa sawit jernih, kemasan 2 liter." },
  { id: "p19", name: "Kecap Manis", category: "Bahan Pokok", price: 24000, unit: "botol", stock: 9, imageUrl: kecapImg.url, description: "Kecap manis kental 520 ml, legit untuk semur dan bakaran." },
  { id: "p20", name: "Gula Pasir", category: "Bahan Pokok", price: 18000, unit: "kg", stock: 33, imageUrl: gulaImg.url, description: "Gula pasir putih kristal, kemasan 1 kg." },
];

export const PROMOS: Promo[] = [
  { code: "HEMAT10", type: "percent", value: 10, description: "Diskon 10% untuk semua belanjaan" },
  { code: "GRATISONGKIR", type: "shipping", value: 15000, description: "Potongan ongkir Rp 15.000" },
];

type Line = [productId: string, qty: number, note?: string];

function makeOrder(
  id: string,
  invoiceCode: string,
  clientId: string,
  lines: Line[],
  promoCode: string | null,
  paymentMethod: PaymentMethod,
  deliverySlot: DeliverySlot,
  status: OrderStatus,
  createdAt: string,
): Order {
  const client = USERS.find((u) => u.id === clientId);
  const items: OrderItem[] = lines.flatMap(([productId, qty, note]) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    return product
      ? [{ productId, name: product.name, unit: product.unit, price: product.price, qty, note: note ?? "" }]
      : [];
  });
  const promo = PROMOS.find((p) => p.code === promoCode) ?? null;
  return {
    id,
    invoiceCode,
    clientId,
    recipientName: client?.name ?? "",
    phone: client?.phone ?? "",
    address: client?.address ?? "",
    items,
    ...calcTotals(items, promo),
    promoCode,
    paymentMethod,
    deliverySlot,
    status,
    createdAt,
  };
}

export const ORDERS: Order[] = [
  makeOrder("o1", "BQ-202609-001", "u4", [["p17", 1], ["p18", 1], ["p20", 2]], null, "Transfer Bank", "Siang 11.00–14.00", "Selesai", "2026-09-18T10:12:00"),
  makeOrder("o2", "BQ-202610-001", "u3", [["p12", 2], ["p3", 1], ["p6", 1], ["p8", 1]], "HEMAT10", "QRIS", "Pagi 06.00–09.00", "Selesai", "2026-10-07T06:40:00"),
  makeOrder("o3", "BQ-202610-002", "u5", [["p13", 2], ["p14", 3], ["p15", 3]], null, "COD", "Sore 16.00–19.00", "Selesai", "2026-10-22T15:05:00"),
  makeOrder("o4", "BQ-202611-001", "u6", [["p17", 2], ["p19", 1], ["p7", 2]], null, "Transfer Bank", "Siang 11.00–14.00", "Selesai", "2026-11-09T09:30:00"),
  makeOrder("o5", "BQ-202611-002", "u3", [["p1", 3], ["p2", 2], ["p5", 1], ["p9", 1, "Cabai dipisah"]], "GRATISONGKIR", "QRIS", "Pagi 06.00–09.00", "Selesai", "2026-11-27T05:55:00"),
  makeOrder("o6", "BQ-202612-001", "u8", [["p16", 2, "Ikan dibersihkan"], ["p5", 1], ["p7", 1], ["p11", 2]], null, "COD", "Pagi 06.00–09.00", "Selesai", "2026-12-11T06:20:00"),
  makeOrder("o7", "BQ-202612-002", "u4", [["p12", 3, "Ayam potong 8"], ["p13", 1], ["p18", 1]], "HEMAT10", "Transfer Bank", "Siang 11.00–14.00", "Selesai", "2026-12-13T08:45:00"),
  makeOrder("o8", "BQ-202612-003", "u3", [["p4", 2], ["p3", 1], ["p12", 1], ["p14", 2]], null, "QRIS", "Sore 16.00–19.00", "Dikirim", "2026-12-15T13:10:00"),
  makeOrder("o9", "BQ-202612-004", "u5", [["p17", 1], ["p20", 1], ["p8", 2], ["p10", 1]], null, "Transfer Bank", "Pagi 06.00–09.00", "Dikemas", "2026-12-16T19:25:00"),
  makeOrder("o10", "BQ-202612-005", "u6", [["p1", 2], ["p2", 2], ["p15", 2], ["p9", 1, "Cabai dipisah"]], "GRATISONGKIR", "QRIS", "Pagi 06.00–09.00", "Menunggu Pembayaran", "2026-12-16T21:02:00"),
  makeOrder("o11", "BQ-202612-006", "u3", [["p13", 1], ["p6", 1], ["p7", 1], ["p11", 1]], null, "Transfer Bank", "Siang 11.00–14.00", "Menunggu Pembayaran", "2026-12-17T07:48:00"),
];
