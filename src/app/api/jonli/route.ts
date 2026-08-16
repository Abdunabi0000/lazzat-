import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { bugungiHolat, ochiqBuyurtmalar } from "@/lib/queries";
import { db } from "@/db";
import { queue } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * Polling uchun yagona endpoint.
 * ?tur=boshqaruv  → egasi dashboardi
 * ?tur=xodim      → ofitsiant ekrani
 */
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ xato: "Ruxsat yo'q" }, { status: 401 });
  }

  const tur = new URL(req.url).searchParams.get("tur") ?? "boshqaruv";

  if (tur === "xodim") {
    const [buyurtmalar, navbat] = await Promise.all([
      ochiqBuyurtmalar(),
      db
        .select()
        .from(queue)
        .where(inArray(queue.holat, ["kutilmoqda", "chaqirildi"]))
        .orderBy(queue.yaratilganVaqt),
    ]);
    return NextResponse.json({ buyurtmalar, navbat, vaqt: Date.now() });
  }

  if (session.rol !== "owner") {
    return NextResponse.json({ xato: "Ruxsat yo'q" }, { status: 403 });
  }

  const holat = await bugungiHolat();
  return NextResponse.json({ ...holat, vaqt: Date.now() });
}
