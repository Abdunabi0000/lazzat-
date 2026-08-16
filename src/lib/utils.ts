export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** 38000 → "38 000" */
export function som(n: number, suffix = true) {
  const s = Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return suffix ? `${s} so'm` : s;
}

/** 1250000 → "1.25 mln" (dashboard kartalari uchun ixcham) */
export function somQisqa(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)} mln`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} ming`;
  return String(Math.round(n));
}

export function vaqt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("uz-UZ", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function sana(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("uz-UZ", {
    day: "numeric",
    month: "long",
  });
}

export function sanaToliq(iso: string) {
  const d = new Date(iso);
  return `${sana(iso)}, ${vaqt(iso)}`;
}

/** "12 daqiqa oldin" */
export function qanchaOldin(iso: string, hozir = Date.now()) {
  const farq = Math.max(0, hozir - new Date(iso).getTime());
  const daq = Math.floor(farq / 60000);
  if (daq < 1) return "hozirgina";
  if (daq < 60) return `${daq} daq oldin`;
  const soat = Math.floor(daq / 60);
  if (soat < 24) return `${soat} soat oldin`;
  return `${Math.floor(soat / 24)} kun oldin`;
}

export function daqiqaFarq(iso: string, hozir = Date.now()) {
  return Math.floor((hozir - new Date(iso).getTime()) / 60000);
}

/** Mahalliy vaqt bo'yicha kun boshi/oxiri (ISO, UTC) */
export function kunOraligi(kunOrqaga = 0) {
  const bosh = new Date();
  bosh.setDate(bosh.getDate() - kunOrqaga);
  bosh.setHours(0, 0, 0, 0);
  const oxir = new Date(bosh);
  oxir.setDate(oxir.getDate() + 1);
  return { bosh: bosh.toISOString(), oxir: oxir.toISOString() };
}

/** Oxirgi N kun oralig'i */
export function oxirgiKunlar(n: number) {
  const bosh = new Date();
  bosh.setDate(bosh.getDate() - (n - 1));
  bosh.setHours(0, 0, 0, 0);
  const oxir = new Date();
  oxir.setHours(23, 59, 59, 999);
  return { bosh: bosh.toISOString(), oxir: oxir.toISOString() };
}

export function tasodifiyKod(uzunlik = 10) {
  const harflar = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < uzunlik; i++)
    s += harflar[Math.floor(Math.random() * harflar.length)];
  return s;
}

/** Telefon raqamni tozalash va tekshirish: +998XXXXXXXXX */
export function telefonNormal(raw: string) {
  const raqamlar = raw.replace(/\D/g, "");
  if (raqamlar.length === 9) return "+998" + raqamlar;
  if (raqamlar.length === 12 && raqamlar.startsWith("998")) return "+" + raqamlar;
  if (raqamlar.length === 13 && raqamlar.startsWith("9998"))
    return "+" + raqamlar.slice(1);
  return null;
}

export function telefonChiroyli(t: string) {
  const r = t.replace(/\D/g, "");
  if (r.length !== 12) return t;
  return `+${r.slice(0, 3)} ${r.slice(3, 5)} ${r.slice(5, 8)} ${r.slice(8, 10)} ${r.slice(10)}`;
}

// ── Buyurtma statuslari ──────────────────────────────────────
export const BUYURTMA_STATUS = {
  yangi: { yorliq: "Yangi", rang: "sky" },
  tayyorlanmoqda: { yorliq: "Tayyorlanmoqda", rang: "amber" },
  tayyor: { yorliq: "Tayyor", rang: "emerald" },
  yetkazildi: { yorliq: "Berildi", rang: "violet" },
  yakunlangan: { yorliq: "Yakunlangan", rang: "slate" },
  bekor: { yorliq: "Bekor qilingan", rang: "rose" },
} as const;

export type BuyurtmaStatus = keyof typeof BUYURTMA_STATUS;

export const STATUS_CLASS: Record<BuyurtmaStatus, string> = {
  yangi: "bg-sky-50 text-sky-700 border-sky-200",
  tayyorlanmoqda: "bg-amber-50 text-amber-800 border-amber-200",
  tayyor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  yetkazildi: "bg-violet-50 text-violet-700 border-violet-200",
  yakunlangan: "bg-kumir-100 text-kumir-600 border-kumir-200",
  bekor: "bg-rose-50 text-rose-700 border-rose-200",
};

/** Statusdan keyin nima bo'ladi */
export const KEYINGI_STATUS: Partial<Record<BuyurtmaStatus, BuyurtmaStatus>> = {
  yangi: "tayyorlanmoqda",
  tayyorlanmoqda: "tayyor",
  tayyor: "yetkazildi",
};

export const KEYINGI_TUGMA: Partial<Record<BuyurtmaStatus, string>> = {
  yangi: "Tayyorlashni boshlash",
  tayyorlanmoqda: "Tayyor deb belgilash",
  tayyor: "Stolga berildi",
};

// ── Stol statuslari ──────────────────────────────────────────
export const STOL_STATUS = {
  bosh: {
    yorliq: "Bo'sh",
    class: "bg-emerald-500",
    yumshoq: "bg-emerald-50 border-emerald-300 text-emerald-800",
  },
  band: {
    yorliq: "Band",
    class: "bg-amber-500",
    yumshoq: "bg-amber-50 border-amber-300 text-amber-900",
  },
  tolov_kutilmoqda: {
    yorliq: "To'lov kutilmoqda",
    class: "bg-rose-500",
    yumshoq: "bg-rose-50 border-rose-300 text-rose-800",
  },
} as const;

export type StolStatus = keyof typeof STOL_STATUS;

// ── Bekor qilish sabablari ───────────────────────────────────
export const BEKOR_SABABLARI = [
  "Mijoz fikridan qaytdi",
  "Mahsulot tugadi",
  "Xato kiritildi",
  "Mijoz uzoq kutdi",
  "Boshqa sabab",
] as const;

// ── Navbat holatlari ─────────────────────────────────────────
export const NAVBAT_HOLAT = {
  kutilmoqda: { yorliq: "Kutilmoqda", class: "bg-sky-50 text-sky-700 border-sky-200" },
  chaqirildi: { yorliq: "Chaqirildi", class: "bg-amber-50 text-amber-800 border-amber-200" },
  joylashtirildi: {
    yorliq: "Joylashtirildi",
    class: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  kelmadi: { yorliq: "Kelmadi", class: "bg-rose-50 text-rose-700 border-rose-200" },
  bekor: { yorliq: "Bekor qilindi", class: "bg-kumir-100 text-kumir-600 border-kumir-200" },
} as const;
