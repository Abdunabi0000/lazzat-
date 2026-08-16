import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { buyurtmaYaratish } from "@/lib/mutations";

export const dynamic = "force-dynamic";

/** Offline navbatdan sinxronizatsiya uchun endpoint */
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, xato: "Ruxsat yo'q" }, { status: 401 });
  }

  let tana: {
    tableId?: number;
    taomlar?: { menuItemId: number; soni: number }[];
    izoh?: string;
    majburan?: boolean;
    clientToken?: string;
  };
  try {
    tana = await req.json();
  } catch {
    return NextResponse.json({ ok: false, xato: "Noto'g'ri so'rov" }, { status: 400 });
  }

  if (!tana.tableId || !Array.isArray(tana.taomlar) || tana.taomlar.length === 0) {
    return NextResponse.json(
      { ok: false, xato: "Stol va taomlar ko'rsatilishi shart" },
      { status: 400 },
    );
  }

  const natija = await buyurtmaYaratish({
    tableId: tana.tableId,
    taomlar: tana.taomlar,
    izoh: tana.izoh,
    majburan: tana.majburan,
    clientToken: tana.clientToken,
    staffId: session.id,
  });

  return NextResponse.json(natija, { status: natija.ok ? 200 : 409 });
}
