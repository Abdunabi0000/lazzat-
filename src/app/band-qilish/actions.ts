"use server";

import { db } from "@/db";
import { reservations } from "@/db/schema";
import { tasodifiyKod, telefonNormal } from "@/lib/utils";

export type BandHolat = { ok?: boolean; xato?: string; kod?: string };

export async function bandQilishAction(
  _oldingi: BandHolat,
  formData: FormData,
): Promise<BandHolat> {
  const ism = String(formData.get("ism") ?? "").trim();
  const telefon = telefonNormal(String(formData.get("telefon") ?? ""));
  const odamSoni = Number(formData.get("odamSoni") ?? 2);
  const sana = String(formData.get("sana") ?? "");
  const vaqt = String(formData.get("vaqt") ?? "");

  if (ism.length < 2) return { xato: "Ismingizni yozing" };
  if (!telefon) return { xato: "Telefon raqam noto'g'ri. Masalan: 90 123 45 67" };
  if (!sana || !vaqt) return { xato: "Sana va vaqtni tanlang" };

  const tanlangan = new Date(`${sana}T${vaqt}`);
  if (Number.isNaN(tanlangan.getTime())) return { xato: "Sana yoki vaqt noto'g'ri" };
  if (tanlangan.getTime() < Date.now() - 60_000)
    return { xato: "O'tib ketgan vaqtga band qilib bo'lmaydi" };

  const kod = tasodifiyKod(10);
  await db.insert(reservations).values({
    kod,
    ism,
    telefon,
    odamSoni: Math.min(30, Math.max(1, Math.round(odamSoni))),
    sana,
    vaqt,
    holat: "kutilmoqda",
  });

  return { ok: true, kod };
}
