"use client";

import { useState } from "react";
import {
  CloudOff,
  CloudUpload,
  AlertTriangle,
  Plus,
  Check,
} from "lucide-react";
import type { MenuItem, Table } from "@/db/schema";
import type { OchiqBuyurtma } from "@/lib/queries";
import { usePolling, useOnline, useSoat } from "@/lib/polling";
import { useOfflineNavbat, tokenYasash } from "@/lib/offline";
import { cn, som, STOL_STATUS, qanchaOldin, type StolStatus } from "@/lib/utils";
import { Modal, Tugma } from "@/components/ui";
import { MenyuTanlash, SavatPanel, type Savat } from "@/components/menyu-tanlash";
import { yangiBuyurtmaAction, taomQoshishAction } from "../actions";
import BuyurtmaVaraq from "@/components/buyurtma-varaq";

type Jonli = { buyurtmalar: OchiqBuyurtma[] };

export default function StollarEkran({
  stollar,
  menyu,
  boshlangichBuyurtmalar,
}: {
  stollar: Table[];
  menyu: MenuItem[];
  boshlangichBuyurtmalar: OchiqBuyurtma[];
}) {
  const { malumot, yangila } = usePolling<Jonli>(
    "/api/jonli?tur=xodim",
    { buyurtmalar: boshlangichBuyurtmalar },
    7000,
  );
  const online = useOnline();
  const hozir = useSoat(20000);
  const { kutayotgan, navbatgaQosh, yubor, yuborilmoqda } = useOfflineNavbat();

  const [tanlanganStol, setTanlanganStol] = useState<Table | null>(null);
  const [ochiqBuyurtma, setOchiqBuyurtma] = useState<OchiqBuyurtma | null>(null);
  const [savat, setSavat] = useState<Savat>({});
  const [izoh, setIzoh] = useState("");
  const [yuborilyapti, setYuborilyapti] = useState(false);
  const [ogohlantirish, setOgohlantirish] = useState<string | null>(null);
  const [xabar, setXabar] = useState<string | null>(null);
  const [joyId, setJoyId] = useState<string>("Hammasi");

  const buyurtmalar = malumot.buyurtmalar;
  const joylar = ["Hammasi", ...new Set(stollar.map((s) => s.joylashuv))];
  const korinadigan =
    joyId === "Hammasi" ? stollar : stollar.filter((s) => s.joylashuv === joyId);

  const stolBuyurtmasi = (t: Table) =>
    buyurtmalar.find((o) => o.tableId === t.id) ?? null;

  /** Offline navbatda shu stolga yuborilmagan buyurtma bormi */
  const kutayotganStol = (t: Table) =>
    kutayotgan.find((k) => k.tableId === t.id) ?? null;

  function stolBosildi(t: Table) {
    const mavjud = stolBuyurtmasi(t);
    if (mavjud) {
      setOchiqBuyurtma(mavjud);
    } else {
      setSavat({});
      setIzoh("");
      setOgohlantirish(null);
      setTanlanganStol(t);
    }
  }

  const savatniQatorlash = () =>
    Object.entries(savat).map(([id, soni]) => ({
      menuItemId: Number(id),
      soni,
    }));

  async function yubur(majburan = false) {
    if (!tanlanganStol) return;
    const taomlar = savatniQatorlash();
    if (!taomlar.length) return;

    const jamiSumma = taomlar.reduce(
      (s, t) => s + (menyu.find((m) => m.id === t.menuItemId)?.narxi ?? 0) * t.soni,
      0,
    );

    // ── Internet yo'q: mahalliy navbatga saqlaymiz ──
    if (!navigator.onLine) {
      navbatgaQosh({
        clientToken: tokenYasash(),
        tableId: tanlanganStol.id,
        stolRaqami: tanlanganStol.raqam,
        taomlar,
        izoh,
        majburan: true,
        jamiSumma,
      });
      setTanlanganStol(null);
      setSavat({});
      setXabar(
        `${tanlanganStol.raqam}-stol buyurtmasi saqlandi. Internet qaytganda o'zi yuboriladi.`,
      );
      return;
    }

    setYuborilyapti(true);
    const natija = await yangiBuyurtmaAction({
      tableId: tanlanganStol.id,
      taomlar,
      izoh: izoh || undefined,
      majburan,
      clientToken: tokenYasash(),
    });
    setYuborilyapti(false);

    if (!natija.ok) {
      if (natija.kod === "STOL_BAND") {
        setOgohlantirish(natija.xato);
        return;
      }
      // Server javob bermadi — yo'qotmaymiz, navbatga qo'yamiz
      navbatgaQosh({
        clientToken: tokenYasash(),
        tableId: tanlanganStol.id,
        stolRaqami: tanlanganStol.raqam,
        taomlar,
        izoh,
        majburan: true,
        jamiSumma,
      });
      setXabar(natija.xato + " — buyurtma saqlandi, qayta yuboriladi.");
      setTanlanganStol(null);
      setSavat({});
      return;
    }

    setXabar(`${tanlanganStol.raqam}-stolga buyurtma yuborildi`);
    setTanlanganStol(null);
    setSavat({});
    yangila();
  }

  async function mavjudgaQosh() {
    if (!ochiqBuyurtma) return;
    const taomlar = savatniQatorlash();
    if (!taomlar.length) return;
    setYuborilyapti(true);
    const n = await taomQoshishAction(ochiqBuyurtma.id, taomlar);
    setYuborilyapti(false);
    if (n.ok) {
      setXabar("Taomlar qo'shildi");
      setSavat({});
      setOchiqBuyurtma(null);
      yangila();
    } else {
      setXabar(n.xato);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-5">
      {/* ── Holat chizig'i ── */}
      {(!online || kutayotgan.length > 0) && (
        <div
          className={cn(
            "anim-kirish mb-4 flex items-start gap-3 rounded-2xl border p-3.5",
            online
              ? "border-sky-200 bg-sky-50"
              : "border-amber-200 bg-amber-50",
          )}
        >
          <span
            className={cn(
              "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white",
              online ? "bg-sky-500" : "bg-amber-500",
            )}
          >
            {online ? (
              <CloudUpload className="h-5 w-5" />
            ) : (
              <CloudOff className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "font-bold",
                online ? "text-sky-900" : "text-amber-900",
              )}
            >
              {online
                ? `${kutayotgan.length} ta buyurtma yuborilmoqda...`
                : "Internet yo'q — buyurtmalar telefonda saqlanmoqda"}
            </p>
            <p
              className={cn(
                "mt-0.5 text-sm",
                online ? "text-sky-700" : "text-amber-800",
              )}
            >
              {kutayotgan.length > 0
                ? kutayotgan
                    .map((k) => `${k.stolRaqami}-stol · ${som(k.jamiSumma)}`)
                    .join(" · ")
                : "Ishlashda davom eting — hech narsa yo'qolmaydi."}
            </p>
          </div>
          {online && kutayotgan.length > 0 && (
            <Tugma olcham="sm" variant="ikkilamchi" onClick={yubor} yuklanmoqda={yuborilmoqda}>
              Qayta yuborish
            </Tugma>
          )}
        </div>
      )}

      {/* ── Sarlavha + filtr ── */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-kumir-900">
          Stollar
        </h1>
        <p className="mt-0.5 text-sm text-kumir-500">
          Bo&apos;sh stolni bosing — yangi buyurtma. Band stolni bosing —
          buyurtmani ochish.
        </p>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {joylar.map((j) => (
          <button
            key={j}
            onClick={() => setJoyId(j)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              joyId === j
                ? "border-kumir-900 bg-kumir-900 text-white"
                : "border-kumir-200 bg-white text-kumir-600",
            )}
          >
            {j}
          </button>
        ))}
      </div>

      {/* ── Stollar grid ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {korinadigan.map((t) => {
          const st = STOL_STATUS[t.status as StolStatus];
          const ord = stolBuyurtmasi(t);
          const kutmoqda = kutayotganStol(t);
          return (
            <button
              key={t.id}
              onClick={() => stolBosildi(t)}
              className={cn(
                "relative flex flex-col rounded-2xl border-2 p-4 text-left transition-all active:scale-[0.97]",
                st.yumshoq,
              )}
            >
              <span
                className={cn(
                  "absolute top-3 right-3 h-2.5 w-2.5 rounded-full",
                  st.class,
                  t.status === "tolov_kutilmoqda" && "puls-qizil",
                )}
              />

              <div className="flex items-baseline gap-1.5">
                <span className="raqam text-3xl leading-none font-bold">
                  {t.raqam}
                </span>
                <span className="text-xs font-semibold opacity-60">stol</span>
              </div>

              <span className="mt-1 text-xs font-semibold opacity-70">
                {t.sigim} kishilik · {t.joylashuv}
              </span>

              <span className="mt-2.5 text-[13px] font-bold">{st.yorliq}</span>

              {ord && (
                <div className="mt-2 border-t border-current/10 pt-2">
                  <p className="raqam text-sm font-bold">{som(ord.jamiSumma)}</p>
                  <p className="text-[11px] font-medium opacity-70">
                    {ord.items.length} xil · {qanchaOldin(ord.yaratilganVaqt, hozir)}
                  </p>
                </div>
              )}

              {kutmoqda && (
                <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2 py-1.5 text-[11px] font-bold text-amber-800">
                  <CloudUpload className="h-3.5 w-3.5" />
                  Yuborilmoqda
                </div>
              )}

              {!ord && !kutmoqda && t.status === "bosh" && (
                <span className="mt-2 flex items-center gap-1 text-[13px] font-bold opacity-70">
                  <Plus className="h-4 w-4" /> Buyurtma olish
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Yangi buyurtma ── */}
      <Modal
        ochiq={!!tanlanganStol}
        yopish={() => setTanlanganStol(null)}
        sarlavha={`${tanlanganStol?.raqam}-stol · yangi buyurtma`}
        tavsif={`${tanlanganStol?.sigim} kishilik · ${tanlanganStol?.joylashuv}`}
        keng
      >
        {ogohlantirish && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
            <p className="flex items-start gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {ogohlantirish}
            </p>
            <div className="mt-3 flex gap-2">
              <Tugma olcham="sm" onClick={() => yubur(true)} yuklanmoqda={yuborilyapti}>
                Ha, yangi chek ochilsin
              </Tugma>
              <Tugma
                olcham="sm"
                variant="ikkilamchi"
                onClick={() => setTanlanganStol(null)}
              >
                Bekor qilish
              </Tugma>
            </div>
          </div>
        )}

        <MenyuTanlash menyu={menyu} savat={savat} setSavat={setSavat} />

        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-semibold text-kumir-700">
            Izoh (ixtiyoriy)
          </label>
          <textarea
            value={izoh}
            onChange={(e) => setIzoh(e.target.value)}
            rows={2}
            placeholder="Masalan: achchiq bo'lmasin, non alohida"
            className="w-full rounded-xl border border-kumir-200 px-4 py-3 text-[15px] focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
          />
        </div>

        <SavatPanel
          menyu={menyu}
          savat={savat}
          tugma={online ? "Oshxonaga yuborish" : "Saqlash (internet yo'q)"}
          onClick={() => yubur(false)}
          yuklanmoqda={yuborilyapti}
        />
      </Modal>

      {/* ── Mavjud buyurtma ── */}
      <Modal
        ochiq={!!ochiqBuyurtma}
        yopish={() => {
          setOchiqBuyurtma(null);
          setSavat({});
        }}
        sarlavha={`${ochiqBuyurtma?.stol?.raqam}-stol · chek #${ochiqBuyurtma?.id}`}
        tavsif={ochiqBuyurtma?.xodim?.ism ?? undefined}
        keng
      >
        {ochiqBuyurtma && (
          <BuyurtmaVaraq
            buyurtma={ochiqBuyurtma}
            menyu={menyu}
            savat={savat}
            setSavat={setSavat}
            onQoshish={mavjudgaQosh}
            yuborilyapti={yuborilyapti}
            onYangilandi={() => {
              setOchiqBuyurtma(null);
              yangila();
            }}
            onXabar={setXabar}
          />
        )}
      </Modal>

      {/* ── Qisqa xabar ── */}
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
