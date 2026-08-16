"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  Phone,
  Pencil,
} from "lucide-react";
import type { Table, User } from "@/db/schema";
import { cn, telefonChiroyli, STOL_STATUS, type StolStatus } from "@/lib/utils";
import { Belgi, Maydon, Modal, Sarlavha, Tanlov, Tugma } from "@/components/ui";
import {
  stolOchirish,
  stolQoshish,
  stolTahrir,
  xodimFaollik,
  xodimOchirish,
  xodimParol,
  xodimQoshish,
  xodimTahrir,
} from "../actions";

type XodimSiz = Omit<User, "parolHash">;

const JOYLASHUVLAR = ["Zal", "Ayvon", "VIP", "Terassa"];

export default function XodimlarEkran({
  royxat,
  stollar,
  meningId,
}: {
  royxat: XodimSiz[];
  stollar: Table[];
  meningId: number;
}) {
  const router = useRouter();
  const [qoshishOchiq, setQoshishOchiq] = useState(false);
  const [tahrirXodim, setTahrirXodim] = useState<XodimSiz | null>(null);
  const [parolOchiq, setParolOchiq] = useState<XodimSiz | null>(null);
  const [stolOchiq, setStolOchiq] = useState(false);
  const [tahrirStol, setTahrirStol] = useState<Table | null>(null);
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Xodimlar va stollar"
        tavsif={`${royxat.filter((u) => u.faol).length} ta faol xodim · ${stollar.length} ta stol`}
        ong={
          <Tugma onClick={() => setQoshishOchiq(true)}>
            <UserPlus className="h-4 w-4" />
            Xodim qo&apos;shish
          </Tugma>
        }
      />

      {/* Xodimlar */}
      <div className="mb-9 grid gap-3 sm:grid-cols-2">
        {royxat.map((u) => (
          <div
            key={u.id}
            className={cn("karta p-4", !u.faol && "bg-kumir-50 opacity-70")}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "grid h-12 w-12 shrink-0 place-items-center rounded-xl text-lg font-bold",
                  u.rol === "owner"
                    ? "bg-zar-400 text-kumir-950"
                    : "bg-kumir-900 text-white",
                )}
              >
                {u.ism.charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-kumir-900">{u.ism}</p>
                <p className="font-mono text-sm text-kumir-500">@{u.login}</p>
                {u.telefon && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-kumir-400">
                    <Phone className="h-3 w-3" />
                    {telefonChiroyli(u.telefon)}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Belgi
                  className={
                    u.rol === "owner"
                      ? "border-zar-200 bg-zar-50 text-zar-800"
                      : "border-kumir-200 bg-white text-kumir-600"
                  }
                >
                  {u.rol === "owner" ? (
                    <>
                      <ShieldCheck className="h-3 w-3" /> Egasi
                    </>
                  ) : (
                    "Ofitsiant"
                  )}
                </Belgi>
                {!u.faol && (
                  <Belgi className="border-rose-200 bg-rose-50 text-rose-700">
                    O&apos;chirilgan
                  </Belgi>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <Tugma
                olcham="sm"
                variant="ikkilamchi"
                onClick={() => setTahrirXodim(u)}
              >
                <Pencil className="h-4 w-4" />
                Tahrir
              </Tugma>
              <Tugma
                olcham="sm"
                variant="ikkilamchi"
                onClick={() => setParolOchiq(u)}
              >
                <KeyRound className="h-4 w-4" />
                Parol
              </Tugma>
              <Tugma
                olcham="sm"
                variant="ikkilamchi"
                disabled={u.id === meningId || ishlamoqda}
                onClick={async () => {
                  setIshlamoqda(true);
                  const n = await xodimFaollik(u.id, !u.faol);
                  setIshlamoqda(false);
                  setXabar(
                    n.ok
                      ? u.faol
                        ? `${u.ism} o'chirildi`
                        : `${u.ism} yoqildi`
                      : n.xato,
                  );
                  router.refresh();
                }}
              >
                {u.faol ? "O'chirish" : "Yoqish"}
              </Tugma>
            </div>
          </div>
        ))}
      </div>

      {/* Stollar */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-widest text-kumir-400 uppercase">
            Stollar
          </h2>
          <p className="mt-1 text-xs text-kumir-400">
            Tahrirlash uchun stolni bosing
          </p>
        </div>
        <Tugma olcham="sm" variant="ikkilamchi" onClick={() => setStolOchiq(true)}>
          <Plus className="h-4 w-4" />
          Stol qo&apos;shish
        </Tugma>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
        {stollar.map((s) => {
          const st = STOL_STATUS[s.status as StolStatus];
          return (
            <button
              key={s.id}
              onClick={() => setTahrirStol(s)}
              className={cn(
                "flex flex-col items-center rounded-2xl border-2 p-3 transition-transform active:scale-95",
                st.yumshoq,
              )}
            >
              <span className="raqam text-2xl font-bold">{s.raqam}</span>
              <span className="mt-0.5 text-[11px] font-semibold opacity-70">
                {s.sigim} kishi
              </span>
              <span className="text-[10px] opacity-60">{s.joylashuv}</span>
              <span className="mt-1 text-[10px] font-bold opacity-70">
                {st.yorliq}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Modallar ── */}
      <Modal
        ochiq={qoshishOchiq}
        yopish={() => setQoshishOchiq(false)}
        sarlavha="Yangi xodim"
        tavsif="Login va parolni xodimga bering"
      >
        <XodimForma
          ishlamoqda={ishlamoqda}
          onYuborildi={async (v) => {
            setIshlamoqda(true);
            const n = await xodimQoshish(v);
            setIshlamoqda(false);
            if (n.ok) {
              setQoshishOchiq(false);
              setXabar(`${v.ism} qo'shildi · login: ${v.login}`);
              router.refresh();
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      <Modal
        ochiq={!!tahrirXodim}
        yopish={() => setTahrirXodim(null)}
        sarlavha={tahrirXodim?.ism ?? ""}
        tavsif="Xodim ma'lumotlarini tahrirlash"
      >
        {tahrirXodim && (
          <XodimForma
            key={tahrirXodim.id}
            mavjud={tahrirXodim}
            ishlamoqda={ishlamoqda}
            onYuborildi={async (v) => {
              setIshlamoqda(true);
              const n = await xodimTahrir(tahrirXodim.id, {
                ism: v.ism,
                login: v.login,
                telefon: v.telefon,
                rol: v.rol,
              });
              setIshlamoqda(false);
              if (n.ok) {
                setTahrirXodim(null);
                setXabar("Xodim yangilandi");
                router.refresh();
              } else setXabar(n.xato);
            }}
            onOchirish={
              tahrirXodim.id === meningId
                ? undefined
                : async () => {
                    setIshlamoqda(true);
                    const n = await xodimOchirish(tahrirXodim.id);
                    setIshlamoqda(false);
                    setTahrirXodim(null);
                    setXabar(n.ok ? "Xodim o'chirildi" : n.xato);
                    router.refresh();
                  }
            }
          />
        )}
      </Modal>

      <Modal
        ochiq={!!parolOchiq}
        yopish={() => setParolOchiq(null)}
        sarlavha={`${parolOchiq?.ism} — yangi parol`}
      >
        <ParolForma
          ishlamoqda={ishlamoqda}
          onYuborildi={async (parol) => {
            if (!parolOchiq) return;
            setIshlamoqda(true);
            const n = await xodimParol(parolOchiq.id, parol);
            setIshlamoqda(false);
            if (n.ok) {
              setXabar(`${parolOchiq.ism} uchun yangi parol o'rnatildi`);
              setParolOchiq(null);
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      <Modal
        ochiq={stolOchiq}
        yopish={() => setStolOchiq(false)}
        sarlavha="Yangi stol"
      >
        <StolForma
          ishlamoqda={ishlamoqda}
          keyingiRaqam={Math.max(0, ...stollar.map((s) => s.raqam)) + 1}
          onYuborildi={async (v) => {
            setIshlamoqda(true);
            const n = await stolQoshish(v);
            setIshlamoqda(false);
            if (n.ok) {
              setStolOchiq(false);
              setXabar(`${v.raqam}-stol qo'shildi`);
              router.refresh();
            } else setXabar(n.xato);
          }}
        />
      </Modal>

      <Modal
        ochiq={!!tahrirStol}
        yopish={() => setTahrirStol(null)}
        sarlavha={`${tahrirStol?.raqam}-stol`}
        tavsif={STOL_STATUS[(tahrirStol?.status ?? "bosh") as StolStatus].yorliq}
      >
        {tahrirStol && (
          <StolForma
            key={tahrirStol.id}
            mavjud={tahrirStol}
            ishlamoqda={ishlamoqda}
            keyingiRaqam={tahrirStol.raqam}
            onYuborildi={async (v) => {
              setIshlamoqda(true);
              const n = await stolTahrir(tahrirStol.id, v);
              setIshlamoqda(false);
              if (n.ok) {
                setTahrirStol(null);
                setXabar("Stol yangilandi");
                router.refresh();
              } else setXabar(n.xato);
            }}
            onOchirish={async () => {
              setIshlamoqda(true);
              const n = await stolOchirish(tahrirStol.id);
              setIshlamoqda(false);
              setTahrirStol(null);
              setXabar(n.ok ? "Stol o'chirildi" : n.xato);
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

function XodimForma({
  mavjud,
  onYuborildi,
  onOchirish,
  ishlamoqda,
}: {
  mavjud?: XodimSiz;
  onYuborildi: (v: {
    ism: string;
    login: string;
    parol: string;
    telefon?: string;
    rol: "owner" | "staff";
  }) => void;
  onOchirish?: () => void;
  ishlamoqda: boolean;
}) {
  const [ism, setIsm] = useState(mavjud?.ism ?? "");
  const [login, setLogin] = useState(mavjud?.login ?? "");
  const [parol, setParol] = useState("");
  const [telefon, setTelefon] = useState(mavjud?.telefon ?? "");
  const [rol, setRol] = useState<"owner" | "staff">(mavjud?.rol ?? "staff");
  const [ochirishSoraldi, setOchirishSoraldi] = useState(false);

  const tayyor =
    ism.trim().length >= 2 &&
    login.length >= 3 &&
    (mavjud ? true : parol.length >= 6);

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="To'liq ism"
        value={ism}
        onChange={(e) => setIsm(e.target.value)}
        placeholder="Dilnoza Rahimova"
        autoFocus
      />
      <Maydon
        yorliq="Login"
        value={login}
        onChange={(e) => setLogin(e.target.value.toLowerCase())}
        placeholder="dilnoza"
        yordam="Faqat lotin harflari va raqamlar, bo'sh joysiz"
      />
      {!mavjud && (
        <Maydon
          yorliq="Parol"
          value={parol}
          onChange={(e) => setParol(e.target.value)}
          placeholder="Kamida 6 ta belgi"
          yordam="Faqat raqamdan iborat bo'lmasin"
        />
      )}
      <Maydon
        yorliq="Telefon (ixtiyoriy)"
        value={telefon}
        onChange={(e) => setTelefon(e.target.value)}
        type="tel"
        placeholder="90 123 45 67"
      />
      <Tanlov
        yorliq="Roli"
        value={rol}
        onChange={(e) => setRol(e.target.value as "owner" | "staff")}
      >
        <option value="staff">Ofitsiant — faqat stol va buyurtmalar</option>
        <option value="owner">Egasi — hamma narsaga ruxsat</option>
      </Tanlov>

      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        disabled={!tayyor}
        onClick={() => onYuborildi({ ism, login, parol, telefon, rol })}
      >
        <UserPlus className="h-5 w-5" />
        {mavjud ? "Saqlash" : "Xodimni qo'shish"}
      </Tugma>

      {onOchirish &&
        (ochirishSoraldi ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5">
            <p className="text-sm font-semibold text-rose-800">
              «{mavjud?.ism}» butunlay o&apos;chirilsinmi?
            </p>
            <p className="mt-1 text-xs text-rose-600">
              Buyurtma tarixi bo&apos;lsa hisob o&apos;chirilmaydi, faqat
              kirish yopiladi.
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
            Xodimni o&apos;chirish
          </button>
        ))}
    </div>
  );
}

function ParolForma({
  onYuborildi,
  ishlamoqda,
}: {
  onYuborildi: (parol: string) => void;
  ishlamoqda: boolean;
}) {
  const [parol, setParol] = useState("");
  const faqatRaqam = /^\d+$/.test(parol) && parol.length < 8;

  return (
    <div className="space-y-4">
      <Maydon
        yorliq="Yangi parol"
        value={parol}
        onChange={(e) => setParol(e.target.value)}
        placeholder="Kamida 6 ta belgi"
        autoFocus
        xato={
          faqatRaqam
            ? "Faqat raqamdan iborat parol juda oson — harf ham qo'shing"
            : undefined
        }
      />
      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        disabled={parol.length < 6 || faqatRaqam}
        onClick={() => onYuborildi(parol)}
      >
        <KeyRound className="h-5 w-5" />
        Parolni yangilash
      </Tugma>
    </div>
  );
}

function StolForma({
  mavjud,
  onYuborildi,
  onOchirish,
  ishlamoqda,
  keyingiRaqam,
}: {
  mavjud?: Table;
  onYuborildi: (v: { raqam: number; sigim: number; joylashuv: string }) => void;
  onOchirish?: () => void;
  ishlamoqda: boolean;
  keyingiRaqam: number;
}) {
  const [raqam, setRaqam] = useState(String(mavjud?.raqam ?? keyingiRaqam));
  const [sigim, setSigim] = useState(String(mavjud?.sigim ?? 4));
  const [joylashuv, setJoylashuv] = useState(mavjud?.joylashuv ?? "Zal");
  const [ochirishSoraldi, setOchirishSoraldi] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Maydon
          yorliq="Stol raqami"
          value={raqam}
          onChange={(e) => setRaqam(e.target.value)}
          type="number"
          inputMode="numeric"
          autoFocus
        />
        <Maydon
          yorliq="Sig'imi (kishi)"
          value={sigim}
          onChange={(e) => setSigim(e.target.value)}
          type="number"
          inputMode="numeric"
        />
      </div>
      <Tanlov
        yorliq="Joylashuvi"
        value={joylashuv}
        onChange={(e) => setJoylashuv(e.target.value)}
      >
        {JOYLASHUVLAR.map((j) => (
          <option key={j}>{j}</option>
        ))}
      </Tanlov>
      <Tugma
        toliq
        olcham="lg"
        yuklanmoqda={ishlamoqda}
        onClick={() =>
          onYuborildi({
            raqam: Number(raqam) || keyingiRaqam,
            sigim: Number(sigim) || 4,
            joylashuv,
          })
        }
      >
        <Plus className="h-5 w-5" />
        {mavjud ? "Saqlash" : "Stolni qo'shish"}
      </Tugma>

      {onOchirish &&
        (ochirishSoraldi ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5">
            <p className="text-sm font-semibold text-rose-800">
              {mavjud?.raqam}-stol o&apos;chirilsinmi?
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
            Stolni o&apos;chirish
          </button>
        ))}
    </div>
  );
}
