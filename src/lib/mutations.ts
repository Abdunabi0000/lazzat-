import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  inventory,
  inventoryLog,
  menuItems,
  orderItems,
  orders,
  payments,
  queue,
  recipes,
  tables,
} from "@/db/schema";
import { OCHIQ_STATUSLAR } from "./queries";

export type YangiBuyurtmaTaom = { menuItemId: number; soni: number };

export type YangiBuyurtma = {
  tableId: number;
  taomlar: YangiBuyurtmaTaom[];
  izoh?: string | null;
  staffId: number;
  /** Offline yuborishda takroriy yozuvning oldini oladi */
  clientToken?: string | null;
  /** Ofitsiant "stol band" ogohlantirishini ko'rib rozi bo'lgan bo'lsa */
  majburan?: boolean;
};

export type Natija<T = undefined> =
  | { ok: true; malumot?: T }
  | { ok: false; xato: string; kod?: "STOL_BAND" | "TAKROR" };

const hozir = () => new Date().toISOString();

// ─────────────────────────────────────────────────────────────
// Buyurtma yaratish
// ─────────────────────────────────────────────────────────────
export async function buyurtmaYaratish(
  kirish: YangiBuyurtma,
): Promise<Natija<{ orderId: number }>> {
  const { tableId, taomlar, staffId, izoh, clientToken, majburan } = kirish;

  if (!taomlar.length) return { ok: false, xato: "Kamida bitta taom tanlang" };

  // Takror yuborishni tekshirish (offline sinxronizatsiya)
  if (clientToken) {
    const [mavjud] = await db
      .select()
      .from(orders)
      .where(eq(orders.clientToken, clientToken));
    if (mavjud) return { ok: true, malumot: { orderId: mavjud.id } };
  }

  const [stol] = await db.select().from(tables).where(eq(tables.id, tableId));
  if (!stol) return { ok: false, xato: "Bunday stol topilmadi" };

  // Boshqa ofitsiant shu stolga buyurtma kiritganmi?
  const [ochiqBor] = await db
    .select()
    .from(orders)
    .where(
      and(eq(orders.tableId, tableId), inArray(orders.status, [...OCHIQ_STATUSLAR])),
    );

  if (ochiqBor && !majburan) {
    return {
      ok: false,
      kod: "STOL_BAND",
      xato: `${stol.raqam}-stolda allaqachon ochiq buyurtma bor (#${ochiqBor.id}). Yangi chek ochilsinmi?`,
    };
  }

  // Narxlarni serverdan olamiz — mijoz yuborgan narxga ishonmaymiz
  const ids = taomlar.map((t) => t.menuItemId);
  const taomMalumot = await db
    .select()
    .from(menuItems)
    .where(inArray(menuItems.id, ids));

  const qatorlar = taomlar
    .map((t) => {
      const m = taomMalumot.find((x) => x.id === t.menuItemId);
      if (!m) return null;
      return {
        menuItemId: m.id,
        nomi: m.nomi,
        soni: Math.max(1, Math.round(t.soni)),
        narx: m.narxi,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (!qatorlar.length)
    return { ok: false, xato: "Tanlangan taomlar menyuda topilmadi" };

  const jami = qatorlar.reduce((s, q) => s + q.soni * q.narx, 0);
  const vaqt = hozir();

  const [ord] = await db
    .insert(orders)
    .values({
      tableId,
      staffId,
      status: "yangi",
      jamiSumma: jami,
      izoh: izoh || null,
      clientToken: clientToken || null,
      yaratilganVaqt: vaqt,
      yangilanganVaqt: vaqt,
    })
    .returning();

  await db.insert(orderItems).values(qatorlar.map((q) => ({ ...q, orderId: ord.id })));

  await db.update(tables).set({ status: "band" }).where(eq(tables.id, tableId));

  return { ok: true, malumot: { orderId: ord.id } };
}

// ─────────────────────────────────────────────────────────────
// Mavjud buyurtmaga taom qo'shish
// ─────────────────────────────────────────────────────────────
export async function buyurtmagaQoshish(
  orderId: number,
  taomlar: YangiBuyurtmaTaom[],
): Promise<Natija> {
  const [ord] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!ord) return { ok: false, xato: "Buyurtma topilmadi" };
  if (!(OCHIQ_STATUSLAR as readonly string[]).includes(ord.status))
    return { ok: false, xato: "Bu buyurtma yopilgan — unga taom qo'shib bo'lmaydi" };

  const ids = taomlar.map((t) => t.menuItemId);
  const malumot = await db
    .select()
    .from(menuItems)
    .where(inArray(menuItems.id, ids));

  const qatorlar = taomlar
    .map((t) => {
      const m = malumot.find((x) => x.id === t.menuItemId);
      if (!m) return null;
      return {
        orderId,
        menuItemId: m.id,
        nomi: m.nomi,
        soni: Math.max(1, Math.round(t.soni)),
        narx: m.narxi,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (!qatorlar.length) return { ok: false, xato: "Taom tanlanmadi" };

  await db.insert(orderItems).values(qatorlar);

  const qoshilgan = qatorlar.reduce((s, q) => s + q.soni * q.narx, 0);
  await db
    .update(orders)
    .set({
      jamiSumma: ord.jamiSumma + qoshilgan,
      status: "yangi", // oshxona yangi taomni ko'rsin
      yangilanganVaqt: hozir(),
    })
    .where(eq(orders.id, orderId));

  return { ok: true };
}

// ─────────────────────────────────────────────────────────────
// Chekdagi taom sonini o'zgartirish / o'chirish
// ─────────────────────────────────────────────────────────────
async function jamiSummaniQaytaHisobla(orderId: number) {
  const qatorlar = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const jami = qatorlar.reduce((s, q) => s + q.soni * q.narx, 0);
  await db
    .update(orders)
    .set({ jamiSumma: jami, yangilanganVaqt: hozir() })
    .where(eq(orders.id, orderId));
  return { jami, qolgan: qatorlar.length };
}

export async function chekTaomSoni(
  orderItemId: number,
  yangiSoni: number,
): Promise<Natija<{ jami: number }>> {
  const [qator] = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.id, orderItemId));
  if (!qator) return { ok: false, xato: "Qator topilmadi" };

  const [ord] = await db.select().from(orders).where(eq(orders.id, qator.orderId));
  if (!ord) return { ok: false, xato: "Buyurtma topilmadi" };
  if (!(OCHIQ_STATUSLAR as readonly string[]).includes(ord.status))
    return { ok: false, xato: "Yopilgan chekni o'zgartirib bo'lmaydi" };

  const soni = Math.round(yangiSoni);
  if (!Number.isFinite(soni) || soni < 0 || soni > 99)
    return { ok: false, xato: "Son 0 va 99 orasida bo'lsin" };

  if (soni === 0) {
    await db.delete(orderItems).where(eq(orderItems.id, orderItemId));
  } else {
    await db
      .update(orderItems)
      .set({ soni })
      .where(eq(orderItems.id, orderItemId));
  }

  const { jami, qolgan } = await jamiSummaniQaytaHisobla(qator.orderId);

  // Chekda taom qolmasa — buyurtmani bekor qilamiz, stol bo'shaydi
  if (qolgan === 0) {
    await db
      .update(orders)
      .set({
        status: "bekor",
        bekorSababi: "Xato kiritildi",
        yopilganVaqt: hozir(),
        yangilanganVaqt: hozir(),
      })
      .where(eq(orders.id, qator.orderId));
    if (ord.tableId) await stolniBoshatish(ord.tableId);
  }

  return { ok: true, malumot: { jami } };
}

// ─────────────────────────────────────────────────────────────
// Status o'zgartirish (+ ombordan yechish)
// ─────────────────────────────────────────────────────────────
export async function statusOzgartirish(
  orderId: number,
  yangiStatus: "tayyorlanmoqda" | "tayyor" | "yetkazildi",
  userId: number,
): Promise<Natija> {
  const [ord] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!ord) return { ok: false, xato: "Buyurtma topilmadi" };
  if (ord.status === "bekor" || ord.status === "yakunlangan")
    return { ok: false, xato: "Bu buyurtma yopilgan" };

  // Tayyorlash boshlanganda ombordan mahsulot yechiladi (bir marta)
  if (yangiStatus === "tayyorlanmoqda" && ord.status === "yangi") {
    await ombordanYechish(orderId, userId);
  }

  await db
    .update(orders)
    .set({ status: yangiStatus, yangilanganVaqt: hozir() })
    .where(eq(orders.id, orderId));

  // Taom stolga berilganda stol "to'lov kutilmoqda" holatiga o'tadi
  if (yangiStatus === "yetkazildi" && ord.tableId) {
    await db
      .update(tables)
      .set({ status: "tolov_kutilmoqda" })
      .where(eq(tables.id, ord.tableId));
  }

  return { ok: true };
}

/** Retsept bo'yicha ombordan avtomatik yechish */
async function ombordanYechish(orderId: number, userId: number) {
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  if (!items.length) return;

  const menuIds = items
    .map((i) => i.menuItemId)
    .filter((x): x is number => x !== null);
  if (!menuIds.length) return;

  const retseptlar = await db
    .select()
    .from(recipes)
    .where(inArray(recipes.menuItemId, menuIds));
  if (!retseptlar.length) return;

  // Ombor bo'yicha jamlash
  const sarf = new Map<number, number>();
  for (const it of items) {
    for (const r of retseptlar.filter((r) => r.menuItemId === it.menuItemId)) {
      sarf.set(r.inventoryId, (sarf.get(r.inventoryId) ?? 0) + r.miqdor * it.soni);
    }
  }

  for (const [invId, miqdor] of sarf) {
    await db
      .update(inventory)
      .set({
        miqdori: sql`max(0, ${inventory.miqdori} - ${miqdor})`,
        yangilangan: hozir(),
      })
      .where(eq(inventory.id, invId));

    await db.insert(inventoryLog).values({
      inventoryId: invId,
      ozgarish: -miqdor,
      sabab: `Buyurtma #${orderId} tayyorlandi`,
      userId,
    });
  }
}

// ─────────────────────────────────────────────────────────────
// Bekor qilish — sabab majburiy
// ─────────────────────────────────────────────────────────────
export async function buyurtmaBekor(
  orderId: number,
  sabab: string,
): Promise<Natija> {
  if (!sabab.trim()) return { ok: false, xato: "Bekor qilish sababini tanlang" };

  const [ord] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!ord) return { ok: false, xato: "Buyurtma topilmadi" };
  if (ord.status === "yakunlangan")
    return { ok: false, xato: "To'langan buyurtmani bekor qilib bo'lmaydi" };

  await db
    .update(orders)
    .set({
      status: "bekor",
      bekorSababi: sabab.trim(),
      yangilanganVaqt: hozir(),
      yopilganVaqt: hozir(),
    })
    .where(eq(orders.id, orderId));

  if (ord.tableId) await stolniBoshatish(ord.tableId);

  return { ok: true };
}

/** Stolda boshqa ochiq buyurtma qolmagan bo'lsa — bo'sh qilamiz */
async function stolniBoshatish(tableId: number) {
  const qolgan = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(eq(orders.tableId, tableId), inArray(orders.status, [...OCHIQ_STATUSLAR])),
    );
  if (qolgan.length === 0) {
    await db.update(tables).set({ status: "bosh" }).where(eq(tables.id, tableId));
  }
}

