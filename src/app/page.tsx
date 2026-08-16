import Link from "next/link";
import { db } from "@/db";
import { menuItems, queue, tables, settings as settingsTable } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { som } from "@/lib/utils";
import {
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  Users,
  CalendarCheck,
  ChefHat,
  Ticket,
  Instagram,
  Send,
  UtensilsCrossed,
} from "lucide-react";
import { HeroKarusel, TaomKarusel, type Slayd } from "@/components/karusel";
import { Plita } from "@/components/plita";
import { Logo } from "@/components/logo";
import { kategoriyaBelgisi } from "@/components/belgilar";

export const dynamic = "force-dynamic";

export default async function Bosh() {
  const [sozlama] = await db.select().from(settingsTable).limit(1);
  const taomlar = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.mavjud, true));
  const kutayotganlar = await db
    .select()
    .from(queue)
    .where(eq(queue.holat, "kutilmoqda"));
  const boshStollar = await db
    .select()
    .from(tables)
    .where(eq(tables.status, "bosh"));
  const bandStollar = await db
    .select()
    .from(tables)
    .where(inArray(tables.status, ["band", "tolov_kutilmoqda"]));

  const nomi = sozlama?.nomi ?? "Lazzat";
  const shior = sozlama?.shior ?? "Uyingizdagidek mazza";
  const jamiStol = boshStollar.length + bandStollar.length;

  // Kategoriyalar (katalog uchun)
  const kategoriyalar = [...new Set(taomlar.map((t) => t.kategoriya))].map(
    (k) => {
      const ichida = taomlar.filter((t) => t.kategoriya === k);
      return {
        nomi: k,
        soni: ichida.length,
        belgi: ichida[0]?.belgi ?? kategoriyaBelgisi(k),
        rasmUrl: ichida.find((t) => t.rasmUrl)?.rasmUrl ?? null,
        engArzon: Math.min(...ichida.map((t) => t.narxi)),
      };
    },
  );

  const tavsiya = [...taomlar].sort((a, b) => b.narxi - a.narxi).slice(0, 8);
  const kutish = Math.max(5, kutayotganlar.length * 12);

  const slaydlar: Slayd[] = [
    {
      sarlavha: `${shior}.\nNavbatsiz.`,
      matn: "Telefon qilib ovora bo'lmang — bir daqiqada onlayn navbatga yoziling. O'rningiz tayyor bo'lganda xabar beramiz.",
      tugma: "Navbatga yozilish",
      yol: "/navbat",
      belgi: "shorva",
      gradient: "from-[#F6E3C5] via-[#EFCB98] to-[#E3B072]",
    },
    {
      sarlavha: "Tandirdan\nyangi uzilgan non",
      matn: "Har kuni ertalab tandir yoqiladi. Issiq non, sovuq ayron va cho'g'da pishgan kabob — kunning eng to'g'ri boshlanishi.",
      tugma: "Menyuni ko'rish",
      yol: "#menyu",
      belgi: "non",
      gradient: "from-[#F4E8D2] via-[#E7D3AC] to-[#D6B981]",
    },
    {
      sarlavha: "Katta davra?\nStolni oldindan oling",
      matn: "To'y, tug'ilgan kun yoki oddiy oilaviy kechlik — kelishingizdan oldin joyingizni ajratib qo'yamiz.",
      tugma: "Stol band qilish",
      yol: "/band-qilish",
      belgi: "qozon",
      gradient: "from-[#F0DCC8] via-[#E2BFA0] to-[#CE9E77]",
    },
  ];

  return (
    <main className="min-h-dvh bg-krem-100">
      {/* ── Yuqori panel ─────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-kumir-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />

            <span className="text-xl font-bold tracking-tight text-kumir-950">
              {nomi}
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {[
              { matn: "Katalog", yol: "#katalog" },
              { matn: "Menyu", yol: "#menyu" },
              { matn: "Qanday ishlaydi", yol: "#qadamlar" },
              { matn: "Aloqa", yol: "#aloqa" },
            ].map((h) => (
              <a
                key={h.yol}
                href={h.yol}
                className="rounded-full px-4 py-2 text-sm font-semibold text-kumir-600 transition-colors hover:bg-krem-200 hover:text-kumir-950"
              >
                {h.matn}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${sozlama?.telefon?.replace(/\s/g, "")}`}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-kumir-900 sm:flex"
            >
              <Phone className="h-4 w-4 text-zar-600" />
              {sozlama?.telefon}
            </a>
            <Link
              href="/navbat"
              className="rounded-full bg-kumir-950 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-kumir-800"
            >
              Navbatga
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero karusel ─────────────────────────────────────── */}
      <section>
        <HeroKarusel slaydlar={slaydlar} />
      </section>

      {/* ── Jonli holat ──────────────────────────────────────── */}
      <section className="mx-auto -mt-10 max-w-6xl px-5" data-aos="fade-up">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-kumir-100 bg-white p-4 shadow-[0_24px_48px_-24px_rgba(28,25,22,0.25)] sm:grid-cols-4 sm:gap-4 sm:p-6">
          <JonliKarta
            qiymat={String(boshStollar.length)}
            yorliq="Bo'sh stol"
            nuqta="bg-emerald-500"
          />
          <JonliKarta
            qiymat={String(kutayotganlar.length)}
            yorliq="Navbatda"
            nuqta="bg-zar-500"
          />
          <JonliKarta
            qiymat={`~${kutish} daq`}
            yorliq="Kutish vaqti"
            nuqta="bg-sky-500"
          />
          <JonliKarta
            qiymat={String(taomlar.length)}
            yorliq="Taom menyuda"
            nuqta="bg-violet-500"
          />
        </div>
      </section>

      {/* ── Katalog ──────────────────────────────────────────── */}
      <section id="katalog" className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="mb-10 text-center" data-aos="fade-up">
          <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
            Katalog
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-kumir-950 sm:text-5xl">
            Nima yeymiz bugun?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-kumir-500">
            Oshxonamizda har kuni yangi mahsulotdan tayyorlanadigan{" "}
            {taomlar.length} ta taom. Hammasi bir joyda.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {kategoriyalar.map((k, i) => (
            <a
              key={k.nomi}
              href="#menyu"
              className="kotarilish group overflow-hidden rounded-2xl border border-kumir-100 bg-white"
              data-aos="fade-up"
              data-aos-delay={i * 70}
            >
              <Plita
                belgi={k.belgi}
                kategoriya={k.nomi}
                rasmUrl={k.rasmUrl}
                className="h-32 w-full sm:h-40"
                belgiClassName="h-16 w-16 sm:h-20 sm:w-20"
              />
              <div className="p-4">
                <h3 className="leading-snug font-bold text-kumir-900">
                  {k.nomi}
                </h3>
                <p className="mt-1 text-xs text-kumir-400">
                  {k.soni} ta taom · {som(k.engArzon, false)} so&apos;mdan
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* ── Menyu karuseli ───────────────────────────────────── */}
      <section id="menyu" className="border-y border-kumir-100 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
          <div
            className="mb-10 flex flex-wrap items-end justify-between gap-4"
            data-aos="fade-up"
          >
            <div>
              <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
                Oshxonadan issiq
              </span>
              <h2 className="mt-3 text-4xl font-bold tracking-tight text-kumir-950 sm:text-5xl">
                Bugungi tavsiya
              </h2>
            </div>
            <Link
              href="/navbat"
              className="inline-flex items-center gap-2 rounded-full border border-kumir-200 px-5 py-3 text-sm font-bold text-kumir-800 transition-colors hover:bg-krem-200"
            >
              Joy band qilish
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div data-aos="fade-up" data-aos-delay="100">
            <TaomKarusel taomlar={tavsiya} />
          </div>
        </div>
      </section>

      {/* ── Qadamlar ─────────────────────────────────────────── */}
      <section id="qadamlar" className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <div className="mb-12 text-center" data-aos="fade-up">
          <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
            Qanday ishlaydi
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-kumir-950 sm:text-5xl">
            Uch qadamda
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              raqam: "01",
              icon: <Phone className="h-5 w-5" />,
              sarlavha: "Telefon raqamingizni yozing",
              matn: "Ism va necha kishi ekaningizni kiriting. Ro'yxatdan o'tish shart emas.",
            },
            {
              raqam: "02",
              icon: <Users className="h-5 w-5" />,
              sarlavha: "Navbat raqamini oling",
              matn: "Ekranda o'rningiz va taxminiy kutish vaqti ko'rinadi. Sahifa o'zi yangilanadi.",
            },
            {
              raqam: "03",
              icon: <ChefHat className="h-5 w-5" />,
              sarlavha: "Stolingizga o'ting",
              matn: "Navbatingiz kelganda holat «Chaqirildi» bo'ladi — kelib joylashasiz.",
            },
          ].map((q, i) => (
            <div
              key={q.raqam}
              className="relative overflow-hidden rounded-2xl border border-kumir-100 bg-white p-7"
              data-aos="fade-up"
              data-aos-delay={i * 120}
            >
              <span className="raqam absolute top-5 right-6 text-6xl font-bold text-kumir-950/[0.05]">
                {q.raqam}
              </span>
              <div className="grid h-12 w-12 place-items-center rounded-full bg-zar-400 text-kumir-950">
                {q.icon}
              </div>
              <h3 className="mt-5 text-lg font-bold text-kumir-950">
                {q.sarlavha}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-kumir-500">
                {q.matn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:pb-24">
        <div
          className="relative isolate overflow-hidden rounded-3xl bg-kumir-950 px-6 py-14 text-center sm:px-12 sm:py-20"
          data-aos="zoom-in"
        >
          <div className="naqsh-zar absolute inset-0 opacity-70" />
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-zar-500/25 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Bugun kechqurun bandmisiz?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-kumir-300">
              Hozir {bandStollar.length} ta stol band, {boshStollar.length} tasi
              bo&apos;sh. Kechikmasdan joyingizni oling.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href="/navbat"
                className="inline-flex h-14 items-center gap-2.5 rounded-full bg-zar-400 px-8 text-base font-bold text-kumir-950 transition-all hover:bg-zar-300 active:scale-[0.98]"
              >
                <Ticket className="h-5 w-5" />
                Navbatga yozilish
              </Link>
              <Link
                href="/band-qilish"
                className="inline-flex h-14 items-center gap-2.5 rounded-full border border-white/20 px-8 text-base font-bold text-white transition-all hover:bg-white/10 active:scale-[0.98]"
              >
                <CalendarCheck className="h-5 w-5" />
                Stol band qilish
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer id="aloqa" className="border-t border-kumir-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4">
          <div data-aos="fade-up">
            <div className="flex items-center gap-2.5">
              <Logo />
              <span className="text-xl font-bold text-kumir-950">{nomi}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-kumir-500">
              {shior}. Har kuni yangi mahsulotdan, oilaviy retsept bo&apos;yicha.
            </p>
            <div className="mt-5 flex gap-2">
              {[Instagram, Send, Phone].map((Icon, i) => (
                <span
                  key={i}
                  className="grid h-10 w-10 place-items-center rounded-full border border-kumir-200 text-kumir-500 transition-colors hover:border-kumir-900 hover:bg-kumir-950 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="80">
            <h3 className="text-sm font-bold tracking-widest text-kumir-950 uppercase">
              Aloqa
            </h3>
            <div className="mt-4 space-y-3 text-sm text-kumir-500">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zar-600" />
                {sozlama?.manzil}
              </p>
              <p className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-zar-600" />
                {sozlama?.telefon}
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-zar-600" />
                Har kuni 10:00 — 23:00
              </p>
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="160">
            <h3 className="text-sm font-bold tracking-widest text-kumir-950 uppercase">
              Sahifalar
            </h3>
            <div className="mt-4 space-y-2.5 text-sm">
              {[
                { matn: "Navbatga yozilish", yol: "/navbat" },
                { matn: "Stol band qilish", yol: "/band-qilish" },
                { matn: "Katalog", yol: "#katalog" },
                { matn: "Xodim kirishi", yol: "/kirish" },
              ].map((h) => (
                <Link
                  key={h.yol}
                  href={h.yol}
                  className="block text-kumir-500 transition-colors hover:text-kumir-950"
                >
                  {h.matn}
                </Link>
              ))}
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="240">
            <h3 className="text-sm font-bold tracking-widest text-kumir-950 uppercase">
              Zalda hozir
            </h3>
            <div className="mt-4 rounded-2xl border border-kumir-100 bg-krem-100 p-5">
              <p className="raqam text-3xl font-bold text-kumir-950">
                {bandStollar.length}
                <span className="text-base font-semibold text-kumir-400">
                  {" / "}
                  {jamiStol}
                </span>
              </p>
              <p className="mt-1 text-sm text-kumir-500">stol band</p>
              <Link
                href="/navbat"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-zar-700 hover:text-zar-600"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Joy olish
              </Link>
            </div>
          </div>
        </div>

        <div className="ajratgich" />
        <div className="px-5 py-6 text-center text-xs text-kumir-400">
          © {new Date().getFullYear()} {nomi}. Barcha huquqlar himoyalangan.
        </div>
      </footer>
    </main>
  );
}

function JonliKarta({
  qiymat,
  yorliq,
  nuqta,
}: {
  qiymat: string;
  yorliq: string;
  nuqta: string;
}) {
  return (
    <div className="rounded-2xl bg-krem-100 p-4 text-center sm:p-5">
      <div className="flex items-center justify-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${nuqta}`} />
        <span className="text-[10px] font-bold tracking-[0.15em] text-kumir-400 uppercase sm:text-[11px]">
          {yorliq}
        </span>
      </div>
      <p className="raqam mt-1.5 text-2xl font-bold text-kumir-950 sm:text-3xl">
        {qiymat}
      </p>
    </div>
  );
}
