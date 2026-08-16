"use server";

import { revalidatePath } from "next/cache";
import { talabQilish } from "@/lib/auth";
import {
  buyurtmaBekor,
  buyurtmaYaratish,
  buyurtmagaQoshish,
  chekTaomSoni,
  navbatHolat,
  navbatOchirish,
  navbatgaQolda,
  statusOzgartirish,
  tolovQabul,
  type Natija,
  type YangiBuyurtmaTaom,
} from "@/lib/mutations";
import { butun, matn, tanlov } from "@/lib/xavfsizlik";
import { telefonNormal } from "@/lib/utils";

function yangilash() {
  revalidatePath("/stollar");
  revalidatePath("/buyurtmalar");
  revalidatePath("/navbat-boshqaruv");
  revalidatePath("/boshqaruv");
}

export async function yangiBuyurtmaAction(kirish: {
  tableId: number;
  taomlar: YangiBuyurtmaTaom[];
  izoh?: string;
  majburan?: boolean;
  clientToken?: string;
}): Promise<Natija<{ orderId: number }>> {
  const s = await talabQilish();
  const natija = await buyurtmaYaratish({ ...kirish, staffId: s.id });
  if (natija.ok) yangilash();
  return natija;
}

export async function taomQoshishAction(
  orderId: number,
  taomlar: YangiBuyurtmaTaom[],
): Promise<Natija> {
  await talabQilish();
  const natija = await buyurtmagaQoshish(orderId, taomlar);
  if (natija.ok) yangilash();
  return natija;
}

export async function statusAction(
  orderId: number,
  status: "tayyorlanmoqda" | "tayyor" | "yetkazildi",
): Promise<Natija> {
  const s = await talabQilish();
  const natija = await statusOzgartirish(orderId, status, s.id);
  if (natija.ok) yangilash();
  return natija;
}

export async function bekorAction(
  orderId: number,
  sabab: string,
): Promise<Natija> {
  await talabQilish();
  const natija = await buyurtmaBekor(orderId, sabab);
  if (natija.ok) yangilash();
  return natija;
}

export async function tolovAction(
  orderId: number,
  turi: "naqd" | "karta",
): Promise<Natija<{ orderId: number }>> {
  const s = await talabQilish();
  const natija = await tolovQabul(orderId, turi, s.id);
  if (natija.ok) yangilash();
  return natija;
}

export async function navbatAction(
  id: number,
  holat: "chaqirildi" | "joylashtirildi" | "kelmadi" | "bekor",
  tableId?: number | null,
): Promise<Natija> {
  await talabQilish();
  const natija = await navbatHolat(
    butun(id, { min: 1 }),
    tanlov(
      holat,
      ["chaqirildi", "joylashtirildi", "kelmadi", "bekor"] as const,
      "chaqirildi",
    ),
    tableId == null ? tableId : butun(tableId, { min: 1 }),
  );
  if (natija.ok) yangilash();
  return natija;
}

/** Chekdagi taom sonini o'zgartirish (0 bo'lsa o'chiriladi) */
export async function chekSoniAction(
  orderItemId: number,
  soni: number,
): Promise<Natija<{ jami: number }>> {
  await talabQilish();
  const natija = await chekTaomSoni(
    butun(orderItemId, { min: 1 }),
    butun(soni, { min: 0, max: 99 }),
  );
  if (natija.ok) yangilash();
  return natija;
}

/** Telefon orqali kelgan mijozni navbatga qo'lda qo'shish */
export async function navbatQoshishAction(kirish: {
  ism: string;
  telefon: string;
  odamSoni: number;
}): Promise<Natija<{ kod: string; raqam: number }>> {
  await talabQilish();

  const ism = matn(kirish.ism, 60);
  const telefon = telefonNormal(kirish.telefon ?? "");
  if (ism.length < 2) return { ok: false, xato: "Mijoz ismini yozing" };
  if (!telefon)
    return { ok: false, xato: "Telefon raqam noto'g'ri. Masalan: 90 123 45 67" };

  const natija = await navbatgaQolda({
    ism,
    telefon,
    odamSoni: butun(kirish.odamSoni, { min: 1, max: 30, standart: 2 }),
  });
  if (natija.ok) yangilash();
  return natija;
}

export async function navbatOchirishAction(id: number): Promise<Natija> {
  await talabQilish();
  const natija = await navbatOchirish(butun(id, { min: 1 }));
  if (natija.ok) yangilash();
  return natija;
}
