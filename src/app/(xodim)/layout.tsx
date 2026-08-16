import { talabQilish } from "@/lib/auth";
import { db } from "@/db";
import { orders, queue } from "@/db/schema";
import { inArray } from "drizzle-orm";
import { XodimQobiq, type Havola } from "@/components/qobiq";

export default async function XodimLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await talabQilish();

  const ochiq = await db
    .select({ id: orders.id })
    .from(orders)
    .where(inArray(orders.status, ["yangi", "tayyorlanmoqda", "tayyor"]));
  const navbat = await db
    .select({ id: queue.id })
    .from(queue)
    .where(inArray(queue.holat, ["kutilmoqda"]));

  const havolalar: Havola[] = [
    { yol: "/stollar", matn: "Stollar", icon: "stollar" },
    {
      yol: "/buyurtmalar",
      matn: "Buyurtmalar",
      icon: "buyurtma",
      belgi: ochiq.length || undefined,
    },
    {
      yol: "/navbat-boshqaruv",
      matn: "Navbat",
      icon: "navbat",
      belgi: navbat.length || undefined,
    },
  ];

  return (
    <XodimQobiq havolalar={havolalar} ism={session.ism}>
      {children}
    </XodimQobiq>
  );
}
