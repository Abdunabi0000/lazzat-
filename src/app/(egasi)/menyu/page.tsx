import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { egasiTalabQilish } from "@/lib/auth";
import MenyuEkran from "./ekran";

export const metadata = { title: "Menyu" };
export const dynamic = "force-dynamic";

export default async function Menyu() {
  await egasiTalabQilish();
  const royxat = await db
    .select()
    .from(menuItems)
    .orderBy(menuItems.kategoriya, menuItems.nomi);
  return <MenyuEkran royxat={royxat} />;
}
