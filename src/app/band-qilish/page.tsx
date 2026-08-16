import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import BandForma from "./forma";

export const metadata = { title: "Stol band qilish" };

export default function BandQilish() {
  const bugun = new Date().toISOString().slice(0, 10);

  return (
    <main className="min-h-dvh bg-krem-100">
      <header className="border-b border-kumir-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-kumir-500 transition-colors hover:text-kumir-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Bosh sahifa
          </Link>
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-lg font-bold text-kumir-950">Lazzat</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-md px-5 py-10">
        <div className="mb-8 text-center" data-aos="fade-up">
          <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
            Oldindan buyurtma
          </span>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-kumir-950">
            Stol band qilish
          </h1>
          <p className="mt-3 text-kumir-500">
            Kelishingizdan oldin joy ajratib qo&apos;yamiz
          </p>
        </div>

        <div
          className="rounded-3xl border border-kumir-100 bg-white p-6 shadow-[0_24px_48px_-28px_rgba(28,25,22,0.28)]"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <BandForma bugun={bugun} />
        </div>

        <p
          className="mt-6 text-center text-xs leading-relaxed text-kumir-400"
          data-aos="fade-up"
          data-aos-delay="160"
        >
          Tasdiqlash uchun ofitsiantimiz qo&apos;ng&apos;iroq qiladi.
          <br />
          Hozir kelmoqchi bo&apos;lsangiz —{" "}
          <Link href="/navbat" className="font-semibold text-zar-700 underline">
            navbatga yoziling
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
