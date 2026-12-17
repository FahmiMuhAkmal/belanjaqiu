import { describe, expect, it } from "vitest";

import { PROMOS } from "@/data/mockData";
import {
  calcTotals,
  findPromo,
  formatRupiah,
  monthlyRevenue,
  nextInvoiceCode,
  nextStatus,
  percentChange,
} from "@/lib/pricing";

describe("aturan belanja", () => {
  it("menulis harga sebagai Rp 15.000", () => {
    expect(formatRupiah(15000)).toBe("Rp 15.000");
    expect(formatRupiah(1250000)).toBe("Rp 1.250.000");
  });

  it("mengenakan ongkir Rp 15.000 sampai belanja Rp 100.000", () => {
    expect(calcTotals([{ price: 50000, qty: 2 }], null)).toEqual({
      subtotal: 100000,
      discount: 0,
      shippingFee: 15000,
      total: 115000,
    });
  });

  it("menggratiskan ongkir untuk belanja di atas Rp 100.000", () => {
    const totals = calcTotals([{ price: 50500, qty: 2 }], null);
    expect(totals.shippingFee).toBe(0);
    expect(totals.total).toBe(101000);
  });

  it("HEMAT10 memotong 10% dari subtotal", () => {
    const totals = calcTotals([{ price: 20000, qty: 3 }], findPromo(PROMOS, "hemat10"));
    expect(totals.discount).toBe(6000);
    expect(totals.total).toBe(60000 - 6000 + 15000);
  });

  it("GRATISONGKIR memotong ongkir Rp 15.000", () => {
    const totals = calcTotals([{ price: 20000, qty: 3 }], findPromo(PROMOS, "GRATISONGKIR"));
    expect(totals.discount).toBe(15000);
    expect(totals.total).toBe(60000);
  });

  it("GRATISONGKIR tidak memotong apa pun bila ongkir sudah Rp 0", () => {
    const totals = calcTotals([{ price: 60000, qty: 2 }], findPromo(PROMOS, "GRATISONGKIR"));
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(120000);
  });

  it("menolak kode promo yang tidak dikenal", () => {
    expect(findPromo(PROMOS, "ASALASALAN")).toBeNull();
  });

  it("memberi nomor invoice berurutan per bulan", () => {
    const orders = [{ invoiceCode: "BQ-202612-001" }, { invoiceCode: "BQ-202612-007" }, { invoiceCode: "BQ-202611-020" }];
    expect(nextInvoiceCode(orders, "2026-12-17T10:00:00")).toBe("BQ-202612-008");
    expect(nextInvoiceCode(orders, "2027-01-02T10:00:00")).toBe("BQ-202701-001");
  });

  it("menggeser status sesuai urutan", () => {
    expect(nextStatus("Menunggu Pembayaran")).toBe("Dikemas");
    expect(nextStatus("Dikemas")).toBe("Dikirim");
    expect(nextStatus("Dikirim")).toBe("Selesai");
    expect(nextStatus("Selesai")).toBeNull();
  });

  it("menghitung pendapatan bulanan hanya dari pesanan yang sudah dibayar, melintasi tahun", () => {
    const orders = [
      { status: "Selesai" as const, total: 50000, createdAt: "2026-12-02T08:00:00" },
      { status: "Dikemas" as const, total: 20000, createdAt: "2026-12-16T08:00:00" },
      { status: "Menunggu Pembayaran" as const, total: 99000, createdAt: "2026-12-17T08:00:00" },
      { status: "Dikirim" as const, total: 30000, createdAt: "2027-01-05T08:00:00" },
      { status: "Selesai" as const, total: 70000, createdAt: "2026-10-01T08:00:00" },
    ];
    expect(monthlyRevenue(orders, "2027-01", 3)).toEqual([
      { month: "2026-11", revenue: 0, orders: 0 },
      { month: "2026-12", revenue: 70000, orders: 2 },
      { month: "2027-01", revenue: 30000, orders: 1 },
    ]);
  });

  it("menghitung persen kenaikan pendapatan, tanpa pembanding jika bulan lalu nol", () => {
    expect(percentChange(100000, 125000)).toBe(25);
    expect(percentChange(80000, 60000)).toBe(-25);
    expect(percentChange(0, 50000)).toBeNull();
  });
});