// ─────────────────────────────────────────────────────────────
// To'lov qabul qilish
// ─────────────────────────────────────────────────────────────
export async function tolovQabul(
  orderId: number,
  turi: "naqd" | "karta",
  userId: number,
): Promise<Natija<{ orderId: number }>> {
  const [ord] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!ord) return { ok: false, xato: "Buyurtma topilmadi" };
  if (ord.status === "yakunlangan")
    return { ok: false, xato: "Bu chek allaqachon yopilgan" };
  if (ord.status === "bekor")
    return { ok: false, xato: "Bekor qilingan buyurtmani to'lab bo'lmaydi" };

  const vaqt = hozir();

  await db.insert(payments).values({
    orderId,
    summa: ord.jamiSumma,
    turi,
    qabulQilgan: userId,
    vaqt,
  });

  await db
    .update(orders)
    .set({ status: "yakunlangan", yangilanganVaqt: vaqt, yopilganVaqt: vaqt })
    .where(eq(orders.id, orderId));

  if (ord.tableId) await stolniBoshatish(ord.tableId);

  return { ok: true, malumot: { orderId } };
}

// ─────────────────────────────────────────────────────────────
// Navbat
// ─────────────────────────────────────────────────────────────
export async function navbatHolat(
  id: number,
  holat: "chaqirildi" | "joylashtirildi" | "kelmadi" | "bekor",
  tableId?: number | null,
): Promise<Natija> {
  const [n] = await db.select().from(queue).where(eq(queue.id, id));
  if (!n) return { ok: false, xato: "Navbat yozuvi topilmadi" };

  await db
    .update(queue)
    .set({
      holat,
      tableId: tableId ?? n.tableId,
      chaqirilganVaqt: holat === "chaqirildi" ? hozir() : n.chaqirilganVaqt,
    })
    .where(eq(queue.id, id));

  if (holat === "joylashtirildi" && tableId) {
    await db.update(tables).set({ status: "band" }).where(eq(tables.id, tableId));
  }

  return { ok: true };
}

