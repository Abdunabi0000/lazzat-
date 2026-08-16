import { egasiTalabQilish } from "@/lib/auth";
import { hisobot } from "@/lib/queries";
import HisobotEkran from "./ekran";

export const metadata = { title: "Hisobot" };
export const dynamic = "force-dynamic";

const RUXSAT = ["bugun", "kecha", "hafta", "oy"] as const;
type Oraliq = (typeof RUXSAT)[number];

export default async function Hisobot({
  searchParams,
}: {
  searchParams: Promise<{ oraliq?: string }>;
}) {
  await egasiTalabQilish();
  const { oraliq } = await searchParams;
  const tanlangan: Oraliq = RUXSAT.includes(oraliq as Oraliq)
    ? (oraliq as Oraliq)
    : "bugun";

  const malumot = await hisobot(tanlangan);
  return <HisobotEkran malumot={malumot} oraliq={tanlangan} />;
}
