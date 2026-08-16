import { and, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import {
  inventory,
  menuItems,
  orderItems,
  orders,
  payments,
  queue,
  tables,
  users,
  settings as settingsTable,
} from "@/db/schema";
import { kunOraligi, oxirgiKunlar } from "./utils";

export const OCHIQ_STATUSLAR = [
  "yangi",
  "tayyorlanmoqda",
  "tayyor",
  "yetkazildi",
] as const;

export async function sozlamalarniOl() {
  const [s] = await db.select().from(settingsTable).limit(1);
  return (
    s ?? {
      id: 0,
      nomi: "Lazzat",
      shior: "Uyingizdagidek mazza",
      manzil: "",
      telefon: "",
      navbatKutishDaqiqa: 15,
      ortachaStolDaqiqa: 45,
    }
  );
}

/** Ombordagi kam qolgan mahsulotlar */
export async function kamQolganlar() {
  const hammasi = await db.select().from(inventory);
  return hammasi
    .filter((i) => i.miqdori <= i.minChegara)
    .sort((a, b) => a.miqdori / (a.minChegara || 1) - b.miqdori / (b.minChegara || 1));
}

/** Dashboard: "Bugun menda nima bor" */
export async function bugungiHolat() {
  const { bosh, oxir } = kunOraligi(0);

  const bugungiBuyurtmalar = await db
    .select()
    .from(orders)
    .where(and(gte(orders.yaratilganVaqt, bosh), lt(orders.yaratilganVaqt, oxir)));

  const bugungiTolovlar = await db
    .select()
    .from(payments)
    .where(and(gte(payments.vaqt, bosh), lt(payments.vaqt, oxir)));

  const stollar = await db.select().from(tables).orderBy(tables.raqam);

  const navbat = await db
    .select()
    .from(queue)
    .where(eq(queue.holat, "kutilmoqda"))
    .orderBy(queue.yaratilganVaqt);

  const kam = await kamQolganlar();

  const soni = (s: string) => bugungiBuyurtmalar.filter((o) => o.status === s).length;

  const naqd = bugungiTolovlar
    .filter((p) => p.turi === "naqd")
    .reduce((s, p) => s + p.summa, 0);
  const karta = bugungiTolovlar
    .filter((p) => p.turi === "karta")
    .reduce((s, p) => s + p.summa, 0);

  // Ochiq buyurtmalarni stollarga bog'lash
  const ochiq = bugungiBuyurtmalar.filter((o) =>
    (OCHIQ_STATUSLAR as readonly string[]).includes(o.status),
  );

  return {
    buyurtmalar: {
      jami: bugungiBuyurtmalar.length,
      yangi: soni("yangi"),
      tayyorlanmoqda: soni("tayyorlanmoqda"),
      tayyor: soni("tayyor"),
      yetkazildi: soni("yetkazildi"),
      yakunlangan: soni("yakunlangan"),
      bekor: soni("bekor"),
    },
    stollar,
    stolHolati: {
      bosh: stollar.filter((t) => t.status === "bosh").length,
      band: stollar.filter((t) => t.status === "band").length,
      tolov: stollar.filter((t) => t.status === "tolov_kutilmoqda").length,
      jami: stollar.length,
    },
    ochiqBuyurtmalar: ochiq,
    navbat,
    tushum: { naqd, karta, jami: naqd + karta, cheklar: bugungiTolovlar.length },
    kamQolgan: kam,
  };
}

/** Buyurtmani taomlari bilan olish */
export async function buyurtmaToliq(orderId: number) {
  const [ord] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!ord) return null;
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const [stol] = ord.tableId
    ? await db.select().from(tables).where(eq(tables.id, ord.tableId))
    : [null];
  const [xodim] = ord.staffId
    ? await db.select().from(users).where(eq(users.id, ord.staffId))
    : [null];
  const tolovlar = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId));
  return { ...ord, items, stol, xodim, tolovlar };
}

export type ToliqBuyurtma = NonNullable<Awaited<ReturnType<typeof buyurtmaToliq>>>;

/** Ochiq (yakunlanmagan) buyurtmalar — ofitsiant ekrani uchun */
export async function ochiqBuyurtmalar(staffId?: number) {
  const shartlar = [
    inArray(orders.status, [...OCHIQ_STATUSLAR]),
  ];
  if (staffId) shartlar.push(eq(orders.staffId, staffId));

  const rows = await db
    .select()
    .from(orders)
    .where(and(...shartlar))
    .orderBy(desc(orders.yaratilganVaqt));

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, ids));
  const stollar = await db.select().from(tables);
  const xodimlar = await db.select().from(users);

  return rows.map((o) => ({
    ...o,
    items: items.filter((i) => i.orderId === o.id),
    stol: stollar.find((t) => t.id === o.tableId) ?? null,
    xodim: xodimlar.find((u) => u.id === o.staffId) ?? null,
  }));
}

export type OchiqBuyurtma = Awaited<ReturnType<typeof ochiqBuyurtmalar>>[number];

