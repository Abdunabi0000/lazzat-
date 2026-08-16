"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Minus,
  Package,
  Plus,
  Trash2,
  Settings2,
  History,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type { InventoryItem } from "@/db/schema";
import { cn, qanchaOldin, sanaToliq } from "@/lib/utils";
import { Maydon, Modal, Sarlavha, Tanlov, Tugma } from "@/components/ui";
import {
  omborMiqdor,
  omborOchirish,
  omborQoshish,
  omborTahrir,
} from "../actions";

const BIRLIKLAR = ["kg", "l", "dona", "quti", "g", "ml"];

export type TarixQator = {
  id: number;
  inventoryId: number;
  ozgarish: number;
  sabab: string;
  vaqt: string;
  kim: string | null;
};

export default function OmborEkran({
  royxat,
  tarix,
}: {
  royxat: InventoryItem[];
  tarix: TarixQator[];
}) {
  const router = useRouter();
  const [qoshishOchiq, setQoshishOchiq] = useState(false);
  const [tahrir, setTahrir] = useState<InventoryItem | null>(null);
  const [tarixOchiq, setTarixOchiq] = useState(false);
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  const kam = royxat.filter((i) => i.miqdori <= i.minChegara);
  const yetarli = royxat.filter((i) => i.miqdori > i.minChegara);

  async function tezOzgartir(item: InventoryItem, yangi: number) {
    setIshlamoqda(true);
    await omborMiqdor(item.id, yangi, "Tez o'zgartirish");
    setIshlamoqda(false);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Ombor"
        tavsif={`${royxat.length} ta mahsulot · ${kam.length} tasi tugayapti`}
        ong={
          <div className="flex gap-2">
            <Tugma variant="ikkilamchi" onClick={() => setTarixOchiq(true)}>
              <History className="h-4 w-4" />
              Tarix
            </Tugma>
            <Tugma onClick={() => setQoshishOchiq(true)}>
              <Plus className="h-4 w-4" />
              Mahsulot
            </Tugma>
          </div>
        }
      />

      {kam.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-widest text-rose-600 uppercase">
            <AlertTriangle className="h-4 w-4" />
            Tugayapti — buyurtma bering
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {kam.map((i) => (
              <Karta
                key={i.id}
                item={i}
                ogohlantirish
                onTahrir={() => setTahrir(i)}
                onTez={(yangi) => tezOzgartir(i, yangi)}
                ishlamoqda={ishlamoqda}
              />
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-3 text-sm font-bold tracking-widest text-kumir-400 uppercase">
        Yetarli
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {yetarli.map((i) => (
          <Karta
            key={i.id}
            item={i}
            onTahrir={() => setTahrir(i)}
            onTez={(yangi) => tezOzgartir(i, yangi)}
            ishlamoqda={ishlamoqda}
          />
        ))}
      </div>

      {/* Qo'shish */}
      <Modal
        ochiq={qoshishOchiq}
        yopish={() => setQoshishOchiq(false)}
        sarlavha="Yangi mahsulot"
        tavsif="Ombordagi mahsulotni ro'yxatga qo'shing"
      >
        <QoshishForma
          ishlamoqda={ishlamoqda}
          onYuborildi={async (v) => {
            setIshlamoqda(true);
            const n = await omborQoshish(v);
            setIshlamoqda(false);
            if (n.ok) {
              setQoshishOchiq(false);
              setXabar(`${v.nomi} qo'shildi`);
              router.refresh();
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      {/* Tahrirlash */}
      <Modal
        ochiq={!!tahrir}
        yopish={() => setTahrir(null)}
        sarlavha={tahrir?.nomi ?? ""}
        tavsif="Miqdor, nom va ogohlantirish chegarasi"
      >
        {tahrir && (
          <TahrirForma
            key={tahrir.id}
            item={tahrir}
            tarix={tarix.filter((t) => t.inventoryId === tahrir.id).slice(0, 5)}
            ishlamoqda={ishlamoqda}
            onSaqlash={async (miqdor, sabab, nomi, birlik, chegara) => {
              setIshlamoqda(true);
              const n1 = await omborTahrir(tahrir.id, {
                nomi,
                birlik,
                minChegara: chegara,
              });
              if (!n1.ok) {
                setIshlamoqda(false);
                setXabar(n1.xato);
                return;
              }
              await omborMiqdor(tahrir.id, miqdor, sabab);
              setIshlamoqda(false);
              setTahrir(null);
              setXabar(`${nomi} yangilandi`);
              router.refresh();
            }}
            onOchirish={async () => {
              setIshlamoqda(true);
              await omborOchirish(tahrir.id);
              setIshlamoqda(false);
              setTahrir(null);
              setXabar("Mahsulot o'chirildi");
              router.refresh();
            }}
          />
        )}
      </Modal>

      {/* Umumiy tarix */}
      <Modal
        ochiq={tarixOchiq}
        yopish={() => setTarixOchiq(false)}
        sarlavha="Ombor harakati"
        tavsif="Oxirgi 60 ta o'zgarish"
        keng
      >
        <TarixRoyxat tarix={tarix} royxat={royxat} toliq />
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

function TarixRoyxat({
  tarix,
  royxat,
  toliq,
}: {
  tarix: TarixQator[];
  royxat?: InventoryItem[];
  toliq?: boolean;
}) {
  if (tarix.length === 0)
    return (
      <p className="py-6 text-center text-sm text-kumir-400">
        Hozircha o&apos;zgarish yo&apos;q
      </p>
    );

  return (
    <div className="space-y-2">
      {tarix.map((t) => {
        const mahsulot = royxat?.find((r) => r.id === t.inventoryId);
        const kirim = t.ozgarish > 0;
        return (
          <div
            key={t.id}
            className="flex items-center gap-3 rounded-xl border border-kumir-100 bg-white px-3.5 py-2.5"
          >
            <span
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                kirim
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600",
              )}
            >
              {kirim ? (
                <ArrowUp className="h-4 w-4" />
              ) : (
                <ArrowDown className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-kumir-800">
                {toliq && mahsulot ? `${mahsulot.nomi} — ` : ""}
                {t.sabab}
              </p>
              <p className="text-[11px] text-kumir-400">
                {t.kim ?? "Tizim"} · {qanchaOldin(t.vaqt)}
              </p>
            </div>
            <span
              className={cn(
                "raqam shrink-0 text-sm font-bold",
                kirim ? "text-emerald-600" : "text-rose-600",
              )}
              title={sanaToliq(t.vaqt)}
            >
              {kirim ? "+" : ""}
              {Math.round(t.ozgarish * 100) / 100}
              {mahsulot ? ` ${mahsulot.birlik}` : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Karta({
  item,
  ogohlantirish,
  onTahrir,
  onTez,
  ishlamoqda,
}: {
  item: InventoryItem;
  ogohlantirish?: boolean;
  onTahrir: () => void;
  onTez: (yangi: number) => void;
  ishlamoqda: boolean;
}) {
  const nisbat = item.minChegara
    ? Math.min(100, (item.miqdori / item.minChegara) * 50)
    : 100;
  const qadam = item.birlik === "dona" || item.birlik === "quti" ? 1 : 0.5;

  return (
    <div
      className={cn("karta p-4", ogohlantirish && "border-rose-200 bg-rose-50/50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-bold text-kumir-900">{item.nomi}</p>
          <p className="mt-0.5 text-xs text-kumir-400">
            Chegara: {item.minChegara} {item.birlik}
          </p>
        </div>
        <button
          onClick={onTahrir}
          className="shrink-0 rounded-lg p-2 text-kumir-400 hover:bg-kumir-100 hover:text-kumir-700"
          aria-label="Sozlash"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-end gap-1.5">
        <span
          className={cn(
            "raqam text-3xl leading-none font-bold",
            ogohlantirish ? "text-rose-600" : "text-kumir-900",
          )}
        >
          {item.miqdori % 1 === 0 ? item.miqdori : item.miqdori.toFixed(1)}
        </span>
        <span className="pb-0.5 text-sm font-semibold text-kumir-400">
          {item.birlik}
        </span>
      </div>

      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-kumir-100">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            ogohlantirish ? "bg-rose-500" : "bg-emerald-500",
          )}
          style={{ width: `${Math.max(4, nisbat)}%` }}
        />
      </div>

      <div className="mt-3 flex gap-2">
        <button
          onClick={() => onTez(Math.max(0, item.miqdori - qadam))}
          disabled={ishlamoqda}
          className="grid h-9 flex-1 place-items-center rounded-lg border border-kumir-200 bg-white text-kumir-600 transition-transform active:scale-95 disabled:opacity-50"
          aria-label="Kamaytirish"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          onClick={() => onTez(item.miqdori + qadam)}
          disabled={ishlamoqda}
          className="grid h-9 flex-1 place-items-center rounded-lg border border-kumir-200 bg-white text-kumir-600 transition-transform active:scale-95 disabled:opacity-50"
          aria-label="Ko'paytirish"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function QoshishForma({
  onYuborildi,
  ishlamoqda,
}: {
  onYuborildi: (v: {
    nomi: string;
    miqdori: number;
    birlik: string;
    minChegara: number;
  }) => void;
  ishlamoqda: boolean;
}) {
  const [nomi, setNomi] = useState("");
  const [miqdori, setMiqdori] = useState("0");
  const [birlik, setBirlik] = useState("kg");
  const [minChegara, setMinChegara] = useState("0");

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="Mahsulot nomi"
        value={nomi}
        onChange={(e) => setNomi(e.target.value)}
        placeholder="Masalan: Mol go'shti"
        autoFocus
      />
      <div className="grid grid-cols-2 gap-3">
        <Maydon
          yorliq="Hozirgi miqdor"
          value={miqdori}
          onChange={(e) => setMiqdori(e.target.value)}
          type="number"
          step="0.1"
          inputMode="decimal"
        />
        <Tanlov
          yorliq="Birlik"
          value={birlik}
          onChange={(e) => setBirlik(e.target.value)}
        >
          {BIRLIKLAR.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Tanlov>
      </div>
      <Maydon
        yorliq="Ogohlantirish chegarasi"
        value={minChegara}
        onChange={(e) => setMinChegara(e.target.value)}
        type="number"
        step="0.1"
        inputMode="decimal"
        yordam="Miqdor shu chegaradan pastga tushsa, bosh ekranda qizil ogohlantirish chiqadi"
      />
      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        onClick={() =>
          onYuborildi({
            nomi,
            miqdori: Number(miqdori) || 0,
            birlik,
            minChegara: Number(minChegara) || 0,
          })
        }
        disabled={!nomi.trim()}
      >
        <Package className="h-5 w-5" />
        Omborga qo&apos;shish
      </Tugma>
    </div>
  );
}

function TahrirForma({
  item,
  tarix,
  onSaqlash,
  onOchirish,
  ishlamoqda,
}: {
  item: InventoryItem;
  tarix: TarixQator[];
  onSaqlash: (
    miqdor: number,
    sabab: string,
    nomi: string,
    birlik: string,
    chegara: number,
  ) => void;
  onOchirish: () => void;
  ishlamoqda: boolean;
}) {
  const [nomi, setNomi] = useState(item.nomi);
  const [miqdor, setMiqdor] = useState(String(item.miqdori));
  const [birlik, setBirlik] = useState(item.birlik);
  const [chegara, setChegara] = useState(String(item.minChegara));
  const [sabab, setSabab] = useState("Yangi mahsulot keldi");
  const [ochirishSoraldi, setOchirishSoraldi] = useState(false);

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="Mahsulot nomi"
        value={nomi}
        onChange={(e) => setNomi(e.target.value)}
      />

      <div className="grid grid-cols-2 gap-3">
        <Maydon
          yorliq="Miqdor"
          value={miqdor}
          onChange={(e) => setMiqdor(e.target.value)}
          type="number"
          step="0.1"
          inputMode="decimal"
        />
        <Tanlov
          yorliq="Birlik"
          value={birlik}
          onChange={(e) => setBirlik(e.target.value)}
        >
          {BIRLIKLAR.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </Tanlov>
      </div>

      <Tanlov
        yorliq="O'zgarish sababi"
        value={sabab}
        onChange={(e) => setSabab(e.target.value)}
      >
        <option>Yangi mahsulot keldi</option>
        <option>Inventarizatsiya</option>
        <option>Buzilib qoldi</option>
        <option>Qaytarildi</option>
        <option>Boshqa</option>
      </Tanlov>

      <Maydon
        yorliq={`Ogohlantirish chegarasi (${birlik})`}
        value={chegara}
        onChange={(e) => setChegara(e.target.value)}
        type="number"
        step="0.1"
        inputMode="decimal"
        yordam="Bu chegaradan pastga tushsa bosh ekranda ogohlantirish chiqadi"
      />

      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        disabled={!nomi.trim()}
        onClick={() =>
          onSaqlash(
            Number(miqdor) || 0,
            sabab,
            nomi,
            birlik,
            Number(chegara) || 0,
          )
        }
      >
        Saqlash
      </Tugma>

      {tarix.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-kumir-700">
            <History className="h-4 w-4" />
            Oxirgi harakat
          </p>
          <TarixRoyxat tarix={tarix} royxat={[item]} />
        </div>
      )}

      {ochirishSoraldi ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5">
          <p className="text-sm font-semibold text-rose-800">
            «{item.nomi}» butunlay o&apos;chirilsinmi?
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Tugma variant="xavfli" olcham="sm" onClick={onOchirish}>
              Ha, o&apos;chirilsin
            </Tugma>
            <Tugma
              variant="ikkilamchi"
              olcham="sm"
              onClick={() => setOchirishSoraldi(false)}
            >
              Yo&apos;q
            </Tugma>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOchirishSoraldi(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-4 w-4" />
          Mahsulotni o&apos;chirish
        </button>
      )}
    </div>
  );
}
