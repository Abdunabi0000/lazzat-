import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { inventory, inventoryLog, users } from "@/db/schema";
import { egasiTalabQilish } from "@/lib/auth";
import OmborEkran from "./ekran";

export const metadata = { title: "Ombor" };
export const dynamic = "force-dynamic";

export default async function Ombor() {
  await egasiTalabQilish();

  const [royxat, tarix] = await Promise.all([
    db.select().from(inventory).orderBy(inventory.nomi),
    db
      .select({
        id: inventoryLog.id,
        inventoryId: inventoryLog.inventoryId,
        ozgarish: inventoryLog.ozgarish,
        sabab: inventoryLog.sabab,
        vaqt: inventoryLog.vaqt,
        kim: users.ism,
      })
      .from(inventoryLog)
      .leftJoin(users, eq(inventoryLog.userId, users.id))
      .orderBy(desc(inventoryLog.vaqt))
      .limit(60),
  ]);

  return <OmborEkran royxat={royxat} tarix={tarix} />;
}
