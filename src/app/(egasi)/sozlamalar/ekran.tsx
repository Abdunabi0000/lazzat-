"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Save, Store, Clock, Share2, Timer } from "lucide-react";
import type { Settings } from "@/db/schema";
import { Maydon, Sarlavha, Tugma } from "@/components/ui";
import { sozlamaSaqlash } from "../actions";

export default function SozlamalarEkran({
  sozlama,
}: {
  sozlama: Omit<Settings, "id"> & { id: number };
}) {
  const router = useRouter();
  const [v, setV] = useState({
    nomi: sozlama.nomi,
    shior: sozlama.shior ?? "",
    manzil: sozlama.manzil ?? "",
    telefon: sozlama.telefon ?? "",
    ishBoshlanish: sozlama.ishBoshlanish,
    ishTugash: sozlama.ishTugash,
    instagram: sozlama.instagram ?? "",
    telegram: sozlama.telegram ?? "",
    navbatKutishDaqiqa: String(sozlama.navbatKutishDaqiqa),
    ortachaStolDaqiqa: String(sozlama.ortachaStolDaqiqa),
  });
  const [ishlamoqda, setIshlamoqda] = useState(false);
  const [xabar, setXabar] = useState<string | null>(null);

  const yangila = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((oldi) => ({ ...oldi, [k]: e.target.value }));

  async function saqla() {
    setIshlamoqda(true);
    const n = await sozlamaSaqlash({
      ...v,
      navbatKutishDaqiqa: Number(v.navbatKutishDaqiqa) || 15,
      ortachaStolDaqiqa: Number(v.ortachaStolDaqiqa) || 45,
    });
    setIshlamoqda(false);
    setXabar(n.ok ? "Sozlamalar saqlandi" : n.xato);
    if (n.ok) router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <Sarlavha
        matn="Sozlamalar"
        tavsif="Saytda va cheklarda ko'rinadigan ma'lumotlar"
      />

      <div className="space-y-5">
        <Bolim
          icon={<Store className="h-4 w-4" />}
          sarlavha="Restoran"
          tavsif="Bosh sahifa va chekda shu ma'lumotlar chiqadi"
        >
          <Maydon
            yorliq="Restoran nomi"
            value={v.nomi}
            onChange={yangila("nomi")}
            placeholder="Lazzat"
          />
          <Maydon
            yorliq="Shior"
            value={v.shior}
            onChange={yangila("shior")}
            placeholder="Uyingizdagidek mazza"
            yordam="Bosh sahifadagi katta sarlavhada ishlatiladi"
          />
          <Maydon
            yorliq="Manzil"
            value={v.manzil}
            onChange={yangila("manzil")}
            placeholder="Toshkent sh., ..."
          />
          <Maydon
            yorliq="Telefon"
            value={v.telefon}
            onChange={yangila("telefon")}
            placeholder="+998 90 123 45 67"
          />
        </Bolim>

        <Bolim
          icon={<Clock className="h-4 w-4" />}
          sarlavha="Ish vaqti"
          tavsif="Saytda ko'rsatiladi"
        >
          <div className="grid grid-cols-2 gap-3">
            <Maydon
              yorliq="Ochilish"
              type="time"
              value={v.ishBoshlanish}
              onChange={yangila("ishBoshlanish")}
            />
            <Maydon
              yorliq="Yopilish"
              type="time"
              value={v.ishTugash}
              onChange={yangila("ishTugash")}
            />
          </div>
        </Bolim>

        <Bolim
          icon={<Timer className="h-4 w-4" />}
          sarlavha="Navbat qoidalari"
          tavsif="Bu raqamlar navbat vaqtini hisoblashda ishlatiladi"
        >
          <Maydon
            yorliq="Chaqirilgandan keyin necha daqiqa kutiladi"
            type="number"
            inputMode="numeric"
            value={v.navbatKutishDaqiqa}
            onChange={yangila("navbatKutishDaqiqa")}
            yordam="Shu vaqt ichida kelmasa, mijoz avtomatik «kelmadi» bo'ladi va stol bo'shaydi"
          />
          <Maydon
            yorliq="Bitta stol o'rtacha necha daqiqa band bo'ladi"
            type="number"
            inputMode="numeric"
            value={v.ortachaStolDaqiqa}
            onChange={yangila("ortachaStolDaqiqa")}
            yordam="Mijozga ko'rsatiladigan taxminiy kutish vaqti shundan hisoblanadi"
          />
        </Bolim>

        <Bolim
          icon={<Share2 className="h-4 w-4" />}
          sarlavha="Ijtimoiy tarmoqlar"
          tavsif="Faqat foydalanuvchi nomi, @ belgisisiz"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Maydon
              yorliq="Instagram"
              value={v.instagram}
              onChange={yangila("instagram")}
              placeholder="lazzat_restoran"
            />
            <Maydon
              yorliq="Telegram"
              value={v.telegram}
              onChange={yangila("telegram")}
              placeholder="lazzat_restoran"
            />
          </div>
        </Bolim>

        <Tugma toliq olcham="lg" onClick={saqla} yuklanmoqda={ishlamoqda}>
          <Save className="h-5 w-5" />
          Sozlamalarni saqlash
        </Tugma>
      </div>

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

function Bolim({
  icon,
  sarlavha,
  tavsif,
  children,
}: {
  icon: React.ReactNode;
  sarlavha: string;
  tavsif?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="karta p-5">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-kumir-900 text-zar-300">
          {icon}
        </span>
        <div>
          <h2 className="font-bold text-kumir-900">{sarlavha}</h2>
          {tavsif && <p className="mt-0.5 text-sm text-kumir-500">{tavsif}</p>}
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
