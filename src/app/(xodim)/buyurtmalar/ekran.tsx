"use client";

import { useState } from "react";
import { Clock, Check, Flame, Sparkles } from "lucide-react";
import type { MenuItem } from "@/db/schema";
import type { OchiqBuyurtma } from "@/lib/queries";
import { usePolling, useSoat } from "@/lib/polling";
import {
  cn,
  som,
  qanchaOldin,
  daqiqaFarq,
  BUYURTMA_STATUS,
  STATUS_CLASS,
  KEYINGI_STATUS,
  KEYINGI_TUGMA,
  type BuyurtmaStatus,
} from "@/lib/utils";
import { Belgi, BoshHolat, Modal, StatusIkon } from "@/components/ui";
import type { Savat } from "@/components/menyu-tanlash";
import BuyurtmaVaraq from "@/components/buyurtma-varaq";
import { statusAction, taomQoshishAction } from "../actions";

type Jonli = { buyurtmalar: OchiqBuyurtma[] };

const FILTRLAR = [
  { kalit: "hammasi", matn: "Hammasi" },
  { kalit: "meniki", matn: "Meniki" },
  { kalit: "yangi", matn: "Yangi" },
  { kalit: "tayyorlanmoqda", matn: "Oshxonada" },
  { kalit: "tayyor", matn: "Tayyor" },
] as const;

export default function BuyurtmalarEkran({
  boshlangich,
  menyu,
  meningId,
}: {
  boshlangich: OchiqBuyurtma[];
  menyu: MenuItem[];
  meningId: number;
}) {
  const { malumot, yangila } = usePolling<Jonli>(
    "/api/jonli?tur=xodim",
    { buyurtmalar: boshlangich },
    7000,
  );
  const hozir = useSoat(15000);

  const [filtr, setFiltr] = useState<(typeof FILTRLAR)[number]["kalit"]>("hammasi");
  const [tanlangan, setTanlangan] = useState<OchiqBuyurtma | null>(null);
  const [savat, setSavat] = useState<Savat>({});
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  const hammasi = malumot.buyurtmalar;
  const korinadigan = hammasi.filter((o) => {
    if (filtr === "hammasi") return true;
    if (filtr === "meniki") return o.staffId === meningId;
    return o.status === filtr;
  });

  async function tezStatus(o: OchiqBuyurtma) {
    const keyingi = KEYINGI_STATUS[o.status as BuyurtmaStatus];
    if (!keyingi) return;
    setIshlamoqda(true);
    const n = await statusAction(o.id, keyingi as "tayyorlanmoqda");
    setIshlamoqda(false);
    if (n.ok) {
      setXabar(`#${o.id} → ${BUYURTMA_STATUS[keyingi].yorliq}`);
      yangila();
    } else setXabar(n.xato);
  }

  async function mavjudgaQosh() {
    if (!tanlangan) return;
    const taomlar = Object.entries(savat).map(([id, soni]) => ({
      menuItemId: Number(id),
      soni,
    }));
    if (!taomlar.length) return;
    setIshlamoqda(true);
    const n = await taomQoshishAction(tanlangan.id, taomlar);
    setIshlamoqda(false);
    if (n.ok) {
      setXabar("Taomlar qo'shildi");
      setSavat({});
      setTanlangan(null);
      yangila();
    } else setXabar(n.xato);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-5">
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-kumir-900">
          Buyurtmalar
        </h1>
        <p className="mt-0.5 text-sm text-kumir-500">
          {hammasi.length} ta ochiq chek
        </p>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTRLAR.map((f) => {
          const son =
            f.kalit === "hammasi"
              ? hammasi.length
              : f.kalit === "meniki"
                ? hammasi.filter((o) => o.staffId === meningId).length
                : hammasi.filter((o) => o.status === f.kalit).length;
          return (
            <button
              key={f.kalit}
              onClick={() => setFiltr(f.kalit)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                filtr === f.kalit
                  ? "border-kumir-900 bg-kumir-900 text-white"
                  : "border-kumir-200 bg-white text-kumir-600",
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
          belgi={<Sparkles className="h-6 w-6" />}
          sarlavha="Ochiq buyurtma yo'q"
          tavsif="Yangi buyurtma olish uchun 'Stollar' bo'limiga o'ting."
        />
      ) : (
        <div className="space-y-3">
          {korinadigan.map((o) => {
            const status = o.status as BuyurtmaStatus;
            const st = BUYURTMA_STATUS[status];
            const keyingi = KEYINGI_STATUS[status];
            const daqiqa = daqiqaFarq(o.yaratilganVaqt, hozir);
            const kechikdi = daqiqa > 25 && status !== "yetkazildi";

            return (
              <div
                key={o.id}
                className={cn(
                  "karta anim-kirish overflow-hidden",
                  kechikdi && "border-rose-300",
                )}
              >
                <div className="flex items-start gap-3 p-4">
                  <button
                    onClick={() => setTanlangan(o)}
                    className="raqam grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-kumir-900 text-lg font-bold text-white"
                  >
                    {o.stol?.raqam ?? "—"}
                  </button>

                  <button
                    onClick={() => setTanlangan(o)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Belgi className={STATUS_CLASS[status]}>
                        <StatusIkon status={status} /> {st.yorliq}
                      </Belgi>
                      <span
                        className={cn(
                          "flex items-center gap-1 text-xs font-semibold",
                          kechikdi ? "text-rose-600" : "text-kumir-400",
                        )}
                      >
                        {kechikdi ? (
                          <Flame className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {qanchaOldin(o.yaratilganVaqt, hozir)}
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-sm text-kumir-600">
                      {o.items.map((i) => `${i.soni}× ${i.nomi}`).join(", ")}
                    </p>

                    <p className="mt-1 text-xs text-kumir-400">
                      {o.xodim?.ism} · chek #{o.id}
                    </p>
                  </button>

                  <span className="raqam shrink-0 font-bold text-kumir-900">
                    {som(o.jamiSumma, false)}
                  </span>
                </div>

                {keyingi && (
                  <button
                    onClick={() => tezStatus(o)}
                    disabled={ishlamoqda}
                    className={cn(
                      "flex w-full items-center justify-center gap-2 border-t py-3.5 text-sm font-bold transition-colors disabled:opacity-50",
                      keyingi === "tayyor"
                        ? "border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-kumir-100 bg-kumir-50 text-kumir-700 hover:bg-kumir-100",
                    )}
                  >
                    <Check className="h-4 w-4" />
                    {KEYINGI_TUGMA[status]}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        ochiq={!!tanlangan}
        yopish={() => {
          setTanlangan(null);
          setSavat({});
        }}
        sarlavha={`${tanlangan?.stol?.raqam}-stol · chek #${tanlangan?.id}`}
        tavsif={tanlangan?.xodim?.ism ?? undefined}
        keng
      >
        {tanlangan && (
          <BuyurtmaVaraq
            buyurtma={tanlangan}
            menyu={menyu}
            savat={savat}
            setSavat={setSavat}
            onQoshish={mavjudgaQosh}
            yuborilyapti={ishlamoqda}
            onYangilandi={() => {
              setTanlangan(null);
              yangila();
            }}
            onXabar={setXabar}
          />
        )}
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
