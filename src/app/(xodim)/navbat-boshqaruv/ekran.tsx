"use client";

import { useState } from "react";
import {
  Phone,
  Users,
  BellRing,
  Check,
  X,
  Timer,
  PartyPopper,
  UserPlus,
  Trash2,
} from "lucide-react";
import type { QueueEntry, Table } from "@/db/schema";
import { usePolling, useSoat } from "@/lib/polling";
import {
  cn,
  qanchaOldin,
  daqiqaFarq,
  telefonChiroyli,
  NAVBAT_HOLAT,
} from "@/lib/utils";
import { Belgi, BoshHolat, Maydon, Modal, Tugma } from "@/components/ui";
import {
  navbatAction,
  navbatOchirishAction,
  navbatQoshishAction,
} from "../actions";

type Jonli = { navbat: QueueEntry[] };

export default function NavbatEkran({
  boshlangich,
  stollar,
  kutishDaqiqa,
}: {
  boshlangich: QueueEntry[];
  stollar: Table[];
  kutishDaqiqa: number;
}) {
  const { malumot, yangila } = usePolling<Jonli>(
    "/api/jonli?tur=xodim",
    { navbat: boshlangich },
    8000,
  );
  const hozir = useSoat(15000);

  const [joylashtirilmoqda, setJoylashtirilmoqda] = useState<QueueEntry | null>(
    null,
  );
  const [qoshishOchiq, setQoshishOchiq] = useState(false);
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  const royxat = malumot.navbat;
  const kutayotganlar = royxat.filter((n) => n.holat === "kutilmoqda");
  const chaqirilganlar = royxat.filter((n) => n.holat === "chaqirildi");
  const boshStollar = stollar.filter((s) => s.status === "bosh");

  async function amal(
    n: QueueEntry,
    holat: "chaqirildi" | "joylashtirildi" | "kelmadi" | "bekor",
    tableId?: number,
  ) {
    setIshlamoqda(true);
    const natija = await navbatAction(n.id, holat, tableId);
    setIshlamoqda(false);
    if (natija.ok) {
      setXabar(
        holat === "chaqirildi"
          ? `${n.ism} chaqirildi — ${kutishDaqiqa} daqiqa kutamiz`
          : holat === "joylashtirildi"
            ? `${n.ism} joylashtirildi`
            : holat === "kelmadi"
              ? `${n.ism}: kelmadi deb belgilandi`
              : `${n.ism} navbatdan chiqarildi`,
      );
      setJoylashtirilmoqda(null);
      yangila();
    } else setXabar(natija.xato);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-5">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-kumir-900">
            Navbat
          </h1>
          <p className="mt-0.5 text-sm text-kumir-500">
            {kutayotganlar.length} kutmoqda · {boshStollar.length} stol
            bo&apos;sh
          </p>
        </div>
        <Tugma olcham="sm" onClick={() => setQoshishOchiq(true)}>
          <UserPlus className="h-4 w-4" />
          Navbatga qo&apos;shish
        </Tugma>
      </div>

      {/* Chaqirilganlar — vaqt ketmoqda */}
      {chaqirilganlar.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2.5 text-sm font-bold tracking-widest text-amber-600 uppercase">
            Chaqirilgan · javob kutilmoqda
          </h2>
          <div className="space-y-2.5">
            {chaqirilganlar.map((n) => {
              const otdi = n.chaqirilganVaqt
                ? daqiqaFarq(n.chaqirilganVaqt, hozir)
                : 0;
              const qolgan = Math.max(0, kutishDaqiqa - otdi);
              return (
                <div
                  key={n.id}
                  className="karta border-amber-200 bg-amber-50/60 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="raqam grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500 font-bold text-white">
                      {n.raqam}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-kumir-900">{n.ism}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-kumir-500">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {telefonChiroyli(n.telefon)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {n.odamSoni} kishi
                        </span>
                      </p>
                    </div>
                    <Belgi
                      className={cn(
                        "shrink-0",
                        qolgan > 5
                          ? "border-amber-200 bg-white text-amber-700"
                          : "border-rose-200 bg-rose-50 text-rose-700",
                      )}
                    >
                      <Timer className="h-3 w-3" />
                      {qolgan} daq
                    </Belgi>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Tugma
                      olcham="sm"
                      variant="yashil"
                      onClick={() => setJoylashtirilmoqda(n)}
                      disabled={ishlamoqda}
                    >
                      <Check className="h-4 w-4" />
                      Keldi, joylashtirish
                    </Tugma>
                    <Tugma
                      olcham="sm"
                      variant="ikkilamchi"
                      onClick={() => amal(n, "kelmadi")}
                      disabled={ishlamoqda}
                    >
                      <X className="h-4 w-4" />
                      Kelmadi
                    </Tugma>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Kutayotganlar */}
      <section>
        <h2 className="mb-2.5 text-sm font-bold tracking-widest text-kumir-400 uppercase">
          Navbatda
        </h2>

        {kutayotganlar.length === 0 ? (
          <BoshHolat
            belgi={<PartyPopper className="h-6 w-6" />}
            sarlavha="Navbat bo'sh"
            tavsif="Hozircha hech kim kutmayapti."
          />
        ) : (
          <div className="space-y-2.5">
            {kutayotganlar.map((n, i) => (
              <div key={n.id} className="karta p-4">
                <div className="flex items-start gap-3">
                  <span className="raqam grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-kumir-900 font-bold text-white">
                    {n.raqam}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-kumir-900">{n.ism}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-kumir-500">
                      <a
                        href={`tel:${n.telefon}`}
                        className="flex items-center gap-1 font-semibold text-kumir-700 underline decoration-kumir-300 underline-offset-2"
                      >
                        <Phone className="h-3 w-3" />
                        {telefonChiroyli(n.telefon)}
                      </a>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {n.odamSoni} kishi
                      </span>
                      <span>{qanchaOldin(n.yaratilganVaqt, hozir)}</span>
                    </p>
                  </div>
                  {i === 0 && (
                    <Belgi className="shrink-0 border-emerald-200 bg-emerald-50 text-emerald-700">
                      Keyingi
                    </Belgi>
                  )}
                </div>

                <div className="mt-3 flex gap-2">
                  <Tugma
                    olcham="sm"
                    onClick={() => amal(n, "chaqirildi")}
                    disabled={ishlamoqda}
                    className="flex-1"
                  >
                    <BellRing className="h-4 w-4" />
                    Chaqirish
                  </Tugma>
                  <Tugma
                    olcham="sm"
                    variant="ikkilamchi"
                    onClick={() => amal(n, "bekor")}
                    disabled={ishlamoqda}
                  >
                    Chiqarish
                  </Tugma>
                  <button
                    onClick={async () => {
                      setIshlamoqda(true);
                      await navbatOchirishAction(n.id);
                      setIshlamoqda(false);
                      setXabar(`${n.ism} navbatdan o'chirildi`);
                      yangila();
                    }}
                    disabled={ishlamoqda}
                    aria-label="O'chirish"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-kumir-300 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Stol tanlash */}
      <Modal
        ochiq={!!joylashtirilmoqda}
        yopish={() => setJoylashtirilmoqda(null)}
        sarlavha="Qaysi stolga joylashtirasiz?"
        tavsif={`${joylashtirilmoqda?.ism} · ${joylashtirilmoqda?.odamSoni} kishi`}
      >
        {boshStollar.length === 0 ? (
          <BoshHolat
            belgi={<Timer className="h-6 w-6" />}
            sarlavha="Bo'sh stol yo'q"
            tavsif="Stol bo'shashini kuting yoki mijozni keyinroq chaqiring."
          />
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {boshStollar.map((s) => {
              const yetarli =
                !joylashtirilmoqda || s.sigim >= joylashtirilmoqda.odamSoni;
              return (
                <button
                  key={s.id}
                  onClick={() =>
                    joylashtirilmoqda &&
                    amal(joylashtirilmoqda, "joylashtirildi", s.id)
                  }
                  disabled={ishlamoqda}
                  className={cn(
                    "flex flex-col items-center rounded-2xl border-2 p-4 transition-transform active:scale-95",
                    yetarli
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-kumir-200 bg-kumir-50 text-kumir-500",
                  )}
                >
                  <span className="raqam text-2xl font-bold">{s.raqam}</span>
                  <span className="mt-0.5 text-[11px] font-semibold">
                    {s.sigim} kishi
                  </span>
                  <span className="text-[10px] opacity-70">{s.joylashuv}</span>
                  {!yetarli && (
                    <span className="mt-1 text-[10px] font-bold text-amber-600">
                      Kichik
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Modal>

      {/* Qo'lda navbatga qo'shish */}
      <Modal
        ochiq={qoshishOchiq}
        yopish={() => setQoshishOchiq(false)}
        sarlavha="Navbatga qo'shish"
        tavsif="Telefon orqali yoki eshik oldida kelgan mijoz uchun"
      >
        <NavbatQoshishForma
          ishlamoqda={ishlamoqda}
          onYuborildi={async (v) => {
            setIshlamoqda(true);
            const n = await navbatQoshishAction(v);
            setIshlamoqda(false);
            if (n.ok) {
              setQoshishOchiq(false);
              setXabar(
                `${v.ism} navbatga qo'shildi — ${n.malumot?.raqam}-raqam`,
              );
              yangila();
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      {xabar && (
        <div className="anim-kirish fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm">
          <div className="flex items-start gap-2.5 rounded-2xl bg-kumir-900 px-4 py-3.5 text-sm font-semibold text-white shadow-2xl">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span className="flex-1">{xabar}</span>
            <button
              onClick={() => setXabar(null)}
              className="shrink-0 text-kumir-400 hover:text-white"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function NavbatQoshishForma({
  onYuborildi,
  ishlamoqda,
}: {
  onYuborildi: (v: {
    ism: string;
    telefon: string;
    odamSoni: number;
  }) => void;
  ishlamoqda: boolean;
}) {
  const [ism, setIsm] = useState("");
  const [telefon, setTelefon] = useState("");
  const [odamSoni, setOdamSoni] = useState(2);

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="Mijoz ismi"
        value={ism}
        onChange={(e) => setIsm(e.target.value)}
        placeholder="Masalan: Jasur aka"
        autoFocus
      />
      <Maydon
        yorliq="Telefon raqam"
        value={telefon}
        onChange={(e) => setTelefon(e.target.value)}
        type="tel"
        inputMode="tel"
        placeholder="90 123 45 67"
        yordam="Navbat kelganda shu raqamga qo'ng'iroq qilinadi"
      />

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          Necha kishi
        </span>
        <div className="grid grid-cols-6 gap-2">
          {[1, 2, 3, 4, 6, 8].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setOdamSoni(n)}
              className={cn(
                "h-11 rounded-lg border text-sm font-bold transition-colors",
                odamSoni === n
                  ? "border-kumir-900 bg-kumir-900 text-white"
                  : "border-kumir-200 bg-white text-kumir-600",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        disabled={ism.trim().length < 2 || telefon.replace(/\D/g, "").length < 9}
        onClick={() => onYuborildi({ ism, telefon, odamSoni })}
      >
        <UserPlus className="h-5 w-5" />
        Navbatga qo&apos;shish
      </Tugma>
    </div>
  );
}
