import { desc } from "drizzle-orm";
import { db } from "@/db";
import { reservations, tables } from "@/db/schema";
import { egasiTalabQilish } from "@/lib/auth";
import BandlovlarEkran from "./ekran";

export const metadata = { title: "Stol bandlovlari" };
export const dynamic = "force-dynamic";

export default async function Bandlovlar() {
  await egasiTalabQilish();

  const [royxat, stollar] = await Promise.all([
    db
      .select()
      .from(reservations)
      .orderBy(desc(reservations.sana), desc(reservations.vaqt)),
    db.select().from(tables).orderBy(tables.raqam),
  ]);

  return <BandlovlarEkran royxat={royxat} stollar={stollar} />;
}
