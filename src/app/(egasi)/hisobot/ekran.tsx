"use client";

import Link from "next/link";
import {
  Banknote,
  CreditCard,
  Receipt,
  TrendingUp,
  XCircle,
  Trophy,
  Users,
} from "lucide-react";
import type { hisobot } from "@/lib/queries";
import { cn, som, somQisqa } from "@/lib/utils";
import { Sarlavha } from "@/components/ui";

type Malumot = Awaited<ReturnType<typeof hisobot>>;

const ORALIQLAR = [
  { kalit: "bugun", matn: "Bugun" },
  { kalit: "kecha", matn: "Kecha" },
  { kalit: "hafta", matn: "Oxirgi 7 kun" },
  { kalit: "oy", matn: "Oxirgi 30 kun" },
] as const;

export default function HisobotEkran({
  malumot: d,
  oraliq,
}: {
  malumot: Malumot;
  oraliq: string;
}) {
  const eng = Math.max(1, ...d.kunlikTushum.map((k) => k.summa));
  const jamiTaom = d.topTaomlar.reduce((s, t) => s + t.soni, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Hisobot"
        tavsif="Tushum, eng ko'p sotilgan taomlar va bekor qilishlar"
      />

      {/* Oraliq */}
      <div className="mb-6 flex flex-wrap gap-2">
        {ORALIQLAR.map((o) => (
          <Link
            key={o.kalit}
            href={`/hisobot?oraliq=${o.kalit}`}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              oraliq === o.kalit
                ? "border-kumir-900 bg-kumir-900 text-white"
                : "border-kumir-200 bg-white text-kumir-600 hover:bg-kumir-50",
            )}
          >
            {o.matn}
          </Link>
        ))}
      </div>

      {/* Asosiy raqamlar */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="karta relative overflow-hidden bg-kumir-950 p-5 text-white sm:col-span-2">
          <div className="naqsh-zar absolute inset-0 opacity-60" />
          <div className="relative">
            <div className="flex items-center gap-2 text-kumir-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs font-bold tracking-widest uppercase">
                Jami tushum
              </span>
            </div>
            <p className="raqam mt-2 text-4xl font-bold">
              {som(d.tushum.jami, false)}
              <span className="ml-2 text-base font-semibold text-kumir-400">
                so&apos;m
              </span>
            </p>
            <div className="mt-4 flex gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <Banknote className="h-4 w-4" />
                <span className="raqam font-semibold">
                  {somQisqa(d.tushum.naqd)}
                </span>{" "}
                naqd
              </span>
              <span className="flex items-center gap-1.5 text-sky-300">
                <CreditCard className="h-4 w-4" />
                <span className="raqam font-semibold">
                  {somQisqa(d.tushum.karta)}
                </span>{" "}
                karta
              </span>
            </div>
          </div>
        </div>

        <KichikKarta
          icon={<Receipt className="h-4 w-4" />}
          yorliq="Yopilgan chek"
          qiymat={String(d.buyurtmalar.yakunlangan)}
          izoh={`${d.buyurtmalar.jami} ta buyurtmadan`}
        />
        <KichikKarta
          icon={<TrendingUp className="h-4 w-4" />}
          yorliq="O'rtacha chek"
          qiymat={somQisqa(d.ortachaChek)}
          izoh="so'm"
        />
      </div>

      {/* Kunlik grafik */}
      {d.kunlikTushum.length > 1 && (
        <section className="karta mb-6 p-5">
          <h2 className="mb-4 text-sm font-bold tracking-widest text-kumir-400 uppercase">
            Kunlar bo&apos;yicha tushum
          </h2>
          <div className="flex h-40 items-end gap-2">
            {d.kunlikTushum.map((k) => (
              <div key={k.kun} className="flex flex-1 flex-col items-center gap-2">
                <span className="raqam text-[10px] font-bold text-kumir-500">
                  {somQisqa(k.summa)}
                </span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-kumir-900 to-kumir-700 transition-all"
                  style={{ height: `${Math.max(4, (k.summa / eng) * 100)}%` }}
                />
                <span className="raqam text-[10px] font-semibold text-kumir-400">
                  {k.kun}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Eng ko'p sotilganlar */}
        <section className="karta p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold tracking-widest text-kumir-400 uppercase">
            <Trophy className="h-4 w-4" />
            Eng ko&apos;p sotilgan taomlar
          </h2>
          {d.topTaomlar.length === 0 ? (
            <p className="py-6 text-center text-sm text-kumir-400">
              Bu davrda sotuv bo&apos;lmagan
            </p>
          ) : (
            <div className="space-y-3">
              {d.topTaomlar.slice(0, 8).map((t, i) => (
                <div key={t.nomi} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "raqam grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-bold",
                      i === 0
                        ? "bg-zar-400 text-kumir-950"
                        : i < 3
                          ? "bg-kumir-900 text-white"
                          : "bg-kumir-100 text-kumir-600",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-kumir-800">
                      {t.nomi}
                    </p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-kumir-100">
                      <div
                        className="h-full rounded-full bg-zar-400"
                        style={{
                          width: `${(t.soni / d.topTaomlar[0].soni) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="raqam text-sm font-bold text-kumir-900">
                      {t.soni} dona
                    </p>
                    <p className="raqam text-[11px] text-kumir-400">
                      {somQisqa(t.summa)}
                    </p>
                  </div>
                </div>
              ))}
              <p className="pt-1 text-xs text-kumir-400">
                Jami {jamiTaom} porsiya sotilgan
              </p>
            </div>
          )}
        </section>

        <div className="space-y-6">
          {/* Bekor qilishlar */}
          <section className="karta p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold tracking-widest text-kumir-400 uppercase">
              <XCircle className="h-4 w-4" />
              Bekor qilingan buyurtmalar
            </h2>
            {d.bekorSabablari.length === 0 ? (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                Bu davrda bekor qilingan buyurtma yo&apos;q
              </p>
            ) : (
              <>
                <p className="raqam mb-3 text-3xl font-bold text-rose-600">
                  {d.buyurtmalar.bekor}
                  <span className="ml-2 text-sm font-semibold text-kumir-400">
                    ta ({((d.buyurtmalar.bekor / Math.max(1, d.buyurtmalar.jami)) * 100).toFixed(0)}%)
                  </span>
                </p>
                <div className="space-y-2">
                  {d.bekorSabablari.map((s) => (
                    <div
                      key={s.sabab}
                      className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/60 px-3.5 py-2.5"
                    >
                      <span className="text-sm font-semibold text-rose-900">
                        {s.sabab}
                      </span>
                      <span className="raqam text-sm font-bold text-rose-600">
                        {s.soni}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Xodimlar */}
          <section className="karta p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold tracking-widest text-kumir-400 uppercase">
              <Users className="h-4 w-4" />
              Xodimlar kesimida
            </h2>
            {d.xodimStat.length === 0 ? (
              <p className="py-4 text-center text-sm text-kumir-400">
                Ma&apos;lumot yo&apos;q
              </p>
            ) : (
              <div className="space-y-2.5">
                {d.xodimStat.map((x) => (
                  <div
                    key={x.ism}
                    className="flex items-center justify-between gap-3 rounded-xl border border-kumir-100 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-kumir-800">
                        {x.ism}
                      </p>
                      <p className="text-[11px] text-kumir-400">
                        {x.buyurtma} ta chek
                      </p>
                    </div>
                    <span className="raqam shrink-0 font-bold text-kumir-900">
                      {somQisqa(x.summa)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function KichikKarta({
  icon,
  yorliq,
  qiymat,
  izoh,
}: {
  icon: React.ReactNode;
  yorliq: string;
  qiymat: string;
  izoh: string;
}) {
  return (
    <div className="karta p-5">
      <div className="flex items-center gap-2 text-kumir-400">
        {icon}
        <span className="text-xs font-bold tracking-widest uppercase">
          {yorliq}
        </span>
      </div>
      <p className="raqam mt-2 text-3xl font-bold text-kumir-900">{qiymat}</p>
      <p className="mt-1 text-sm text-kumir-400">{izoh}</p>
    </div>
  );
}
