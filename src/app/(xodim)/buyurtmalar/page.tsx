import { talabQilish } from "@/lib/auth";
import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { ochiqBuyurtmalar, tayyorlanmaydiganTaomlar } from "@/lib/queries";
import BuyurtmalarEkran from "./ekran";

export const metadata = { title: "Buyurtmalar" };
export const dynamic = "force-dynamic";

export default async function Buyurtmalar() {
  const session = await talabQilish();
  const [buyurtmalar, menyu, yetmaydi] = await Promise.all([
    ochiqBuyurtmalar(),
    db.select().from(menuItems).orderBy(menuItems.kategoriya, menuItems.nomi),
    tayyorlanmaydiganTaomlar(),
  ]);

  return (
    <BuyurtmalarEkran
      boshlangich={buyurtmalar}
      menyu={menyu.map((m) => ({ ...m, mavjud: m.mavjud && !yetmaydi.has(m.id) }))}
      meningId={session.id}
    />
  );
}
