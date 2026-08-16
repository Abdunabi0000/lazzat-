"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  CreditCard,
  RefreshCw,
  Users,
  Wallet,
  ArrowRight,
  Clock,
} from "lucide-react";
import { usePolling, useSoat } from "@/lib/polling";
import type { bugungiHolat } from "@/lib/queries";
import {
  cn,
  som,
  STOL_STATUS,
  qanchaOldin,
  BUYURTMA_STATUS,
  type StolStatus,
  type BuyurtmaStatus,
} from "@/lib/utils";
import { StatusIkon } from "@/components/ui";

type Holat = Awaited<ReturnType<typeof bugungiHolat>>;

export default function BoshqaruvJonli({
  boshlangich,
  ism,
}: {
  boshlangich: Holat;
  ism: string;
}) {
  const { malumot: h, yangila, oxirgi, xato } = usePolling<Holat>(
    "/api/jonli?tur=boshqaruv",
    boshlangich,
    8000,
  );
  const hozir = useSoat(20000);

  const soat = new Date().getHours();
  const salom =
    soat < 11 ? "Xayrli tong" : soat < 17 ? "Xayrli kun" : "Xayrli kech";

  const sana = new Date().toLocaleDateString("uz-UZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Sarlavha */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-kumir-400 capitalize">{sana}</p>
          <h1 className="mt-0.5 text-[26px] leading-tight font-bold tracking-tight text-kumir-900 sm:text-3xl">
            {salom}, {ism}
          </h1>
        </div>
        <button
          onClick={yangila}
          className="flex items-center gap-2 rounded-xl border border-kumir-200 bg-white px-3.5 py-2 text-sm font-semibold text-kumir-600 transition-colors hover:bg-kumir-50"
        >
          <RefreshCw className="h-4 w-4" />
          <span className="hidden sm:inline">
            {xato
              ? "Ulanish yo'q"
              : `Yangilandi ${qanchaOldin(new Date(oxirgi).toISOString(), hozir)}`}
          </span>
          <span className="sm:hidden">Yangilash</span>
        </button>
      </div>

      {/* ── Ombor ogohlantirishi ── */}
      {h.kamQolgan.length > 0 && (
        <Link
          href="/ombor"
          className="anim-kirish mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 transition-colors hover:bg-rose-100/70"
        >
          <span className="puls-qizil mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-500 text-white">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-rose-900">
              Omborda {h.kamQolgan.length} ta mahsulot tugayapti
            </p>
            <p className="mt-1 text-sm text-rose-700">
              {h.kamQolgan
                .slice(0, 4)
                .map((i) => `${i.nomi} — ${i.miqdori} ${i.birlik}`)
                .join(" · ")}
              {h.kamQolgan.length > 4 && ` va yana ${h.kamQolgan.length - 4} ta`}
            </p>
          </div>
          <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-rose-400" />
        </Link>
      )}

      {/* ── Tushum ── */}
      <div className="mb-5 grid gap-4 lg:grid-cols-3" data-aos="fade-up">
        <div className="karta relative overflow-hidden bg-kumir-950 p-5 text-white lg:col-span-2">
          <div className="naqsh-zar absolute inset-0 opacity-60" />
          <div className="relative">
            <div className="flex items-center gap-2 text-kumir-400">
              <Wallet className="h-4 w-4" />
              <span className="text-xs font-bold tracking-widest uppercase">
                Bugungi tushum
              </span>
            </div>
            <p className="raqam mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              {som(h.tushum.jami, false)}
              <span className="ml-2 text-lg font-semibold text-kumir-400">
                so&apos;m
              </span>
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Banknote className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-bold tracking-wide uppercase">
                    Naqd
                  </span>
                </div>
                <p className="raqam mt-1 text-xl font-bold">
                  {som(h.tushum.naqd, false)}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-1.5 text-sky-300">
                  <CreditCard className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-bold tracking-wide uppercase">
                    Karta
                  </span>
                </div>
                <p className="raqam mt-1 text-xl font-bold">
                  {som(h.tushum.karta, false)}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm text-kumir-400">
              {h.tushum.cheklar} ta yopilgan chek
              {h.tushum.cheklar > 0 &&
                ` · o'rtacha ${som(h.tushum.jami / h.tushum.cheklar)}`}
            </p>
          </div>
        </div>

        {/* Navbat */}
        <div className="karta flex flex-col p-5">
          <div className="flex items-center gap-2 text-kumir-400">
            <Users className="h-4 w-4" />
            <span className="text-xs font-bold tracking-widest uppercase">
              Navbatda
            </span>
          </div>
          <p className="raqam mt-2 text-4xl font-bold text-kumir-900">
            {h.navbat.length}
            <span className="ml-2 text-base font-semibold text-kumir-400">
              mijoz
            </span>
          </p>

          <div className="mt-4 flex-1 space-y-2">
            {h.navbat.length === 0 && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700">
                Navbat bo&apos;sh — hamma joylashgan
              </p>
            )}
            {h.navbat.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="flex items-center gap-2.5 rounded-xl border border-kumir-100 bg-kumir-50/60 px-3 py-2"
              >
                <span className="raqam grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-kumir-900 text-xs font-bold text-white">
                  {n.raqam}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-kumir-800">
                    {n.ism}
                  </p>
                  <p className="text-[11px] text-kumir-400">
                    {n.odamSoni} kishi · {qanchaOldin(n.yaratilganVaqt, hozir)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/navbat-boshqaruv"
            className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-kumir-100 py-2.5 text-sm font-semibold text-kumir-700 transition-colors hover:bg-kumir-200"
          >
            Navbatni boshqarish
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* ── Buyurtmalar holati ── */}
      <section className="mb-5" data-aos="fade-up" data-aos-delay="60">
        <h2 className="mb-3 text-sm font-bold tracking-widest text-kumir-400 uppercase">
          Bugungi buyurtmalar · {h.buyurtmalar.jami} ta
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatKarta
            son={h.buyurtmalar.yangi}
            yorliq="Yangi"
            class_="border-sky-200 bg-sky-50 text-sky-700"
          />
          <StatKarta
            son={h.buyurtmalar.tayyorlanmoqda}
            yorliq="Tayyorlanmoqda"
            class_="border-amber-200 bg-amber-50 text-amber-800"
          />
          <StatKarta
            son={h.buyurtmalar.tayyor}
            yorliq="Tayyor"
            class_="border-emerald-200 bg-emerald-50 text-emerald-700"
          />
          <StatKarta
            son={h.buyurtmalar.yetkazildi}
            yorliq="Berildi"
            class_="border-violet-200 bg-violet-50 text-violet-700"
          />
          <StatKarta
            son={h.buyurtmalar.yakunlangan}
            yorliq="Yakunlangan"
            class_="border-kumir-200 bg-white text-kumir-700"
          />
          <StatKarta
            son={h.buyurtmalar.bekor}
            yorliq="Bekor"
            class_="border-rose-200 bg-rose-50 text-rose-700"
          />
        </div>
      </section>

      {/* ── Stollar ── */}
      <section className="mb-5" data-aos="fade-up" data-aos-delay="120">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-widest text-kumir-400 uppercase">
            Stollar
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <Nishon rang="bg-emerald-500" matn={`${h.stolHolati.bosh} bo'sh`} />
            <Nishon rang="bg-amber-500" matn={`${h.stolHolati.band} band`} />
            <Nishon
              rang="bg-rose-500"
              matn={`${h.stolHolati.tolov} to'lov kutilmoqda`}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {h.stollar.map((s) => {
            const st = STOL_STATUS[s.status as StolStatus];
            const buyurtma = h.ochiqBuyurtmalar.find((o) => o.tableId === s.id);
            return (
              <div
                key={s.id}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 transition-transform hover:scale-[1.03]",
                  st.yumshoq,
                )}
              >
                <span
                  className={cn(
                    "absolute top-2 right-2 h-2 w-2 rounded-full",
                    st.class,
                    s.status === "bosh" && "puls-yashil",
                  )}
                />
                <span className="raqam text-2xl leading-none font-bold">
                  {s.raqam}
                </span>
                <span className="mt-1 text-[10px] font-semibold opacity-70">
                  {s.sigim} kishi
                </span>
                {buyurtma && (
                  <span className="raqam mt-1 text-[10px] font-bold opacity-80">
                    {som(buyurtma.jamiSumma, false)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Hozir ochiq buyurtmalar ── */}
      {h.ochiqBuyurtmalar.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-bold tracking-widest text-kumir-400 uppercase">
            Hozir ish ustida
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {h.ochiqBuyurtmalar.map((o) => {
              const st = BUYURTMA_STATUS[o.status as keyof typeof BUYURTMA_STATUS];
              const stol = h.stollar.find((s) => s.id === o.tableId);
              return (
                <div key={o.id} className="karta flex items-center gap-3 p-3.5">
                  <span className="raqam grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-kumir-900 font-bold text-white">
                    {stol?.raqam ?? "—"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-kumir-900">
                      <StatusIkon status={o.status as BuyurtmaStatus} />
                      {st.yorliq}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-kumir-400">
                      <Clock className="h-3 w-3" />
                      {qanchaOldin(o.yaratilganVaqt, hozir)}
                    </p>
                  </div>
                  <span className="raqam font-bold text-kumir-900">
                    {som(o.jamiSumma, false)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function StatKarta({
  son,
  yorliq,
  class_,
}: {
  son: number;
  yorliq: string;
  class_: string;
}) {
  return (
    <div className={cn("rounded-2xl border p-3.5", class_)}>
      <p className="raqam text-3xl leading-none font-bold">{son}</p>
      <p className="mt-1.5 text-[11px] leading-tight font-bold tracking-wide uppercase opacity-80">
        {yorliq}
      </p>
    </div>
  );
}

function Nishon({ rang, matn }: { rang: string; matn: string }) {
  return (
    <span className="flex items-center gap-1.5 text-kumir-500">
      <span className={cn("h-2.5 w-2.5 rounded-full", rang)} />
      {matn}
    </span>
  );
}