/** Kunlik/haftalik hisobot */
export async function hisobot(oraliq: "bugun" | "kecha" | "hafta" | "oy") {
  const { bosh, oxir } =
    oraliq === "bugun"
      ? kunOraligi(0)
      : oraliq === "kecha"
        ? kunOraligi(1)
        : oraliq === "hafta"
          ? oxirgiKunlar(7)
          : oxirgiKunlar(30);

  const buyurtmalar = await db
    .select()
    .from(orders)
    .where(and(gte(orders.yaratilganVaqt, bosh), lt(orders.yaratilganVaqt, oxir)));

  const tolovlar = await db
    .select()
    .from(payments)
    .where(and(gte(payments.vaqt, bosh), lt(payments.vaqt, oxir)));

  const ids = buyurtmalar.map((o) => o.id);
  const items =
    ids.length > 0
      ? await db.select().from(orderItems).where(inArray(orderItems.orderId, ids))
      : [];

  const yakunlanganIds = new Set(
    buyurtmalar.filter((o) => o.status === "yakunlangan").map((o) => o.id),
  );

  // Eng ko'p sotilgan taomlar (faqat yakunlangan buyurtmalardan)
  const taomlar = new Map<string, { nomi: string; soni: number; summa: number }>();
  for (const it of items) {
    if (!yakunlanganIds.has(it.orderId)) continue;
    const mavjud = taomlar.get(it.nomi) ?? { nomi: it.nomi, soni: 0, summa: 0 };
    mavjud.soni += it.soni;
    mavjud.summa += it.soni * it.narx;
    taomlar.set(it.nomi, mavjud);
  }
  const top = [...taomlar.values()].sort((a, b) => b.soni - a.soni);

  // Bekor qilinganlar sabab bo'yicha
  const bekorlar = buyurtmalar.filter((o) => o.status === "bekor");
  const sabablar = new Map<string, number>();
  for (const b of bekorlar) {
    const s = b.bekorSababi || "Sabab ko'rsatilmagan";
    sabablar.set(s, (sabablar.get(s) ?? 0) + 1);
  }

  const naqd = tolovlar.filter((p) => p.turi === "naqd").reduce((s, p) => s + p.summa, 0);
  const karta = tolovlar.filter((p) => p.turi === "karta").reduce((s, p) => s + p.summa, 0);

  // Kunlar kesimida tushum (grafik uchun)
  const kunlar = new Map<string, number>();
  for (const p of tolovlar) {
    const kun = new Date(p.vaqt).toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "2-digit",
    });
    kunlar.set(kun, (kunlar.get(kun) ?? 0) + p.summa);
  }

  // Xodimlar kesimida
  const xodimlar = await db.select().from(users);
  const xodimStat = xodimlar
    .filter((u) => u.rol === "staff")
    .map((u) => {
      const uniki = buyurtmalar.filter(
        (o) => o.staffId === u.id && o.status === "yakunlangan",
      );
      return {
        ism: u.ism,
        buyurtma: uniki.length,
        summa: uniki.reduce((s, o) => s + o.jamiSumma, 0),
      };
    })
    .sort((a, b) => b.summa - a.summa);

  const yakunlangan = buyurtmalar.filter((o) => o.status === "yakunlangan");

  return {
    oraliq,
    tushum: { naqd, karta, jami: naqd + karta },
    buyurtmalar: {
      jami: buyurtmalar.length,
      yakunlangan: yakunlangan.length,
      bekor: bekorlar.length,
      ochiq: buyurtmalar.filter((o) =>
        (OCHIQ_STATUSLAR as readonly string[]).includes(o.status),
      ).length,
    },
    ortachaChek: yakunlangan.length
      ? (naqd + karta) / yakunlangan.length
      : 0,
    topTaomlar: top,
    bekorSabablari: [...sabablar.entries()]
      .map(([sabab, soni]) => ({ sabab, soni }))
      .sort((a, b) => b.soni - a.soni),
    kunlikTushum: [...kunlar.entries()].map(([kun, summa]) => ({ kun, summa })),
    xodimStat,
  };
}

/** Navbat uchun taxminiy kutish vaqti (daqiqa) */
export async function kutishVaqti(oldindaNechta: number) {
  const s = await sozlamalarniOl();
  const stollar = await db.select().from(tables);
  const bosh = stollar.filter((t) => t.status === "bosh").length;

  if (bosh > oldindaNechta) return 0; // hoziroq joy bor
  const jami = stollar.length || 1;
  // Har `jami` ta mijozdan keyin bitta "to'lqin" bo'shaydi
  const tolqin = Math.ceil((oldindaNechta + 1 - bosh) / Math.max(1, jami));
  return Math.max(5, tolqin * s.ortachaStolDaqiqa);
}

/** Menyu + retseptga qarab qaysi taom omborda yetmasligini aniqlash */
export async function tayyorlanmaydiganTaomlar() {
  const kam = await kamQolganlar();
  if (kam.length === 0) return new Set<number>();
  const bosh = kam.filter((i) => i.miqdori <= 0).map((i) => i.id);
  if (bosh.length === 0) return new Set<number>();
  const { recipes } = await import("@/db/schema");
  const rows = await db
    .select()
    .from(recipes)
    .where(inArray(recipes.inventoryId, bosh));
  return new Set(rows.map((r) => r.menuItemId));
}
