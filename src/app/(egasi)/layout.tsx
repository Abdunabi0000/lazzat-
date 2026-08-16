import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reservations } from "@/db/schema";
import { egasiTalabQilish } from "@/lib/auth";
import { kamQolganlar } from "@/lib/queries";
import { EgasiQobiq, type Havola } from "@/components/qobiq";

export default async function EgasiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await egasiTalabQilish();
  const [kam, kutayotganBandlovlar] = await Promise.all([
    kamQolganlar(),
    db
      .select({ id: reservations.id })
      .from(reservations)
      .where(eq(reservations.holat, "kutilmoqda")),
  ]);

  const havolalar: Havola[] = [
    { yol: "/boshqaruv", matn: "Bugun", icon: "dashboard" },
    { yol: "/hisobot", matn: "Hisobot", icon: "hisobot" },
    {
      yol: "/bandlovlar",
      matn: "Bandlovlar",
      icon: "bandlov",
      belgi: kutayotganBandlovlar.length || undefined,
    },
    { yol: "/ombor", matn: "Ombor", icon: "ombor", belgi: kam.length || undefined },
    { yol: "/menyu", matn: "Menyu", icon: "menyu" },
    { yol: "/xodimlar", matn: "Xodimlar", icon: "xodimlar" },
    { yol: "/sozlamalar", matn: "Sozlamalar", icon: "sozlama" },
  ];

  return (
    <EgasiQobiq havolalar={havolalar} ism={session.ism}>
      {children}
    </EgasiQobiq>
  );
}
