import { talabQilish } from "@/lib/auth";
import { db } from "@/db";
import { menuItems, tables } from "@/db/schema";
import { ochiqBuyurtmalar, tayyorlanmaydiganTaomlar } from "@/lib/queries";
import StollarEkran from "./ekran";

export const metadata = { title: "Stollar" };
export const dynamic = "force-dynamic";

export default async function Stollar() {
  await talabQilish();

  const [stollar, menyu, buyurtmalar, yetmaydi] = await Promise.all([
    db.select().from(tables).orderBy(tables.raqam),
    db.select().from(menuItems).orderBy(menuItems.kategoriya, menuItems.nomi),
    ochiqBuyurtmalar(),
    tayyorlanmaydiganTaomlar(),
  ]);

  return (
    <StollarEkran
      stollar={stollar}
      menyu={menyu.map((m) => ({
        ...m,
        mavjud: m.mavjud && !yetmaydi.has(m.id),
      }))}
      boshlangichBuyurtmalar={buyurtmalar}
    />
  );
}
