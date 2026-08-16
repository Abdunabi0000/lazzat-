"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { parolTogriMi, sessiyaOchish, sessiyaYopish } from "@/lib/auth";
import {
  chastotaTekshir,
  chastotaTiklash,
  ipOlServer,
  loginTozala,
} from "@/lib/xavfsizlik";

export type KirishHolat = { xato?: string };

/** Bir IP dan 5 daqiqada ko'pi bilan 10 marta kirishga urinish */
const URINISH_LIMIT = 10;
const URINISH_OYNA = 5 * 60_000;

export async function kirishAction(
  _oldingi: KirishHolat,
  formData: FormData,
): Promise<KirishHolat> {
  const login = loginTozala(formData.get("login"));
  const parol = String(formData.get("parol") ?? "");
  const xomKeyin = String(formData.get("keyin") ?? "");

  // Ochiq yo'naltirishning oldini olamiz: faqat ichki yo'l
  const keyin =
    xomKeyin.startsWith("/") && !xomKeyin.startsWith("//") ? xomKeyin : "";

  if (!login || !parol) return { xato: "Login va parolni kiriting" };

  const ip = await ipOlServer();
  const chastota = chastotaTekshir(`kirish:${ip}`, URINISH_LIMIT, URINISH_OYNA);
  if (!chastota.ruxsat) {
    const daqiqa = Math.ceil(chastota.kutingSoniya / 60);
    return {
      xato: `Juda ko'p urinish. ${daqiqa} daqiqadan keyin qayta urinib ko'ring.`,
    };
  }

  const [user] = await db.select().from(users).where(eq(users.login, login));

  // Foydalanuvchi topilmasa ham parolni tekshirgandek vaqt sarflaymiz —
  // shunda login mavjudligini vaqt bo'yicha aniqlab bo'lmaydi.
  const togri = user
    ? await parolTogriMi(parol, user.parolHash)
    : await parolTogriMi(parol, "$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");

  if (!user || !togri) {
    return { xato: "Login yoki parol noto'g'ri" };
  }
  if (!user.faol) {
    return { xato: "Bu hisob o'chirilgan. Egasiga murojaat qiling." };
  }

  chastotaTiklash(`kirish:${ip}`);

  await sessiyaOchish({
    id: user.id,
    ism: user.ism,
    rol: user.rol,
    login: user.login,
  });

  redirect(keyin || (user.rol === "owner" ? "/boshqaruv" : "/stollar"));
}

export async function chiqishAction() {
  await sessiyaYopish();
  redirect("/kirish");
}
