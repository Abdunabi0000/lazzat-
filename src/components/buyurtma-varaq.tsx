"use client";

import { useState } from "react";
import {
  Banknote,
  CreditCard,
  Plus,
  Minus,
  Trash2,
  X,
  Printer,
  ChefHat,
  ArrowRight,
} from "lucide-react";
import type { MenuItem } from "@/db/schema";
import type { OchiqBuyurtma } from "@/lib/queries";
import {
  cn,
  som,
  vaqt,
  BEKOR_SABABLARI,
  BUYURTMA_STATUS,
  KEYINGI_STATUS,
  KEYINGI_TUGMA,
  STATUS_CLASS,
  type BuyurtmaStatus,
} from "@/lib/utils";
import { Belgi, StatusIkon, Tugma } from "./ui";
import { MenyuTanlash, SavatPanel, type Savat } from "./menyu-tanlash";
import {
  bekorAction,
  chekSoniAction,
  statusAction,
  tolovAction,
} from "@/app/(xodim)/actions";

export default function BuyurtmaVaraq({
  buyurtma,
  menyu,
  savat,
  setSavat,
  onQoshish,
  yuborilyapti,
  onYangilandi,
  onXabar,
}: {
  buyurtma: OchiqBuyurtma;
  menyu: MenuItem[];
  savat: Savat;
  setSavat: (s: Savat) => void;
  onQoshish: () => void;
  yuborilyapti: boolean;
  onYangilandi: () => void;
  onXabar: (m: string) => void;
}) {
  const [rejim, setRejim] = useState<"korish" | "qoshish" | "bekor" | "tolov">(
    "korish",
  );
  const [sabab, setSabab] = useState("");
  const [boshqaSabab, setBoshqaSabab] = useState("");
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [chek, setChek] = useState<{ turi: "naqd" | "karta" } | null>(null);

  const status = buyurtma.status as BuyurtmaStatus;
  const st = BUYURTMA_STATUS[status];
  const keyingi = KEYINGI_STATUS[status];

  async function statusniOzgartir() {
    if (!keyingi) return;
    setIshlamoqda(true);
    const n = await statusAction(buyurtma.id, keyingi as "tayyorlanmoqda");
    setIshlamoqda(false);
    if (n.ok) {
      onXabar(`Chek #${buyurtma.id}: ${BUYURTMA_STATUS[keyingi].yorliq}`);
      onYangilandi();
    } else onXabar(n.xato);
  }

  async function bekorQil() {
    const yakuniy = sabab === "Boshqa sabab" ? boshqaSabab.trim() : sabab;
    if (!yakuniy) return;
    setIshlamoqda(true);
    const n = await bekorAction(buyurtma.id, yakuniy);
    setIshlamoqda(false);
    if (n.ok) {
      onXabar(`Chek #${buyurtma.id} bekor qilindi: ${yakuniy}`);
      onYangilandi();
    } else onXabar(n.xato);
  }

  /** Chekdagi taom sonini o'zgartirish; 0 bo'lsa qatordan olib tashlanadi */
  async function soniOzgartir(orderItemId: number, yangiSoni: number) {
    if (yangiSoni < 0 || yangiSoni > 99) return;
    setIshlamoqda(true);
    const n = await chekSoniAction(orderItemId, yangiSoni);
    setIshlamoqda(false);
    if (n.ok) {
      onXabar(
        yangiSoni === 0 ? "Taom chekdan olib tashlandi" : "Chek yangilandi",
      );
      onYangilandi();
    } else onXabar(n.xato);
  }

  async function tolovniQabulQil(turi: "naqd" | "karta") {
    setIshlamoqda(true);
    const n = await tolovAction(buyurtma.id, turi);
    setIshlamoqda(false);
    if (n.ok) setChek({ turi });
    else onXabar(n.xato);
  }

  // ── Chek ko'rinishi ───────────────────────────────────────
  if (chek) {
    return (
      <Chek
        buyurtma={buyurtma}
        turi={chek.turi}
        yopish={() => {
          setChek(null);
          onXabar(`Chek #${buyurtma.id} yopildi · ${som(buyurtma.jamiSumma)}`);
          onYangilandi();
        }}
      />
    );
  }

  // ── Taom qo'shish ─────────────────────────────────────────
  if (rejim === "qoshish") {
    return (
      <div>
        <button
          onClick={() => setRejim("korish")}
          className="mb-3 text-sm font-semibold text-kumir-500 hover:text-kumir-800"
        >
          ← Chekka qaytish
        </button>
        <MenyuTanlash menyu={menyu} savat={savat} setSavat={setSavat} />
        <SavatPanel
          menyu={menyu}
          savat={savat}
          tugma="Chekka qo'shish"
          onClick={onQoshish}
          yuklanmoqda={yuborilyapti}
        />
      </div>
    );
  }

  // ── Bekor qilish ──────────────────────────────────────────
  if (rejim === "bekor") {
    return (
      <div>
        <button
          onClick={() => setRejim("korish")}
          className="mb-3 text-sm font-semibold text-kumir-500 hover:text-kumir-800"
        >
          ← Chekka qaytish
        </button>
        <p className="mb-3 font-semibold text-kumir-800">
          Nima uchun bekor qilinmoqda?
        </p>
        <div className="space-y-2">
          {BEKOR_SABABLARI.map((s) => (
            <button
              key={s}
              onClick={() => setSabab(s)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[15px] font-semibold transition-colors",
                sabab === s
                  ? "border-rose-400 bg-rose-50 text-rose-800"
                  : "border-kumir-200 bg-white text-kumir-700 hover:bg-kumir-50",
              )}
            >
              <span
                className={cn(
                  "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
                  sabab === s ? "border-rose-500 bg-rose-500" : "border-kumir-300",
                )}
              >
                {sabab === s && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              {s}
            </button>
          ))}
        </div>

        {sabab === "Boshqa sabab" && (
          <input
            value={boshqaSabab}
            onChange={(e) => setBoshqaSabab(e.target.value)}
            placeholder="Sababni yozing..."
            autoFocus
            className="mt-3 h-12 w-full rounded-xl border border-kumir-200 px-4 focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
          />
        )}

        <div className="mt-5 flex gap-2">
          <Tugma
            variant="xavfli"
            toliq
            olcham="lg"
            onClick={bekorQil}
            disabled={!sabab || (sabab === "Boshqa sabab" && !boshqaSabab.trim())}
            yuklanmoqda={ishlamoqda}
          >
            Buyurtmani bekor qilish
          </Tugma>
        </div>
        <p className="mt-3 text-center text-xs text-kumir-400">
          Bekor qilingan buyurtmalar egasining hisobotida ko&apos;rinadi
        </p>
      </div>
    );
  }

  // ── To'lov ────────────────────────────────────────────────
  if (rejim === "tolov") {
    return (
      <div>
        <button
          onClick={() => setRejim("korish")}
          className="mb-3 text-sm font-semibold text-kumir-500 hover:text-kumir-800"
        >
          ← Chekka qaytish
        </button>

        <div className="rounded-2xl bg-kumir-950 p-5 text-center text-white">
          <p className="text-xs font-bold tracking-widest text-kumir-400 uppercase">
            To&apos;lanadi
          </p>
          <p className="raqam mt-1.5 text-4xl font-bold">
            {som(buyurtma.jamiSumma, false)}
          </p>
          <p className="mt-1 text-sm text-kumir-400">so&apos;m</p>
        </div>

        <p className="mt-5 mb-3 text-center font-semibold text-kumir-700">
          To&apos;lov turini tanlang
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => tolovniQabulQil("naqd")}
            disabled={ishlamoqda}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 font-bold text-emerald-800 transition-transform active:scale-95 disabled:opacity-50"
          >
            <Banknote className="h-8 w-8" />
            Naqd
          </button>
          <button
            onClick={() => tolovniQabulQil("karta")}
            disabled={ishlamoqda}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-sky-300 bg-sky-50 p-6 font-bold text-sky-800 transition-transform active:scale-95 disabled:opacity-50"
          >
            <CreditCard className="h-8 w-8" />
            Karta
          </button>
        </div>
      </div>
    );
  }

  // ── Asosiy ko'rinish ──────────────────────────────────────
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Belgi className={STATUS_CLASS[status]}>
          <StatusIkon status={status} /> {st.yorliq}
        </Belgi>
        <span className="text-sm text-kumir-400">
          {vaqt(buyurtma.yaratilganVaqt)} da ochilgan
        </span>
      </div>

      {/* Taomlar */}
      <div className="divide-y divide-kumir-100 overflow-hidden rounded-xl border border-kumir-200">
        {buyurtma.items.map((it) => (
          <div key={it.id} className="flex items-center gap-2.5 bg-white px-3 py-2.5">
            <div className="flex shrink-0 items-center gap-1 rounded-lg bg-kumir-50 p-0.5">
              <button
                onClick={() => soniOzgartir(it.id, it.soni - 1)}
                disabled={ishlamoqda}
                aria-label="Kamaytirish"
                className="grid h-8 w-8 place-items-center rounded-md text-kumir-600 transition-colors hover:bg-white active:scale-95 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="raqam w-5 text-center text-sm font-bold text-kumir-900">
                {it.soni}
              </span>
              <button
                onClick={() => soniOzgartir(it.id, it.soni + 1)}
                disabled={ishlamoqda}
                aria-label="Ko'paytirish"
                className="grid h-8 w-8 place-items-center rounded-md text-kumir-600 transition-colors hover:bg-white active:scale-95 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-kumir-800">
              {it.nomi}
            </span>
            <span className="raqam shrink-0 font-bold text-kumir-900">
              {som(it.soni * it.narx, false)}
            </span>
            <button
              onClick={() => soniOzgartir(it.id, 0)}
              disabled={ishlamoqda}
              aria-label="Chekdan olib tashlash"
              className="shrink-0 rounded-md p-1.5 text-kumir-300 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <div className="flex items-center justify-between bg-kumir-50 px-4 py-3.5">
          <span className="font-bold text-kumir-700">Jami</span>
          <span className="raqam text-xl font-bold text-kumir-900">
            {som(buyurtma.jamiSumma)}
          </span>
        </div>
      </div>

      {buyurtma.izoh && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span className="font-bold">Izoh:</span> {buyurtma.izoh}
        </p>
      )}

      {/* Amallar */}
      <div className="space-y-2.5">
        {keyingi && (
          <Tugma
            toliq
            olcham="lg"
            variant={keyingi === "tayyor" ? "yashil" : "asosiy"}
            onClick={statusniOzgartir}
            yuklanmoqda={ishlamoqda}
          >
            <ChefHat className="h-5 w-5" />
            {KEYINGI_TUGMA[status]}
            <ArrowRight className="h-4 w-4" />
          </Tugma>
        )}

        <Tugma
          toliq
          olcham="lg"
          variant="yashil"
          onClick={() => setRejim("tolov")}
          className={cn(keyingi && "bg-emerald-600")}
        >
          <Banknote className="h-5 w-5" />
          To&apos;lov qabul qilish · {som(buyurtma.jamiSumma)}
        </Tugma>

        <div className="grid grid-cols-2 gap-2.5">
          <Tugma variant="ikkilamchi" onClick={() => setRejim("qoshish")}>
            <Plus className="h-4 w-4" />
            Taom qo&apos;shish
          </Tugma>
          <Tugma variant="ikkilamchi" onClick={() => setRejim("bekor")}>
            <X className="h-4 w-4" />
            Bekor qilish
          </Tugma>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Chek
// ─────────────────────────────────────────────────────────────
function Chek({
  buyurtma,
  turi,
  yopish,
}: {
  buyurtma: OchiqBuyurtma;
  turi: "naqd" | "karta";
  yopish: () => void;
}) {
  return (
    <div>
      <div className="chek-varaq mx-auto max-w-xs rounded-xl border border-dashed border-kumir-300 bg-white p-5 font-mono text-[13px] text-kumir-800">
        <div className="text-center">
          <p className="text-base font-bold tracking-widest">LAZZAT</p>
          <p className="mt-0.5 text-[11px] text-kumir-500">
            Uyingizdagidek mazza
          </p>
          <p className="mt-2 text-[11px] text-kumir-500">
            Chek #{buyurtma.id} · {buyurtma.stol?.raqam}-stol
          </p>
          <p className="text-[11px] text-kumir-500">
            {new Date().toLocaleString("uz-UZ")}
          </p>
        </div>

        <div className="my-3 border-t border-dashed border-kumir-300" />

        <div className="space-y-1.5">
          {buyurtma.items.map((it) => (
            <div key={it.id} className="flex justify-between gap-2">
              <span className="flex-1">
                {it.nomi}
                <span className="text-kumir-400"> ×{it.soni}</span>
              </span>
              <span className="raqam">{som(it.soni * it.narx, false)}</span>
            </div>
          ))}
        </div>

        <div className="my-3 border-t border-dashed border-kumir-300" />

        <div className="flex justify-between text-base font-bold">
          <span>JAMI</span>
          <span className="raqam">{som(buyurtma.jamiSumma, false)}</span>
        </div>
        <div className="mt-1 flex justify-between text-[12px] text-kumir-500">
          <span>To&apos;lov</span>
          <span className="font-bold uppercase">
            {turi === "naqd" ? "NAQD" : "KARTA"}
          </span>
        </div>
        <div className="flex justify-between text-[12px] text-kumir-500">
          <span>Ofitsiant</span>
          <span>{buyurtma.xodim?.ism}</span>
        </div>

        <div className="my-3 border-t border-dashed border-kumir-300" />
        <p className="text-center text-[11px] text-kumir-500">
          Tashrifingiz uchun rahmat!
        </p>
      </div>

      <div className="chop-etilmasin mt-5 grid grid-cols-2 gap-2.5">
        <Tugma variant="ikkilamchi" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Chop etish
        </Tugma>
        <Tugma onClick={yopish}>Tayyor</Tugma>
      </div>
    </div>
  );
}
