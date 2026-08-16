"use client";

import Link from "next/link";
import { BellRing, Clock, PartyPopper, RefreshCw, Users, XCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { usePolling, useSoat } from "@/lib/polling";
import { cn, daqiqaFarq, qanchaOldin } from "@/lib/utils";

type Holat = {
  raqam: number;
  ism: string;
  odamSoni: number;
  holat: "kutilmoqda" | "chaqirildi" | "joylashtirildi" | "kelmadi" | "bekor";
  oldinda: number;
  kutishDaqiqa: number;
  javobBerishDaqiqa: number;
  chaqirilganVaqt: string | null;
  yaratilganVaqt: string;
};

export default function NavbatHolatEkran({
  kod,
  raqam,
  ism,
}: {
  kod: string;
  raqam: number;
  ism: string;
}) {
  const { malumot: h, yangila, xato } = usePolling<Holat>(
    `/api/navbat?kod=${kod}`,
    {
      raqam,
      ism,
      odamSoni: 2,
      holat: "kutilmoqda",
      oldinda: 0,
      kutishDaqiqa: 0,
      javobBerishDaqiqa: 15,
      chaqirilganVaqt: null,
      yaratilganVaqt: new Date().toISOString(),
    },
    6000,
  );
  const hozir = useSoat(10000);

  const chaqirildi = h.holat === "chaqirildi";
  const joylashdi = h.holat === "joylashtirildi";
  const otdi = h.holat === "kelmadi" || h.holat === "bekor";

  const qolganDaqiqa = h.chaqirilganVaqt
    ? Math.max(0, h.javobBerishDaqiqa - daqiqaFarq(h.chaqirilganVaqt, hozir))
    : h.javobBerishDaqiqa;

  return (
    <main
      className={cn(
        "flex min-h-dvh flex-col transition-colors duration-500",
        chaqirildi ? "bg-emerald-600" : "bg-krem-100",
      )}
    >
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 py-8">
        {/* Sarlavha */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span
              className={cn(
                "text-lg font-bold",
                chaqirildi ? "text-white" : "text-kumir-950",
              )}
            >
              Lazzat
            </span>
          </Link>
          <button
            onClick={yangila}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors",
              chaqirildi
                ? "text-white/70 hover:text-white"
                : "text-kumir-400 hover:text-kumir-900",
            )}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {xato ? "Aloqa yo'q" : "Yangilash"}
          </button>
        </div>

        {/* ── Asosiy karta ── */}
        <div
          className="anim-kirish flex flex-1 flex-col justify-center"
          data-aos="zoom-in"
          data-aos-duration="600"
        >
          {chaqirildi && (
            <div className="rounded-3xl bg-white p-8 text-center shadow-2xl">
              <span className="puls-yashil mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-white">
                <BellRing className="h-10 w-10" />
              </span>
              <h1 className="mt-6 text-3xl font-bold text-kumir-900">
                Navbatingiz keldi!
              </h1>
              <p className="mt-2 text-kumir-600">
                {h.ism}, stolingiz tayyor. Marhamat, kiring.
              </p>

              <div className="mt-6 rounded-2xl bg-amber-50 p-4">
                <p className="flex items-center justify-center gap-2 font-bold text-amber-900">
                  <Clock className="h-4 w-4" />
                  {qolganDaqiqa} daqiqa ichida keling
                </p>
                <p className="mt-1 text-xs text-amber-700">
                  Aks holda navbat keyingi mijozga o&apos;tadi
                </p>
              </div>
            </div>
          )}

          {joylashdi && (
            <div className="rounded-3xl bg-white p-8 text-center shadow-2xl">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-zar-400 text-4xl">
                <PartyPopper className="h-10 w-10 text-kumir-950" />
              </span>
              <h1 className="mt-6 text-3xl font-bold text-kumir-900">
                Xush kelibsiz!
              </h1>
              <p className="mt-2 text-kumir-600">
                Yoqimli ishtaha, {h.ism}. Ofitsiantimiz hozir keladi.
              </p>
            </div>
          )}

          {otdi && (
            <div className="rounded-3xl bg-white p-8 text-center shadow-2xl">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-rose-100 text-rose-600">
                <XCircle className="h-10 w-10" />
              </span>
              <h1 className="mt-6 text-2xl font-bold text-kumir-900">
                {h.holat === "kelmadi"
                  ? "Navbatingiz o'tib ketdi"
                  : "Navbat bekor qilindi"}
              </h1>
              <p className="mt-2 text-sm text-kumir-600">
                {h.holat === "kelmadi"
                  ? "Chaqirilgandan keyin javob bo'lmadi. Qaytadan yozilishingiz mumkin."
                  : "Sizni navbatdan chiqarishdi."}
              </p>
              <Link
                href="/navbat"
                className="mt-6 inline-flex h-12 items-center rounded-xl bg-kumir-900 px-6 font-bold text-white"
              >
                Qaytadan navbatga yozilish
              </Link>
            </div>
          )}

          {h.holat === "kutilmoqda" && (
            <div className="rounded-3xl bg-white p-8 text-center shadow-2xl">
              <p className="text-xs font-bold tracking-widest text-kumir-400 uppercase">
                Navbat raqamingiz
              </p>
              <p className="raqam mt-2 text-7xl leading-none font-bold text-kumir-900">
                {h.raqam}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-kumir-100 bg-kumir-50 p-4">
                  <p className="raqam text-3xl font-bold text-kumir-900">
                    {h.oldinda}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-kumir-500">
                    Oldingizda
                  </p>
                </div>
                <div className="rounded-2xl border border-zar-200 bg-zar-50 p-4">
                  <p className="raqam text-3xl font-bold text-zar-700">
                    {h.kutishDaqiqa === 0 ? "~5" : h.kutishDaqiqa}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-zar-700">
                    Daqiqa (taxminan)
                  </p>
                </div>
              </div>

              {h.oldinda === 0 && (
                <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                  Siz navbatda birinchisiz — tez orada chaqiramiz
                </p>
              )}

              <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-kumir-400">
                <Users className="h-3.5 w-3.5" />
                {h.odamSoni} kishi · {qanchaOldin(h.yaratilganVaqt, hozir)}{" "}
                yozildingiz
              </p>
            </div>
          )}
        </div>

        {/* Pastki eslatma */}
        <p
          className={cn(
            "mt-8 text-center text-xs leading-relaxed",
            chaqirildi ? "text-white/60" : "text-kumir-400",
          )}
        >
          Bu sahifa o&apos;zi yangilanadi — yopmasangiz bo&apos;ldi.
          <br />
          Havolani saqlab qo&apos;ying: keyin ham holatni ko&apos;rasiz.
        </p>
      </div>
    </main>
  );
}
