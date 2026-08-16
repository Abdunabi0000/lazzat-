"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Minus, Plus, Ticket } from "lucide-react";
import { Maydon, Tugma } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function NavbatForma() {
  const router = useRouter();
  const [ism, setIsm] = useState("");
  const [telefon, setTelefon] = useState("");
  const [odamSoni, setOdamSoni] = useState(2);
  const [xato, setXato] = useState<string | null>(null);
  const [yuborilmoqda, setYuborilmoqda] = useState(false);

  async function yubor(e: React.FormEvent) {
    e.preventDefault();
    setXato(null);
    setYuborilmoqda(true);
    try {
      const r = await fetch("/api/navbat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ism, telefon, odamSoni }),
      });
      const javob = await r.json();
      if (!r.ok || !javob.ok) {
        setXato(javob.xato || "Xatolik yuz berdi, qaytadan urinib ko'ring");
        setYuborilmoqda(false);
        return;
      }
      router.push(`/navbat/${javob.kod}`);
    } catch {
      setXato("Internet bilan aloqa yo'q. Qaytadan urinib ko'ring.");
      setYuborilmoqda(false);
    }
  }

  return (
    <form onSubmit={yubor} className="space-y-4">
      <Maydon
        yorliq="Ismingiz"
        value={ism}
        onChange={(e) => setIsm(e.target.value)}
        placeholder="Masalan: Jasur"
        autoFocus
        required
      />

      <Maydon
        yorliq="Telefon raqam"
        value={telefon}
        onChange={(e) => setTelefon(e.target.value)}
        type="tel"
        inputMode="tel"
        placeholder="90 123 45 67"
        yordam="Navbatingiz kelganda shu raqamga qo'ng'iroq qilamiz"
        required
      />

      <div>
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          Necha kishisiz?
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOdamSoni((n) => Math.max(1, n - 1))}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-kumir-200 text-kumir-600 transition-transform active:scale-95"
            aria-label="Kamaytirish"
          >
            <Minus className="h-5 w-5" />
          </button>
          <div className="raqam flex h-12 flex-1 items-center justify-center rounded-xl border border-kumir-200 bg-kumir-50 text-xl font-bold text-kumir-900">
            {odamSoni}
          </div>
          <button
            type="button"
            onClick={() => setOdamSoni((n) => Math.min(20, n + 1))}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-kumir-200 text-kumir-600 transition-transform active:scale-95"
            aria-label="Ko'paytirish"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-2 flex gap-2">
          {[2, 4, 6, 8].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setOdamSoni(n)}
              className={cn(
                "flex-1 rounded-lg border py-2 text-sm font-semibold transition-colors",
                odamSoni === n
                  ? "border-kumir-900 bg-kumir-900 text-white"
                  : "border-kumir-200 text-kumir-600",
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {xato && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {xato}
        </div>
      )}

      <Tugma type="submit" olcham="lg" toliq yuklanmoqda={yuborilmoqda}>
        {!yuborilmoqda && <Ticket className="h-5 w-5" />}
        {yuborilmoqda ? "Yozilmoqda..." : "Navbat raqamini olish"}
      </Tugma>
    </form>
  );
}