/** Ofitsiant navbatga qo'lda odam qo'shadi (telefon orqali kelganlar uchun) */
export async function navbatgaQolda(kirish: {
  ism: string;
  telefon: string;
  odamSoni: number;
}): Promise<Natija<{ kod: string; raqam: number }>> {
  const { kunOraligi, tasodifiyKod } = await import("./utils");
  const { bosh } = kunOraligi(0);

  const [oxirgi] = await db
    .select({ raqam: queue.raqam })
    .from(queue)
    .where(sql`${queue.yaratilganVaqt} >= ${bosh}`)
    .orderBy(sql`${queue.raqam} desc`)
    .limit(1);

  const [yozuv] = await db
    .insert(queue)
    .values({
      kod: tasodifiyKod(12),
      raqam: (oxirgi?.raqam ?? 0) + 1,
      ism: kirish.ism,
      telefon: kirish.telefon,
      odamSoni: kirish.odamSoni,
      holat: "kutilmoqda",
    })
    .returning();

  return { ok: true, malumot: { kod: yozuv.kod, raqam: yozuv.raqam } };
}

export async function navbatOchirish(id: number): Promise<Natija> {
  await db.delete(queue).where(eq(queue.id, id));
  return { ok: true };
}

/**
 * "Mijoz kelmadi" — chaqirilgandan keyin belgilangan vaqt o'tsa avtomatik.
 * Har bir navbat so'rovida chaqiriladi (cron kerak emas).
 */
