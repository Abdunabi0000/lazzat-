import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { getSession } from "@/lib/auth";
import { chastotaTekshir, ipOl, manbaTogriMi } from "@/lib/xavfsizlik";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BAYT = 4 * 1024 * 1024; // 4 MB

/** Ruxsat etilgan turlar va ularning haqiqiy fayl imzosi (magic bytes) */
const TURLAR: {
  mime: string;
  kengaytma: string;
  imzo: (b: Buffer) => boolean;
}[] = [
  {
    mime: "image/jpeg",
    kengaytma: "jpg",
    imzo: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: "image/png",
    kengaytma: "png",
    imzo: (b) =>
      b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    mime: "image/webp",
    kengaytma: "webp",
    imzo: (b) =>
      b.subarray(0, 4).toString("ascii") === "RIFF" &&
      b.subarray(8, 12).toString("ascii") === "WEBP",
  },
  {
    mime: "image/gif",
    kengaytma: "gif",
    imzo: (b) => b.subarray(0, 3).toString("ascii") === "GIF",
  },
];

export async function POST(req: Request) {
  // 1. Faqat kirgan foydalanuvchi
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, xato: "Ruxsat yo'q" }, { status: 401 });
  }
  // 2. Faqat egasi rasm yuklaydi
  if (session.rol !== "owner") {
    return NextResponse.json(
      { ok: false, xato: "Rasm yuklash faqat egasi uchun" },
      { status: 403 },
    );
  }
  // 3. So'rov shu saytdan kelganmi (CSRF)
  if (!manbaTogriMi(req)) {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri manba" }, { status: 403 });
  }
  // 4. Chastota: 10 daqiqada 30 ta rasm
  const chastota = chastotaTekshir(`yuklash:${session.id}:${ipOl(req)}`, 30, 600_000);
  if (!chastota.ruxsat) {
    return NextResponse.json(
      { ok: false, xato: "Juda ko'p yuklandi, biroz kuting" },
      { status: 429 },
    );
  }

  // 5. Hajmni sarlavhadan oldindan tekshirish
  const uzunlik = Number(req.headers.get("content-length") ?? 0);
  if (uzunlik > MAX_BAYT + 1024) {
    return NextResponse.json(
      { ok: false, xato: "Rasm 4 MB dan katta bo'lmasin" },
      { status: 413 },
    );
  }

  let fayl: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("rasm");
    if (f instanceof File) fayl = f;
  } catch {
    return NextResponse.json({ ok: false, xato: "Fayl o'qilmadi" }, { status: 400 });
  }

  if (!fayl) {
    return NextResponse.json({ ok: false, xato: "Rasm tanlanmadi" }, { status: 400 });
  }
  if (fayl.size === 0) {
    return NextResponse.json({ ok: false, xato: "Fayl bo'sh" }, { status: 400 });
  }
  if (fayl.size > MAX_BAYT) {
    return NextResponse.json(
      { ok: false, xato: "Rasm 4 MB dan katta bo'lmasin" },
      { status: 413 },
    );
  }

  const bayt = Buffer.from(await fayl.arrayBuffer());

  // 6. MIME emas, faylning haqiqiy imzosiga qaraymiz —
  //    kengaytmasi almashtirilgan skriptni o'tkazmaydi
  const tur = TURLAR.find((t) => t.imzo(bayt));
  if (!tur) {
    return NextResponse.json(
      { ok: false, xato: "Faqat JPG, PNG, WebP yoki GIF rasm yuklash mumkin" },
      { status: 415 },
    );
  }

  // 7. Nomni biz o'zimiz yasaymiz — mijoz yuborgan nom umuman ishlatilmaydi
  //    (yo'l bilan o'ynash / ustiga yozish imkoni yo'q)
  const nom = `${Date.now().toString(36)}-${crypto.randomBytes(8).toString("hex")}.${tur.kengaytma}`;

  const papka = path.join(process.cwd(), "public", "yuklamalar");
  await fs.mkdir(papka, { recursive: true });
  await fs.writeFile(path.join(papka, nom), bayt);

  return NextResponse.json({
    ok: true,
    url: `/yuklamalar/${nom}`,
    hajm: bayt.length,
    tur: tur.mime,
  });
}

/** Rasmni o'chirish (faqat o'z papkamizdagi fayl) */
export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.rol !== "owner") {
    return NextResponse.json({ ok: false, xato: "Ruxsat yo'q" }, { status: 403 });
  }
  if (!manbaTogriMi(req)) {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri manba" }, { status: 403 });
  }

  const url = new URL(req.url).searchParams.get("url") ?? "";
  // Qat'iy shablon — `..` yoki boshqa papkaga chiqib bo'lmaydi
  if (!/^\/yuklamalar\/[a-z0-9-]+\.(jpg|png|webp|gif)$/i.test(url)) {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri manzil" }, { status: 400 });
  }

  const toliq = path.join(process.cwd(), "public", url.replace(/^\//, ""));
  const papka = path.join(process.cwd(), "public", "yuklamalar");
  if (!toliq.startsWith(papka + path.sep)) {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri manzil" }, { status: 400 });
  }

  await fs.unlink(toliq).catch(() => {});
  return NextResponse.json({ ok: true });
}
