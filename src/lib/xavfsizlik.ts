import { headers } from "next/headers";

// ─────────────────────────────────────────────────────────────
// So'rov chastotasini cheklash (rate limit)
// Xotirada saqlanadi — bitta serverli o'rnatish uchun yetarli.
// Bir necha instansiya bo'lsa Redis'ga ko'chiring.
// ─────────────────────────────────────────────────────────────
type Oyna = { soni: number; tugaydi: number };
const oynalar = new Map<string, Oyna>();

/** Vaqti o'tgan yozuvlarni tozalash (xotira o'smasin) */
function tozala(hozir: number) {
  if (oynalar.size < 5000) return;
  for (const [k, v] of oynalar) if (v.tugaydi < hozir) oynalar.delete(k);
}

export function chastotaTekshir(
  kalit: string,
  limit: number,
  oynaMs: number,
): { ruxsat: boolean; qolgan: number; kutingSoniya: number } {
  const hozir = Date.now();
  tozala(hozir);

  const mavjud = oynalar.get(kalit);
  if (!mavjud || mavjud.tugaydi < hozir) {
    oynalar.set(kalit, { soni: 1, tugaydi: hozir + oynaMs });
    return { ruxsat: true, qolgan: limit - 1, kutingSoniya: 0 };
  }

  mavjud.soni++;
  if (mavjud.soni > limit) {
    return {
      ruxsat: false,
      qolgan: 0,
      kutingSoniya: Math.ceil((mavjud.tugaydi - hozir) / 1000),
    };
  }
  return { ruxsat: true, qolgan: limit - mavjud.soni, kutingSoniya: 0 };
}

/** Muvaffaqiyatli amaldan keyin hisobni tiklash (masalan, to'g'ri parol) */
export function chastotaTiklash(kalit: string) {
  oynalar.delete(kalit);
}

// ─────────────────────────────────────────────────────────────
// IP manzil
// ─────────────────────────────────────────────────────────────
export function ipOl(req?: Request): string {
  const h = req?.headers;
  const olish = (n: string) => h?.get(n) ?? null;
  const fwd = olish("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return olish("x-real-ip") ?? olish("cf-connecting-ip") ?? "nomalum";
}

export async function ipOlServer(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") ?? h.get("cf-connecting-ip") ?? "nomalum";
}

// ─────────────────────────────────────────────────────────────
// CSRF: so'rov shu saytdan kelganini tekshirish
// (SameSite=lax cookie ustiga qo'shimcha himoya)
// ─────────────────────────────────────────────────────────────
export function manbaTogriMi(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!host) return false;
  // Origin yo'q bo'lsa (ba'zi mijozlar yubormaydi) — sec-fetch-site ga qaraymiz
  if (!origin) {
    const site = req.headers.get("sec-fetch-site");
    return !site || site === "same-origin" || site === "none";
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────
// Kiritilgan ma'lumotni tozalash / tekshirish
// ─────────────────────────────────────────────────────────────

/** Matnni kesib, bo'sh joylarini tozalaydi. Uzun bo'lsa qirqadi. */
export function matn(qiymat: unknown, maxUzunlik = 200): string {
  if (typeof qiymat !== "string") return "";
  return qiymat.trim().replace(/\s+/g, " ").slice(0, maxUzunlik);
}

/** Ko'p qatorli matn (izoh, tavsif) */
export function uzunMatn(qiymat: unknown, maxUzunlik = 1000): string {
  if (typeof qiymat !== "string") return "";
  return qiymat.trim().slice(0, maxUzunlik);
}

/** Xavfsiz son: NaN/Infinity/manfiy qiymatlardan himoya */
export function son(
  qiymat: unknown,
  { min = 0, max = 1_000_000_000, standart = 0 } = {},
): number {
  const n = typeof qiymat === "number" ? qiymat : Number(qiymat);
  if (!Number.isFinite(n)) return standart;
  return Math.min(max, Math.max(min, n));
}

/** Butun son */
export function butun(
  qiymat: unknown,
  { min = 0, max = 1_000_000, standart = 0 } = {},
): number {
  return Math.round(son(qiymat, { min, max, standart }));
}

/** Faqat ruxsat etilgan qiymatlardan biri */
export function tanlov<T extends readonly string[]>(
  qiymat: unknown,
  ruxsatlar: T,
  standart: T[number],
): T[number] {
  return typeof qiymat === "string" && (ruxsatlar as readonly string[]).includes(qiymat)
    ? (qiymat as T[number])
    : standart;
}

/** Login: faqat lotin harflari, raqam va pastki chiziq */
export function loginTozala(qiymat: unknown): string {
  if (typeof qiymat !== "string") return "";
  return qiymat
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, "")
    .slice(0, 32);
}

/** Rasm manzili: faqat http(s) yoki loyihaning o'z yuklamalari */
export function rasmManzil(qiymat: unknown): string | null {
  if (typeof qiymat !== "string") return null;
  const v = qiymat.trim();
  if (!v) return null;
  if (v.startsWith("/yuklamalar/")) {
    return /^\/yuklamalar\/[a-z0-9_-]+\.(jpg|jpeg|png|webp|avif|gif)$/i.test(v)
      ? v
      : null;
  }
  try {
    const u = new URL(v);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString().slice(0, 500);
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// JWT kaliti tekshiruvi
// ─────────────────────────────────────────────────────────────
export const STANDART_SECRET = "lazzat-restoran-maxfiy-kalit-uzgartiring-2026";

/** Ishlab chiqarishda standart kalit qolib ketmasin */
export function kalitniTekshir() {
  const s = process.env.JWT_SECRET;
  if (process.env.NODE_ENV !== "production") return;
  if (!s || s === STANDART_SECRET || s.length < 32) {
    throw new Error(
      "XAVFSIZLIK: ishlab chiqarish uchun .env dagi JWT_SECRET ni kamida 32 belgili maxfiy qiymatga o'zgartiring.",
    );
  }
}

/** Parol yetarlicha kuchlimi */
export function parolTekshir(parol: unknown): string | null {
  if (typeof parol !== "string") return "Parolni kiriting";
  if (parol.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lsin";
  if (parol.length > 72) return "Parol juda uzun (72 belgidan oshmasin)";
  if (/^\d+$/.test(parol) && parol.length < 8)
    return "Faqat raqamdan iborat parol juda oson — harf ham qo'shing";
  return null;
}
