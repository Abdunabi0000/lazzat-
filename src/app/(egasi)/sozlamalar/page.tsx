import { egasiTalabQilish } from "@/lib/auth";
import { sozlamalarniOl } from "@/lib/queries";
import SozlamalarEkran from "./ekran";

export const metadata = { title: "Sozlamalar" };
export const dynamic = "force-dynamic";

export default async function Sozlamalar() {
  await egasiTalabQilish();
  const s = await sozlamalarniOl();
  return <SozlamalarEkran sozlama={s} />;
}