export async function kelmaganlarniBelgilash(kutishDaqiqa: number) {
  const chegara = new Date(Date.now() - kutishDaqiqa * 60_000).toISOString();
  const natija = await db
    .update(queue)
    .set({ holat: "kelmadi" })
    .where(
      and(
        eq(queue.holat, "chaqirildi"),
        sql`${queue.chaqirilganVaqt} IS NOT NULL AND ${queue.chaqirilganVaqt} < ${chegara}`,
      ),
    )
    .returning({ id: queue.id });
  return natija.length;
}

// ─────────────────────────────────────────────────────────────
// Ombor
// ─────────────────────────────────────────────────────────────
export async function omborYangilash(
  id: number,
  yangiMiqdor: number,
  sabab: string,
  userId: number,
): Promise<Natija> {
  const [item] = await db.select().from(inventory).where(eq(inventory.id, id));
  if (!item) return { ok: false, xato: "Mahsulot topilmadi" };

  const ozgarish = yangiMiqdor - item.miqdori;

  await db
    .update(inventory)
    .set({ miqdori: Math.max(0, yangiMiqdor), yangilangan: hozir() })
    .where(eq(inventory.id, id));

  if (ozgarish !== 0) {
    await db.insert(inventoryLog).values({
      inventoryId: id,
      ozgarish,
      sabab: sabab || "Qo'lda yangilandi",
      userId,
    });
  }

  return { ok: true };
}
