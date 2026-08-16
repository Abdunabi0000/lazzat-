"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Pencil,
  Plus,
  Trash2,
  EyeOff,
  Eye,
  Search,
  Clock,
} from "lucide-react";
import type { MenuItem } from "@/db/schema";
import { cn, som } from "@/lib/utils";
import { Maydon, Modal, Sarlavha, Tanlov, Tugma } from "@/components/ui";
import { Plita } from "@/components/plita";
import { RasmYuklash } from "@/components/rasm-yuklash";
import {
  BELGILAR,
  BELGI_KALITLARI,
  Belgicha,
  kategoriyaBelgisi,
} from "@/components/belgilar";
import {
  taomMavjudlik,
  taomOchirish,
  taomQoshish,
  taomYangilash,
  type TaomKirish,
} from "../actions";

const KATEGORIYALAR = [
  "Asosiy taomlar",
  "Sho'rvalar",
  "Grill",
  "Salatlar",
  "Nonlar",
  "Ichimliklar",
  "Shirinliklar",
];

export default function MenyuEkran({ royxat }: { royxat: MenuItem[] }) {
  const router = useRouter();
  const [qoshishOchiq, setQoshishOchiq] = useState(false);
  const [tahrir, setTahrir] = useState<MenuItem | null>(null);
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);
  const [qidiruv, setQidiruv] = useState("");
  const [faqatYoq, setFaqatYoq] = useState(false);

  const korinadigan = useMemo(() => {
    const q = qidiruv.trim().toLowerCase();
    return royxat.filter((r) => {
      if (faqatYoq && r.mavjud) return false;
      if (!q) return true;
      return (
        r.nomi.toLowerCase().includes(q) ||
        (r.tavsif ?? "").toLowerCase().includes(q)
      );
    });
  }, [royxat, qidiruv, faqatYoq]);

  const kategoriyalar = [...new Set(korinadigan.map((r) => r.kategoriya))];
  const yoq = royxat.filter((r) => !r.mavjud);

  async function mavjudlikniOzgartir(m: MenuItem) {
    setIshlamoqda(true);
    await taomMavjudlik(m.id, !m.mavjud);
    setIshlamoqda(false);
    setXabar(
      m.mavjud
        ? `«${m.nomi}» menyudan vaqtincha olindi`
        : `«${m.nomi}» yana menyuda`,
    );
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Menyu"
        tavsif={`${royxat.length} ta taom${yoq.length ? ` · ${yoq.length} tasi vaqtincha yo'q` : ""}`}
        ong={
          <Tugma onClick={() => setQoshishOchiq(true)}>
            <Plus className="h-4 w-4" />
            Taom qo&apos;shish
          </Tugma>
        }
      />

      {/* Qidiruv va filtr */}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-kumir-300" />
          <input
            value={qidiruv}
            onChange={(e) => setQidiruv(e.target.value)}
            placeholder="Taom qidirish..."
            className="h-11 w-full rounded-xl border border-kumir-200 bg-white pr-4 pl-10 text-[15px] focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setFaqatYoq((v) => !v)}
          className={cn(
            "h-11 shrink-0 rounded-xl border px-4 text-sm font-semibold transition-colors",
            faqatYoq
              ? "border-rose-300 bg-rose-50 text-rose-700"
              : "border-kumir-200 bg-white text-kumir-600 hover:bg-kumir-50",
          )}
        >
          Faqat tugaganlar {yoq.length > 0 && `(${yoq.length})`}
        </button>
      </div>

      {korinadigan.length === 0 && (
        <p className="rounded-2xl border border-dashed border-kumir-200 bg-white/60 py-12 text-center text-sm text-kumir-400">
          Bunday taom topilmadi
        </p>
      )}

      <div className="space-y-8">
        {kategoriyalar.map((k) => (
          <section key={k}>
            <h2 className="mb-3 text-sm font-bold tracking-widest text-kumir-400 uppercase">
              {k}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {korinadigan
                .filter((r) => r.kategoriya === k)
                .map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "karta flex flex-col overflow-hidden",
                      !m.mavjud && "opacity-70",
                    )}
                  >
                    <div className="relative">
                      <Plita
                        belgi={m.belgi}
                        kategoriya={m.kategoriya}
                        rasmUrl={m.rasmUrl}
                        className="h-32 w-full"
                        belgiClassName="h-16 w-16"
                      />
                      <button
                        onClick={() => setTahrir(m)}
                        className="absolute top-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-kumir-700 shadow-sm backdrop-blur transition-colors hover:bg-white"
                        aria-label="Tahrirlash"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {!m.mavjud && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">
                          Tugadi
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="leading-snug font-bold text-kumir-900">
                        {m.nomi}
                      </p>
                      <div className="mt-1 flex items-center gap-3">
                        <span className="raqam font-bold text-zar-700">
                          {som(m.narxi)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-kumir-400">
                          <Clock className="h-3 w-3" />
                          {m.tayyorlashDaqiqa} daq
                        </span>
                      </div>

                      {m.tavsif && (
                        <p className="mt-2 line-clamp-2 flex-1 text-sm text-kumir-500">
                          {m.tavsif}
                        </p>
                      )}

                      <button
                        onClick={() => mavjudlikniOzgartir(m)}
                        disabled={ishlamoqda}
                        className={cn(
                          "mt-3 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-colors disabled:opacity-50",
                          m.mavjud
                            ? "bg-kumir-100 text-kumir-700 hover:bg-rose-100 hover:text-rose-700"
                            : "bg-emerald-600 text-white hover:bg-emerald-700",
                        )}
                      >
                        {m.mavjud ? (
                          <>
                            <EyeOff className="h-4 w-4" />
                            Tugadi deb belgilash
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" />
                            Yana menyuga qaytarish
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        ))}
      </div>

      <Modal
        ochiq={qoshishOchiq}
        yopish={() => setQoshishOchiq(false)}
        sarlavha="Yangi taom"
        tavsif="Nomi, narxi, rasmi va belgisi"
      >
        <TaomForma
          ishlamoqda={ishlamoqda}
          onYuborildi={async (v) => {
            setIshlamoqda(true);
            const n = await taomQoshish(v);
            setIshlamoqda(false);
            if (n.ok) {
              setQoshishOchiq(false);
              setXabar(`«${v.nomi}» menyuga qo'shildi`);
              router.refresh();
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      <Modal
        ochiq={!!tahrir}
        yopish={() => setTahrir(null)}
        sarlavha={tahrir?.nomi ?? ""}
        tavsif="Taomni tahrirlash"
      >
        {tahrir && (
          <TaomForma
            key={tahrir.id}
            mavjudTaom={tahrir}
            ishlamoqda={ishlamoqda}
            onYuborildi={async (v) => {
              setIshlamoqda(true);
              const n = await taomYangilash(tahrir.id, v);
              setIshlamoqda(false);
              if (n.ok) {
                setTahrir(null);
                setXabar("Taom yangilandi");
                router.refresh();
              } else setXabar(n.xato);
            }}
            onOchirish={async () => {
              setIshlamoqda(true);
              await taomOchirish(tahrir.id);
              setIshlamoqda(false);
              setTahrir(null);
              setXabar("Taom o'chirildi");
              router.refresh();
            }}
          />
        )}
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

function TaomForma({
  mavjudTaom,
  onYuborildi,
  onOchirish,
  ishlamoqda,
}: {
  mavjudTaom?: MenuItem;
  onYuborildi: (v: TaomKirish) => void;
  onOchirish?: () => void;
  ishlamoqda: boolean;
}) {
  const [nomi, setNomi] = useState(mavjudTaom?.nomi ?? "");
  const [kategoriya, setKategoriya] = useState(
    mavjudTaom?.kategoriya ?? KATEGORIYALAR[0],
  );
  const [narxi, setNarxi] = useState(String(mavjudTaom?.narxi ?? ""));
  const [tavsif, setTavsif] = useState(mavjudTaom?.tavsif ?? "");
  const [belgi, setBelgi] = useState(
    mavjudTaom?.belgi ?? kategoriyaBelgisi(KATEGORIYALAR[0]),
  );
  const [rasmUrl, setRasmUrl] = useState<string | null>(
    mavjudTaom?.rasmUrl ?? null,
  );
  const [daqiqa, setDaqiqa] = useState(
    String(mavjudTaom?.tayyorlashDaqiqa ?? 15),
  );
  const [ochirishSoraldi, setOchirishSoraldi] = useState(false);

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="Taom nomi"
        value={nomi}
        onChange={(e) => setNomi(e.target.value)}
        placeholder="Masalan: Qozon kabob"
        autoFocus
      />

      <RasmYuklash
        rasmUrl={rasmUrl}
        belgi={belgi}
        kategoriya={kategoriya}
        onOzgardi={setRasmUrl}
      />

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          Belgi{" "}
          <span className="font-normal text-kumir-400">
            (rasm bo&apos;lmasa ishlatiladi)
          </span>
        </span>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
          {BELGI_KALITLARI.map((k) => (
            <button
              key={k}
              type="button"
              title={BELGILAR[k].nomi}
              onClick={() => setBelgi(k)}
              className={cn(
                "grid aspect-square place-items-center rounded-lg border p-1.5 transition-colors",
                "[--belgi-fon:#FBF0DC] [--belgi-fon-2:#EDD3A6] text-kumir-800",
                belgi === k
                  ? "border-zar-400 bg-zar-50 ring-2 ring-zar-200"
                  : "border-kumir-200 bg-white hover:bg-kumir-50",
              )}
            >
              <Belgicha kalit={k} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Maydon
          yorliq="Narxi (so'm)"
          value={narxi}
          onChange={(e) => setNarxi(e.target.value)}
          type="number"
          inputMode="numeric"
          placeholder="35000"
        />
        <Maydon
          yorliq="Tayyorlash (daq)"
          value={daqiqa}
          onChange={(e) => setDaqiqa(e.target.value)}
          type="number"
          inputMode="numeric"
        />
      </div>

      <Tanlov
        yorliq="Kategoriya"
        value={kategoriya}
        onChange={(e) => {
          setKategoriya(e.target.value);
          if (!mavjudTaom) setBelgi(kategoriyaBelgisi(e.target.value));
        }}
      >
        {KATEGORIYALAR.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </Tanlov>

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          Tavsif
        </span>
        <textarea
          value={tavsif}
          onChange={(e) => setTavsif(e.target.value)}
          rows={2}
          maxLength={400}
          placeholder="Nimalardan tayyorlanadi?"
          className="w-full rounded-xl border border-kumir-200 px-4 py-3 text-[15px] focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
        />
      </div>

      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        disabled={!nomi.trim() || !(Number(narxi) > 0)}
        onClick={() =>
          onYuborildi({
            nomi,
            kategoriya,
            narxi: Number(narxi) || 0,
            tavsif,
            belgi,
            rasmUrl,
            tayyorlashDaqiqa: Number(daqiqa) || 15,
          })
        }
      >
        {mavjudTaom ? "Saqlash" : "Menyuga qo'shish"}
      </Tugma>

      {onOchirish &&
        (ochirishSoraldi ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5">
            <p className="text-sm font-semibold text-rose-800">
              «{mavjudTaom?.nomi}» menyudan butunlay o&apos;chirilsinmi?
            </p>
            <p className="mt-1 text-xs text-rose-600">
              Vaqtincha yo&apos;q qilish uchun «Tugadi» tugmasidan foydalaning.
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
            Taomni o&apos;chirish
          </button>
        ))}
    </div>
  );
}
