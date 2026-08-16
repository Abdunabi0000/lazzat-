"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Search, ShoppingBag } from "lucide-react";
import type { MenuItem } from "@/db/schema";
import { cn, som } from "@/lib/utils";
import { Tugma } from "./ui";
import { Plita } from "./plita";

export type Savat = Record<number, number>; // menuItemId → soni

export function MenyuTanlash({
  menyu,
  savat,
  setSavat,
}: {
  menyu: MenuItem[];
  savat: Savat;
  setSavat: (s: Savat) => void;
}) {
  const [qidiruv, setQidiruv] = useState("");
  const [kategoriya, setKategoriya] = useState<string>("Hammasi");

  const kategoriyalar = useMemo(
    () => ["Hammasi", ...new Set(menyu.map((m) => m.kategoriya))],
    [menyu],
  );

  const korinadigan = useMemo(() => {
    const q = qidiruv.trim().toLowerCase();
    return menyu.filter((m) => {
      if (kategoriya !== "Hammasi" && m.kategoriya !== kategoriya) return false;
      if (!q) return true;
      return m.nomi.toLowerCase().includes(q);
    });
  }, [menyu, qidiruv, kategoriya]);

  const ozgartir = (id: number, delta: number) => {
    const yangi = { ...savat };
    const soni = (yangi[id] ?? 0) + delta;
    if (soni <= 0) delete yangi[id];
    else yangi[id] = soni;
    setSavat(yangi);
  };

  return (
    <div className="space-y-3">
      {/* Qidiruv */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-kumir-300" />
        <input
          value={qidiruv}
          onChange={(e) => setQidiruv(e.target.value)}
          placeholder="Taom qidirish..."
          className="h-12 w-full rounded-xl border border-kumir-200 bg-white pr-4 pl-10 text-[15px] focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
        />
      </div>

      {/* Kategoriyalar */}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {kategoriyalar.map((k) => (
          <button
            key={k}
            onClick={() => setKategoriya(k)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors",
              kategoriya === k
                ? "border-kumir-900 bg-kumir-900 text-white"
                : "border-kumir-200 bg-white text-kumir-600 hover:bg-kumir-50",
            )}
          >
            {k}
          </button>
        ))}
      </div>

      {/* Taomlar */}
      <div className="space-y-2">
        {korinadigan.length === 0 && (
          <p className="py-8 text-center text-sm text-kumir-400">
            Bunday taom topilmadi
          </p>
        )}
        {korinadigan.map((m) => {
          const soni = savat[m.id] ?? 0;
          return (
            <div
              key={m.id}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 transition-colors",
                soni > 0
                  ? "border-zar-300 bg-zar-50"
                  : m.mavjud
                    ? "border-kumir-200 bg-white"
                    : "border-kumir-200 bg-kumir-50 opacity-60",
              )}
            >
              <Plita
                belgi={m.belgi}
                kategoriya={m.kategoriya}
                rasmUrl={m.rasmUrl}
                className="h-12 w-12 shrink-0 rounded-lg"
                belgiClassName="h-8 w-8"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] leading-tight font-bold text-kumir-900">
                  {m.nomi}
                </p>
                <p className="raqam mt-0.5 text-sm font-semibold text-zar-700">
                  {som(m.narxi)}
                </p>
                {!m.mavjud && (
                  <p className="mt-0.5 text-[11px] font-bold text-rose-600">
                    Hozircha yo&apos;q
                  </p>
                )}
              </div>

              {m.mavjud &&
                (soni === 0 ? (
                  <button
                    onClick={() => ozgartir(m.id, 1)}
                    aria-label={`${m.nomi} qo'shish`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-kumir-900 text-white transition-transform active:scale-95"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                ) : (
                  <div className="flex shrink-0 items-center gap-1 rounded-xl bg-white p-1 shadow-sm">
                    <button
                      onClick={() => ozgartir(m.id, -1)}
                      aria-label="Kamaytirish"
                      className="grid h-9 w-9 place-items-center rounded-lg text-kumir-600 hover:bg-kumir-100 active:scale-95"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="raqam w-6 text-center font-bold text-kumir-900">
                      {soni}
                    </span>
                    <button
                      onClick={() => ozgartir(m.id, 1)}
                      aria-label="Ko'paytirish"
                      className="grid h-9 w-9 place-items-center rounded-lg text-kumir-600 hover:bg-kumir-100 active:scale-95"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Savat pastki paneli — jami summa + yuborish tugmasi */
export function SavatPanel({
  menyu,
  savat,
  tugma,
  onClick,
  yuklanmoqda,
}: {
  menyu: MenuItem[];
  savat: Savat;
  tugma: string;
  onClick: () => void;
  yuklanmoqda?: boolean;
}) {
  const qatorlar = Object.entries(savat).map(([id, soni]) => {
    const m = menyu.find((x) => x.id === Number(id));
    return { m, soni };
  });
  const jami = qatorlar.reduce((s, q) => s + (q.m?.narxi ?? 0) * q.soni, 0);
  const dona = qatorlar.reduce((s, q) => s + q.soni, 0);

  return (
    <div className="sticky bottom-0 -mx-5 -mb-4 border-t border-kumir-100 bg-white/95 px-5 py-3 backdrop-blur">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-kumir-500">
          <ShoppingBag className="h-4 w-4" />
          {dona} dona
        </span>
        <span className="raqam text-xl font-bold text-kumir-900">{som(jami)}</span>
      </div>
      <Tugma
        toliq
        olcham="lg"
        onClick={onClick}
        disabled={dona === 0}
        yuklanmoqda={yuklanmoqda}
      >
        {tugma}
      </Tugma>
    </div>
  );
}
