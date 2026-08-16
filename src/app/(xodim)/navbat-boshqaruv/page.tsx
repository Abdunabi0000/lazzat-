import { talabQilish } from "@/lib/auth";
import { db } from "@/db";
import { queue, tables } from "@/db/schema";
import { desc, inArray } from "drizzle-orm";
import { sozlamalarniOl } from "@/lib/queries";
import { kelmaganlarniBelgilash } from "@/lib/mutations";
import NavbatEkran from "./ekran";

export const metadata = { title: "Navbat" };
export const dynamic = "force-dynamic";

export default async function NavbatBoshqaruv() {
  await talabQilish();
  const sozlama = await sozlamalarniOl();

  // Chaqirilgandan keyin javob bermaganlarni avtomatik "kelmadi" qilamiz
  await kelmaganlarniBelgilash(sozlama.navbatKutishDaqiqa);

  const [royxat, stollar] = await Promise.all([
    db
      .select()
      .from(queue)
      .where(inArray(queue.holat, ["kutilmoqda", "chaqirildi", "kelmadi"]))
      .orderBy(desc(queue.yaratilganVaqt)),
    db.select().from(tables).orderBy(tables.raqam),
  ]);

  return (
    <NavbatEkran
      boshlangich={royxat}
      stollar={stollar}
      kutishDaqiqa={sozlama.navbatKutishDaqiqa}
    />
  );
}
