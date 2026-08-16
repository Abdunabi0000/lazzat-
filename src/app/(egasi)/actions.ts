"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  inventory,
  menuItems,
  orders,
  reservations,
  settings as settingsTable,
  tables,
  users,
} from "@/db/schema";
import { egasiTalabQilish, hashParol } from "@/lib/auth";
import { omborYangilash, type Natija } from "@/lib/mutations";
import {
  butun,
  loginTozala,
  matn,
  parolTekshir,
  rasmManzil,
  son,
  tanlov,
  uzunMatn,
} from "@/lib/xavfsizlik";
import { BELGI_KALITLARI } from "@/components/belgilar";
import { telefonNormal } from "@/lib/utils";

const BIRLIKLAR = ["kg", "l", "dona", "quti", "g", "ml"] as const;
const KATEGORIYALAR = [
  "Asosiy taomlar",
  "Sho'rvalar",
  "Grill",
  "Salatlar",
  "Nonlar",
  "Ichimliklar",
  "Shirinliklar",
] as const;
const JOYLASHUVLAR = ["Zal", "Ayvon", "VIP", "Terassa"] as const;

// ═════════════════════════════════════════════════════════════
// OMBOR
// ═════════════════════════════════════════════════════════════
export async function omborQoshish(kirish: {
  nomi: string;
  miqdori: number;
  birlik: string;
  minChegara: number;
}): Promise<Natija> {
  await egasiTalabQilish();

  const nomi = matn(kirish.nomi, 80);
  if (nomi.length < 2) return { ok: false, xato: "Mahsulot nomini yozing" };

  const [mavjud] = await db
    .select({ id: inventory.id })
    .from(inventory)
    .where(eq(inventory.nomi, nomi));
  if (mavjud)
    return { ok: false, xato: "Bunday nomli mahsulot allaqachon bor" };

  await db.insert(inventory).values({
    nomi,
    miqdori: son(kirish.miqdori, { max: 1_000_000 }),
    birlik: tanlov(kirish.birlik, BIRLIKLAR, "kg"),
    minChegara: son(kirish.minChegara, { max: 1_000_000 }),
  });
  revalidatePath("/ombor");
  revalidatePath("/boshqaruv");
  return { ok: true };
}

export async function omborMiqdor(
  id: number,
  yangiMiqdor: number,
  sabab: string,
): Promise<Natija> {
  const s = await egasiTalabQilish();
  const n = await omborYangilash(
    butun(id, { min: 1 }),
    son(yangiMiqdor, { max: 1_000_000 }),
    matn(sabab, 100) || "Qo'lda yangilandi",
    s.id,
  );
  if (n.ok) {
    revalidatePath("/ombor");
    revalidatePath("/boshqaruv");
  }
  return n;
}

/** Mahsulot nomi, birligi va chegarasini tahrirlash */
export async function omborTahrir(
  id: number,
  kirish: { nomi: string; birlik: string; minChegara: number },
): Promise<Natija> {
  await egasiTalabQilish();

  const nomi = matn(kirish.nomi, 80);
  if (nomi.length < 2) return { ok: false, xato: "Mahsulot nomini yozing" };

  const [band] = await db
    .select({ id: inventory.id })
    .from(inventory)
    .where(and(eq(inventory.nomi, nomi), ne(inventory.id, id)));
  if (band) return { ok: false, xato: "Bu nom boshqa mahsulotda ishlatilgan" };

  await db
    .update(inventory)
    .set({
      nomi,
      birlik: tanlov(kirish.birlik, BIRLIKLAR, "kg"),
      minChegara: son(kirish.minChegara, { max: 1_000_000 }),
    })
    .where(eq(inventory.id, butun(id, { min: 1 })));

  revalidatePath("/ombor");
  revalidatePath("/boshqaruv");
  return { ok: true };
}

export async function omborOchirish(id: number): Promise<Natija> {
  await egasiTalabQilish();
  await db.delete(inventory).where(eq(inventory.id, butun(id, { min: 1 })));
  revalidatePath("/ombor");
  revalidatePath("/boshqaruv");
  return { ok: true };
}

// ═════════════════════════════════════════════════════════════
// MENYU
// ═════════════════════════════════════════════════════════════
export type TaomKirish = {
  nomi: string;
  kategoriya: string;
  narxi: number;
  tavsif?: string;
  belgi?: string;
  rasmUrl?: string | null;
  tayyorlashDaqiqa: number;
};

