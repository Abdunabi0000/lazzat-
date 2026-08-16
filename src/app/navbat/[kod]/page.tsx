import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { queue } from "@/db/schema";
import NavbatHolatEkran from "./ekran";

export const metadata = { title: "Navbatdagi o'rningiz" };
export const dynamic = "force-dynamic";

export default async function NavbatHolat({
  params,
}: {
  params: Promise<{ kod: string }>;
}) {
  const { kod } = await params;
  const [yozuv] = await db.select().from(queue).where(eq(queue.kod, kod));
  if (!yozuv) notFound();

  return <NavbatHolatEkran kod={kod} raqam={yozuv.raqam} ism={yozuv.ism} />;
}
