import { egasiTalabQilish } from "@/lib/auth";
import { bugungiHolat } from "@/lib/queries";
import BoshqaruvJonli from "./jonli";

export const metadata = { title: "Bugun" };
export const dynamic = "force-dynamic";

export default async function Boshqaruv() {
  const session = await egasiTalabQilish();
  const holat = await bugungiHolat();

  return <BoshqaruvJonli boshlangich={holat} ism={session.ism.split(" ")[0]} />;
}