function taomniTozala(k: TaomKirish) {
  return {
    nomi: matn(k.nomi, 80),
    kategoriya: tanlov(k.kategoriya, KATEGORIYALAR, "Asosiy taomlar"),
    narxi: son(k.narxi, { min: 0, max: 100_000_000 }),
    tavsif: uzunMatn(k.tavsif, 400) || null,
    belgi: tanlov(k.belgi, BELGI_KALITLARI, "taom"),
    rasmUrl: rasmManzil(k.rasmUrl),
    tayyorlashDaqiqa: butun(k.tayyorlashDaqiqa, { min: 1, max: 600, standart: 15 }),
  };
}

export async function taomQoshish(kirish: TaomKirish): Promise<Natija> {
  await egasiTalabQilish();
  const v = taomniTozala(kirish);

  if (v.nomi.length < 2) return { ok: false, xato: "Taom nomini yozing" };
  if (v.narxi <= 0) return { ok: false, xato: "Narxni to'g'ri kiriting" };

  await db.insert(menuItems).values(v);
  revalidatePath("/menyu");
  revalidatePath("/");
  return { ok: true };
}

export async function taomYangilash(
  id: number,
  kirish: TaomKirish,
): Promise<Natija> {
  await egasiTalabQilish();
  const v = taomniTozala(kirish);

  if (v.nomi.length < 2) return { ok: false, xato: "Taom nomini yozing" };
  if (v.narxi <= 0) return { ok: false, xato: "Narxni to'g'ri kiriting" };

  await db
    .update(menuItems)
    .set(v)
    .where(eq(menuItems.id, butun(id, { min: 1 })));

  revalidatePath("/menyu");
  revalidatePath("/");
  revalidatePath("/stollar");
  return { ok: true };
}

/** "Tugadi" tugmasi — bitta bosishda taomni vaqtincha o'chirish */
export async function taomMavjudlik(
  id: number,
  mavjud: boolean,
): Promise<Natija> {
  await egasiTalabQilish();
  await db
    .update(menuItems)
    .set({ mavjud: !!mavjud })
    .where(eq(menuItems.id, butun(id, { min: 1 })));
  revalidatePath("/menyu");
  revalidatePath("/stollar");
  revalidatePath("/");
  return { ok: true };
}

export async function taomOchirish(id: number): Promise<Natija> {
  await egasiTalabQilish();
  await db.delete(menuItems).where(eq(menuItems.id, butun(id, { min: 1 })));
  revalidatePath("/menyu");
  revalidatePath("/");
  return { ok: true };
}

// ═════════════════════════════════════════════════════════════
// XODIMLAR
// ═════════════════════════════════════════════════════════════
export async function xodimQoshish(kirish: {
  ism: string;
  login: string;
  parol: string;
  telefon?: string;
  rol: "owner" | "staff";
}): Promise<Natija> {
  await egasiTalabQilish();

  const ism = matn(kirish.ism, 80);
  const login = loginTozala(kirish.login);
  const rol = tanlov(kirish.rol, ["owner", "staff"] as const, "staff");

  if (ism.length < 2) return { ok: false, xato: "Ismni to'liq yozing" };
  if (login.length < 3)
    return { ok: false, xato: "Login kamida 3 ta belgidan iborat bo'lsin" };

  const parolXato = parolTekshir(kirish.parol);
  if (parolXato) return { ok: false, xato: parolXato };

  const [mavjud] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.login, login));
  if (mavjud) return { ok: false, xato: "Bu login band. Boshqasini tanlang." };

  await db.insert(users).values({
    ism,
    login,
    parolHash: await hashParol(kirish.parol),
    telefon: kirish.telefon ? telefonNormal(kirish.telefon) : null,
    rol,
  });
  revalidatePath("/xodimlar");
  return { ok: true };
}

/** Ism, telefon, login va rolni tahrirlash */
export async function xodimTahrir(
  id: number,
  kirish: {
    ism: string;
    login: string;
    telefon?: string;
    rol: "owner" | "staff";
  },
): Promise<Natija> {
  const s = await egasiTalabQilish();
  const xodimId = butun(id, { min: 1 });

  const ism = matn(kirish.ism, 80);
  const login = loginTozala(kirish.login);
  const rol = tanlov(kirish.rol, ["owner", "staff"] as const, "staff");

  if (ism.length < 2) return { ok: false, xato: "Ismni to'liq yozing" };
  if (login.length < 3)
    return { ok: false, xato: "Login kamida 3 ta belgidan iborat bo'lsin" };

  // O'zining egalik huquqini tortib olishdan saqlaymiz
  if (s.id === xodimId && rol !== "owner")
    return { ok: false, xato: "O'zingizni ofitsiantga o'tkaza olmaysiz" };

  const [band] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.login, login), ne(users.id, xodimId)));
  if (band) return { ok: false, xato: "Bu login band. Boshqasini tanlang." };

  await db
    .update(users)
    .set({
      ism,
      login,
      rol,
      telefon: kirish.telefon ? telefonNormal(kirish.telefon) : null,
    })
    .where(eq(users.id, xodimId));

  revalidatePath("/xodimlar");
  return { ok: true };
}

