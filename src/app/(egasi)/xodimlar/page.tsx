import { db } from "@/db";
import { tables, users } from "@/db/schema";
import { egasiTalabQilish } from "@/lib/auth";
import XodimlarEkran from "./ekran";

export const metadata = { title: "Xodimlar" };
export const dynamic = "force-dynamic";

export default async function Xodimlar() {
  const session = await egasiTalabQilish();
  const [royxat, stollar] = await Promise.all([
    db.select().from(users).orderBy(users.rol, users.ism),
    db.select().from(tables).orderBy(tables.raqam),
  ]);

  return (
    <XodimlarEkran
      royxat={royxat.map(({ parolHash: _, ...u }) => u)}
      stollar={stollar}
      meningId={session.id}
    />
  );
}
