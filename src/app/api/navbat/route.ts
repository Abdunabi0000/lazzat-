import { NextResponse } from "next/server";
import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { queue } from "@/db/schema";
import { kunOraligi, telefonNormal, tasodifiyKod } from "@/lib/utils";
import { kutishVaqti, sozlamalarniOl } from "@/lib/queries";
import { kelmaganlarniBelgilash } from "@/lib/mutations";

export const dynamic = "force-dynamic";

/** Mijoz navbatga yoziladi — login shart emas */
export async function POST(req: Request) {
  let tana: { ism?: string; telefon?: string; odamSoni?: number };
  try {
    tana = await req.json();
  } catch {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri so'rov" }, { status: 400 });
  }

  const ism = (tana.ism ?? "").trim();
  const telefon = telefonNormal(tana.telefon ?? "");
  const odamSoni = Math.min(20, Math.max(1, Math.round(tana.odamSoni ?? 2)));

  if (ism.length < 2)
    return NextResponse.json({ ok: false, xato: "Ismingizni yozing" }, { status: 400 });
  if (!telefon)
    return NextResponse.json(
      { ok: false, xato: "Telefon raqam noto'g'ri. Masalan: 90 123 45 67" },
      { status: 400 },
    );

  const sozlama = await sozlamalarniOl();
  await kelmaganlarniBelgilash(sozlama.navbatKutishDaqiqa);

  // Shu telefon bilan allaqachon kutayotgan bo'lsa — o'shani qaytaramiz
  const [mavjud] = await db
    .select()
    .from(queue)
    .where(and(eq(queue.telefon, telefon), eq(queue.holat, "kutilmoqda")));
  if (mavjud) {
    return NextResponse.json({ ok: true, kod: mavjud.kod, takror: true });
  }

  // Kunlik navbat raqami
  const { bosh } = kunOraligi(0);
  const [oxirgi] = await db
    .select({ raqam: queue.raqam })
    .from(queue)
    .where(gte(queue.yaratilganVaqt, bosh))
    .orderBy(desc(queue.raqam))
    .limit(1);

  const kod = tasodifiyKod(12);

  const [yozuv] = await db
    .insert(queue)
    .values({
      kod,
      raqam: (oxirgi?.raqam ?? 0) + 1,
      ism,
      telefon,
      odamSoni,
      holat: "kutilmoqda",
    })
    .returning();

  return NextResponse.json({ ok: true, kod: yozuv.kod, raqam: yozuv.raqam });
}

/** Navbat holati — mijoz sahifasi har 6 sekundda so'raydi */
export async function GET(req: Request) {
  const kod = new URL(req.url).searchParams.get("kod");
  if (!kod) return NextResponse.json({ xato: "Kod yo'q" }, { status: 400 });

  const sozlama = await sozlamalarniOl();
  await kelmaganlarniBelgilash(sozlama.navbatKutishDaqiqa);

  const [yozuv] = await db.select().from(queue).where(eq(queue.kod, kod));
  if (!yozuv) return NextResponse.json({ xato: "Topilmadi" }, { status: 404 });

  // Oldinda nechta kishi bor
  const oldingilar = await db
    .select({ n: sql<number>`count(*)` })
    .from(queue)
    .where(
      and(
        eq(queue.holat, "kutilmoqda"),
        sql`${queue.yaratilganVaqt} < ${yozuv.yaratilganVaqt}`,
      ),
    );

  const oldinda = yozuv.holat === "kutilmoqda" ? Number(oldingilar[0]?.n ?? 0) : 0;
  const kutish = await kutishVaqti(oldinda);

  return NextResponse.json({
    raqam: yozuv.raqam,
    ism: yozuv.ism,
    odamSoni: yozuv.odamSoni,
    holat: yozuv.holat,
    tableId: yozuv.tableId,
    oldinda,
    kutishDaqiqa: kutish,
    javobBerishDaqiqa: sozlama.navbatKutishDaqiqa,
    chaqirilganVaqt: yozuv.chaqirilganVaqt,
    yaratilganVaqt: yozuv.yaratilganVaqt,
  });
}
