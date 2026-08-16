"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Phone,
  Users,
  Calendar,
  Clock,
  X,
  Trash2,
  CalendarCheck,
} from "lucide-react";
import type { Reservation, Table } from "@/db/schema";
import { cn, telefonChiroyli } from "@/lib/utils";
import { Belgi, BoshHolat, Modal, Sarlavha, Tugma } from "@/components/ui";
import { rezervHolat, rezervOchirish } from "../actions";

const HOLAT_CLASS = {
  kutilmoqda: "border-amber-200 bg-amber-50 text-amber-800",
  tasdiqlandi: "border-emerald-200 bg-emerald-50 text-emerald-700",
  bekor: "border-kumir-200 bg-kumir-100 text-kumir-600",
} as const;

const HOLAT_MATN = {
  kutilmoqda: "Tasdiq kutmoqda",
  tasdiqlandi: "Tasdiqlandi",
  bekor: "Bekor qilindi",
} as const;

const FILTRLAR = [
  { kalit: "hammasi", matn: "Hammasi" },
  { kalit: "kutilmoqda", matn: "Tasdiq kutmoqda" },
  { kalit: "tasdiqlandi", matn: "Tasdiqlangan" },
  { kalit: "bekor", matn: "Bekor qilingan" },
] as const;

export default function BandlovlarEkran({
  royxat,
  stollar,
}: {
  royxat: Reservation[];
  stollar: Table[];
}) {
  const router = useRouter();
  const [filtr, setFiltr] = useState<(typeof FILTRLAR)[number]["kalit"]>("hammasi");
  const [stolTanlash, setStolTanlash] = useState<Reservation | null>(null);
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  const bugun = new Date().toISOString().slice(0, 10);

  const korinadigan = useMemo(
    () => (filtr === "hammasi" ? royxat : royxat.filter((r) => r.holat === filtr)),
    [royxat, filtr],
  );

  const kelayotgan = royxat.filter(
    (r) => r.holat !== "bekor" && r.sana >= bugun,
  ).length;

  async function holatOzgartir(
    r: Reservation,
    holat: "kutilmoqda" | "tasdiqlandi" | "bekor",
    tableId?: number | null,
  ) {
    setIshlamoqda(true);
    const n = await rezervHolat(r.id, holat, tableId);
    setIshlamoqda(false);
    if (n.ok) {
      setXabar(
        holat === "tasdiqlandi"
          ? `${r.ism} uchun joy tasdiqlandi`
          : holat === "bekor"
            ? `${r.ism} bandlovi bekor qilindi`
            : "Holat yangilandi",
      );
      setStolTanlash(null);
      router.refresh();
    } else setXabar(n.xato);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Stol bandlovlari"
        tavsif={`${royxat.length} ta so'rov · ${kelayotgan} tasi oldinda`}
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTRLAR.map((f) => {
          const son =
            f.kalit === "hammasi"
              ? royxat.length
              : royxat.filter((r) => r.holat === f.kalit).length;
          return (
            <button
              key={f.kalit}
              onClick={() => setFiltr(f.kalit)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                filtr === f.kalit
                  ? "border-kumir-900 bg-kumir-900 text-white"
                  : "border-kumir-200 bg-white text-kumir-600 hover:bg-kumir-50",
              )}
            >
              {f.matn}
              <span
                className={cn(
                  "raqam rounded-full px-1.5 text-xs",
                  filtr === f.kalit ? "bg-white/20" : "bg-kumir-100",
                )}
              >
                {son}
              </span>
            </button>
          );
        })}
      </div>

      {korinadigan.length === 0 ? (
        <BoshHolat
          belgi={<CalendarCheck className="h-6 w-6" />}
          sarlavha="Bandlov yo'q"
          tavsif="Mijozlar saytdagi «Stol band qilish» orqali so'rov yuboradi."
        />
      ) : (
        <div className="space-y-3">
          {korinadigan.map((r) => {
            const stol = stollar.find((s) => s.id === r.tableId);
            const otgan = r.sana < bugun;
            return (
              <div
                key={r.id}
                className={cn("karta p-4", otgan && r.holat !== "bekor" && "opacity-70")}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-kumir-900">{r.ism}</p>
                      <Belgi className={HOLAT_CLASS[r.holat]}>
                        {HOLAT_MATN[r.holat]}
                      </Belgi>
                      {otgan && r.holat === "kutilmoqda" && (
                        <Belgi className="border-rose-200 bg-rose-50 text-rose-700">
                          Vaqti o&apos;tgan
                        </Belgi>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-kumir-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(r.sana + "T00:00:00").toLocaleDateString(
                          "uz-UZ",
                          { day: "numeric", month: "long" },
                        )}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {r.vaqt}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        {r.odamSoni} kishi
                      </span>
                      <a
                        href={`tel:${r.telefon}`}
                        className="flex items-center gap-1.5 font-semibold text-kumir-700 underline decoration-kumir-300 underline-offset-2"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {telefonChiroyli(r.telefon)}
                      </a>
                    </div>

                    {stol && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        {stol.raqam}-stol · {stol.joylashuv} · {stol.sigim} kishilik
                      </p>
                    )}
                  </div>

                  <button
                    onClick={async () => {
                      setIshlamoqda(true);
                      await rezervOchirish(r.id);
                      setIshlamoqda(false);
                      setXabar("Bandlov o'chirildi");
                      router.refresh();
                    }}
                    disabled={ishlamoqda}
                    className="shrink-0 rounded-lg p-2 text-kumir-300 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    aria-label="O'chirish"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {r.holat !== "bekor" && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Tugma
                      olcham="sm"
                      variant={r.holat === "tasdiqlandi" ? "ikkilamchi" : "yashil"}
                      onClick={() => setStolTanlash(r)}
                      disabled={ishlamoqda}
                    >
                      <Check className="h-4 w-4" />
                      {r.holat === "tasdiqlandi" ? "Stolni almashtirish" : "Tasdiqlash"}
                    </Tugma>
                    <Tugma
                      olcham="sm"
                      variant="ikkilamchi"
                      onClick={() => holatOzgartir(r, "bekor")}
                      disabled={ishlamoqda}
                    >
                      <X className="h-4 w-4" />
                      Bekor qilish
                    </Tugma>
                  </div>
                )}

                {r.holat === "bekor" && (
                  <div className="mt-3">
                    <Tugma
                      olcham="sm"
                      variant="ikkilamchi"
                      toliq
                      onClick={() => holatOzgartir(r, "kutilmoqda")}
                      disabled={ishlamoqda}
                    >
                      Qaytadan tiklash
                    </Tugma>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Stol tanlash */}
      <Modal
        ochiq={!!stolTanlash}
        yopish={() => setStolTanlash(null)}
        sarlavha="Qaysi stolni ajratamiz?"
        tavsif={`${stolTanlash?.ism} · ${stolTanlash?.odamSoni} kishi · ${stolTanlash?.vaqt}`}
      >
        <div className="grid grid-cols-3 gap-2.5">
          {stollar.map((s) => {
            const yetarli = !stolTanlash || s.sigim >= stolTanlash.odamSoni;
            return (
              <button
                key={s.id}
                disabled={!yetarli || ishlamoqda}
                onClick={() =>
                  stolTanlash && holatOzgartir(stolTanlash, "tasdiqlandi", s.id)
                }
                className={cn(
                  "flex flex-col items-center rounded-2xl border-2 p-4 transition-transform active:scale-95",
                  yetarli
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "cursor-not-allowed border-kumir-200 bg-kumir-50 text-kumir-400",
                )}
              >
                <span className="raqam text-2xl font-bold">{s.raqam}</span>
                <span className="mt-0.5 text-[11px] font-semibold">
                  {s.sigim} kishi
                </span>
                <span className="text-[10px] opacity-70">{s.joylashuv}</span>
              </button>
            );
          })}
        </div>

        <Tugma
          toliq
          variant="ikkilamchi"
          className="mt-4"
          disabled={ishlamoqda}
          onClick={() =>
            stolTanlash && holatOzgartir(stolTanlash, "tasdiqlandi", null)
          }
        >
          Stolsiz tasdiqlash
        </Tugma>
      </Modal>

      {xabar && (
        <div className="anim-kirish fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm">
          <div className="flex items-start gap-2.5 rounded-2xl bg-kumir-900 px-4 py-3.5 text-sm font-semibold text-white shadow-2xl">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span className="flex-1">{xabar}</span>
            <button onClick={() => setXabar(null)} className="text-kumir-400">
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
