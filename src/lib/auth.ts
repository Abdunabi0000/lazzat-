import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  COOKIE_NAME,
  signSession,
  verifySession,
  type SessionPayload,
} from "./jwt";

export { COOKIE_NAME };
export type { SessionPayload };

/** bcrypt murakkabligi — 12 raund (2026 uchun oqilona muvozanat) */
const RAUNDLAR = 12;

export function hashParol(parol: string) {
  return bcrypt.hash(parol, RAUNDLAR);
}

export function parolTogriMi(parol: string, hash: string) {
  return bcrypt.compare(parol, hash);
}

export async function sessiyaOchish(user: SessionPayload) {
  const token = await signSession(user);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function sessiyaYopish() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

/**
 * Joriy foydalanuvchi.
 * Cookie'dagi JWT to'g'ri bo'lishi yetarli emas — foydalanuvchi bazada
 * hali ham mavjud va faol ekanini tekshiramiz. Shunda egasi xodimni
 * o'chirsa, uning ochiq sessiyasi ham darhol kuchini yo'qotadi.
 * `cache` tufayli bitta so'rov ichida faqat bir marta bazaga boradi.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const jar = await cookies();
  const payload = await verifySession(jar.get(COOKIE_NAME)?.value);
  if (!payload) return null;

  const [u] = await db
    .select({
      id: users.id,
      ism: users.ism,
      rol: users.rol,
      login: users.login,
      faol: users.faol,
    })
    .from(users)
    .where(eq(users.id, payload.id));

  if (!u || !u.faol) return null;

  // Rol bazadan olinadi — token eskirgan bo'lsa ham haqiqiy huquq amal qiladi
  return { id: u.id, ism: u.ism, rol: u.rol, login: u.login };
});

/** Kirgan bo'lishi shart — aks holda /kirish ga yuboriladi */
export async function talabQilish(): Promise<SessionPayload> {
  const s = await getSession();
  if (!s) redirect("/kirish");
  return s;
}

/** Faqat egasi uchun */
export async function egasiTalabQilish(): Promise<SessionPayload> {
  const s = await talabQilish();
  if (s.rol !== "owner") redirect("/stollar");
  return s;
}
