import Link from "next/link";
import { ArrowLeft, Clock, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { db } from "@/db";
import { queue, tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import NavbatForma from "./forma";

export const metadata = { title: "Navbatga yozilish" };
export const dynamic = "force-dynamic";

export default async function NavbatgaYozilish() {
  const kutayotganlar = await db
    .select({ id: queue.id })
    .from(queue)
    .where(eq(queue.holat, "kutilmoqda"));
  const bosh = await db
    .select({ id: tables.id })
    .from(tables)
    .where(eq(tables.status, "bosh"));

  return (
    <main className="min-h-dvh bg-krem-100">
      <header className="border-b border-kumir-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-kumir-500 transition-colors hover:text-kumir-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Bosh sahifa
          </Link>
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-lg font-bold text-kumir-950">Lazzat</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-md px-5 py-10">
        <div className="mb-8 text-center" data-aos="fade-up">
          <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
            Onlayn navbat
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-kumir-950">
            Navbatga yozilish
          </h1>
          <p className="mt-3 text-kumir-500">
            Ro&apos;yxatdan o&apos;tish shart emas — 30 soniyada tayyor
          </p>
        </div>

        <div
          className="mb-5 grid grid-cols-2 gap-3"
          data-aos="fade-up"
          data-aos-delay="80"
        >
          <div className="rounded-2xl border border-kumir-100 bg-white p-4 text-center">
            <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-zar-50 text-zar-600">
              <Users className="h-4 w-4" />
            </span>
            <p className="raqam mt-2 text-2xl font-bold text-kumir-950">
              {kutayotganlar.length}
            </p>
            <p className="text-[11px] font-semibold tracking-wide text-kumir-400 uppercase">
              Navbatda
            </p>
          </div>
          <div className="rounded-2xl border border-kumir-100 bg-white p-4 text-center">
            <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <Clock className="h-4 w-4" />
            </span>
            <p className="raqam mt-2 text-2xl font-bold text-kumir-950">
              {bosh.length}
            </p>
            <p className="text-[11px] font-semibold tracking-wide text-kumir-400 uppercase">
              Bo&apos;sh stol
            </p>
          </div>
        </div>

        <div
          className="rounded-3xl border border-kumir-100 bg-white p-6 shadow-[0_24px_48px_-28px_rgba(28,25,22,0.28)]"
          data-aos="fade-up"
          data-aos-delay="140"
        >
          <NavbatForma />
        </div>

        <p
          className="mt-6 text-center text-xs leading-relaxed text-kumir-400"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          Raqamingiz faqat sizni chaqirish uchun ishlatiladi.
          <br />
          Chaqirilgandan keyin 15 daqiqa ichida kelmasangiz, navbat keyingi
          mijozga o&apos;tadi.
        </p>
      </div>
    </main>
  );
}