export async function xodimParol(id: number, parol: string): Promise<Natija> {
  await egasiTalabQilish();
  const xato = parolTekshir(parol);
  if (xato) return { ok: false, xato };

  await db
    .update(users)
    .set({ parolHash: await hashParol(parol) })
    .where(eq(users.id, butun(id, { min: 1 })));
  revalidatePath("/xodimlar");
  return { ok: true };
}

export async function xodimFaollik(
  id: number,
  faol: boolean,
): Promise<Natija> {
  const s = await egasiTalabQilish();
  const xodimId = butun(id, { min: 1 });
  if (s.id === xodimId) return { ok: false, xato: "O'zingizni o'chira olmaysiz" };

  // Oxirgi faol egani o'chirib qo'ymaslik
  if (!faol) {
    const egalar = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.rol, "owner"), eq(users.faol, true)));
    if (egalar.length <= 1 && egalar.some((e) => e.id === xodimId))
      return { ok: false, xato: "Oxirgi egani o'chirib bo'lmaydi" };
  }

  await db.update(users).set({ faol: !!faol }).where(eq(users.id, xodimId));
  revalidatePath("/xodimlar");
  return { ok: true };
}

export async function xodimOchirish(id: number): Promise<Natija> {
  const s = await egasiTalabQilish();
  const xodimId = butun(id, { min: 1 });
  if (s.id === xodimId) return { ok: false, xato: "O'zingizni o'chira olmaysiz" };

  const [xodim] = await db.select().from(users).where(eq(users.id, xodimId));
  if (!xodim) return { ok: false, xato: "Xodim topilmadi" };

  if (xodim.rol === "owner") {
    const egalar = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.rol, "owner"));
    if (egalar.length <= 1)
      return { ok: false, xato: "Oxirgi egani o'chirib bo'lmaydi" };
  }

  // Ochiq buyurtmasi bo'lsa o'chirmaymiz — chek egasiz qolmasin
  const ochiq = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.staffId, xodimId));
  const ochiqlar = ochiq.length;

  if (ochiqlar > 0) {
    // Tarix buzilmasin: hisobni faqat o'chirib qo'yamiz
    await db.update(users).set({ faol: false }).where(eq(users.id, xodimId));
    revalidatePath("/xodimlar");
    return {
      ok: false,
      xato: `Bu xodimda ${ochiqlar} ta buyurtma tarixi bor — hisob butunlay o'chirilmadi, faqat kirish yopildi.`,
    };
  }

  await db.delete(users).where(eq(users.id, xodimId));
  revalidatePath("/xodimlar");
  return { ok: true };
}

// ═════════════════════════════════════════════════════════════
// STOLLAR
// ═════════════════════════════════════════════════════════════
export async function stolQoshish(kirish: {
  raqam: number;
  sigim: number;
  joylashuv: string;
}): Promise<Natija> {
  await egasiTalabQilish();
  const raqam = butun(kirish.raqam, { min: 1, max: 9999, standart: 1 });

  const [mavjud] = await db
    .select({ id: tables.id })
    .from(tables)
    .where(eq(tables.raqam, raqam));
  if (mavjud) return { ok: false, xato: "Bunday raqamli stol allaqachon bor" };

  await db.insert(tables).values({
    raqam,
    sigim: butun(kirish.sigim, { min: 1, max: 100, standart: 4 }),
    joylashuv: tanlov(kirish.joylashuv, JOYLASHUVLAR, "Zal"),
  });
  revalidatePath("/xodimlar");
  revalidatePath("/stollar");
  return { ok: true };
}

export async function stolTahrir(
  id: number,
  kirish: { raqam: number; sigim: number; joylashuv: string },
): Promise<Natija> {
  await egasiTalabQilish();
  const stolId = butun(id, { min: 1 });
  const raqam = butun(kirish.raqam, { min: 1, max: 9999, standart: 1 });

  const [band] = await db
    .select({ id: tables.id })
    .from(tables)
    .where(and(eq(tables.raqam, raqam), ne(tables.id, stolId)));
  if (band) return { ok: false, xato: "Bu raqam boshqa stolda ishlatilgan" };

  await db
    .update(tables)
    .set({
      raqam,
      sigim: butun(kirish.sigim, { min: 1, max: 100, standart: 4 }),
      joylashuv: tanlov(kirish.joylashuv, JOYLASHUVLAR, "Zal"),
    })
    .where(eq(tables.id, stolId));

  revalidatePath("/xodimlar");
  revalidatePath("/stollar");
  return { ok: true };
}

export async function stolOchirish(id: number): Promise<Natija> {
  await egasiTalabQilish();
  const stolId = butun(id, { min: 1 });

  const [stol] = await db.select().from(tables).where(eq(tables.id, stolId));
  if (!stol) return { ok: false, xato: "Stol topilmadi" };
  if (stol.status !== "bosh")
    return { ok: false, xato: "Band stolni o'chirib bo'lmaydi" };

  // Tarixi bor stolni o'chirsak, eski cheklar stolsiz qoladi
  const tarix = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.tableId, stolId));
  if (tarix.length > 0)
    return {
      ok: false,
      xato: `Bu stolda ${tarix.length} ta buyurtma tarixi bor — o'chirib bo'lmaydi. Kerak bo'lsa raqamini o'zgartiring.`,
    };

  await db.delete(tables).where(eq(tables.id, stolId));
  revalidatePath("/xodimlar");
  revalidatePath("/stollar");
  return { ok: true };
}

// ═════════════════════════════════════════════════════════════
// SOZLAMALAR
// ═════════════════════════════════════════════════════════════
export async function sozlamaSaqlash(kirish: {
  nomi: string;
  shior: string;
  manzil: string;
  telefon: string;
  ishBoshlanish: string;
  ishTugash: string;
  instagram: string;
  telegram: string;
  navbatKutishDaqiqa: number;
  ortachaStolDaqiqa: number;
}): Promise<Natija> {
  await egasiTalabQilish();

  const nomi = matn(kirish.nomi, 60);
  if (nomi.length < 2) return { ok: false, xato: "Restoran nomini yozing" };

  const vaqtShakl = (v: string, standart: string) =>
    /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : standart;

  const qiymatlar = {
    nomi,
    shior: matn(kirish.shior, 120),
    manzil: matn(kirish.manzil, 200),
    telefon: matn(kirish.telefon, 30),
    ishBoshlanish: vaqtShakl(matn(kirish.ishBoshlanish, 5), "10:00"),
    ishTugash: vaqtShakl(matn(kirish.ishTugash, 5), "23:00"),
    instagram: matn(kirish.instagram, 60).replace(/^@/, "") || null,
    telegram: matn(kirish.telegram, 60).replace(/^@/, "") || null,
    navbatKutishDaqiqa: butun(kirish.navbatKutishDaqiqa, {
      min: 3,
      max: 120,
      standart: 15,
    }),
    ortachaStolDaqiqa: butun(kirish.ortachaStolDaqiqa, {
      min: 10,
      max: 300,
      standart: 45,
    }),
  };

  const [mavjud] = await db.select().from(settingsTable).limit(1);
  if (mavjud) {
    await db
      .update(settingsTable)
      .set(qiymatlar)
      .where(eq(settingsTable.id, mavjud.id));
  } else {
    await db.insert(settingsTable).values(qiymatlar);
  }

  revalidatePath("/sozlamalar");
  revalidatePath("/");
  return { ok: true };
}

// ═════════════════════════════════════════════════════════════
// STOL BANDLOVLARI (rezervatsiya)
// ═════════════════════════════════════════════════════════════
export async function rezervHolat(
  id: number,
  holat: "kutilmoqda" | "tasdiqlandi" | "bekor",
  tableId?: number | null,
): Promise<Natija> {
  await egasiTalabQilish();
  const rezId = butun(id, { min: 1 });

  const [rez] = await db
    .select()
    .from(reservations)
    .where(eq(reservations.id, rezId));
  if (!rez) return { ok: false, xato: "Bandlov topilmadi" };

  const yangiHolat = tanlov(
    holat,
    ["kutilmoqda", "tasdiqlandi", "bekor"] as const,
    "kutilmoqda",
  );

  let stol: number | null = rez.tableId;
  if (tableId !== undefined) {
    stol = tableId === null ? null : butun(tableId, { min: 1 });
    if (stol !== null) {
      const [bor] = await db.select().from(tables).where(eq(tables.id, stol));
      if (!bor) return { ok: false, xato: "Bunday stol yo'q" };
      if (bor.sigim < rez.odamSoni)
        return {
          ok: false,
          xato: `${bor.raqam}-stol ${bor.sigim} kishilik — ${rez.odamSoni} kishi sig'maydi`,
        };
    }
  }

  await db
    .update(reservations)
    .set({ holat: yangiHolat, tableId: stol })
    .where(eq(reservations.id, rezId));

  revalidatePath("/bandlovlar");
  return { ok: true };
}

export async function rezervOchirish(id: number): Promise<Natija> {
  await egasiTalabQilish();
  await db
    .delete(reservations)
    .where(eq(reservations.id, butun(id, { min: 1 })));
  revalidatePath("/bandlovlar");
  return { ok: true };
}
