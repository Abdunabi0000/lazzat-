import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import KirishForma from "./forma";

export const metadata = { title: "Kirish" };

export default async function KirishSahifa({
  searchParams,
}: {
  searchParams: Promise<{ keyin?: string }>;
}) {
  const { keyin } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col bg-krem-100">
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

      <div className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center" data-aos="fade-up">
            <span className="text-xs font-bold tracking-[0.2em] text-zar-600 uppercase">
              Xodimlar uchun
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-kumir-950">
              Tizimga kirish
            </h1>
          </div>

          <div
            className="rounded-3xl border border-kumir-100 bg-white p-6 shadow-[0_24px_48px_-28px_rgba(28,25,22,0.28)]"
            data-aos="fade-up"
            data-aos-delay="80"
          >
            <KirishForma keyin={keyin} />
          </div>

          {process.env.NODE_ENV !== "production" && (
          <div
            className="mt-5 rounded-2xl border border-kumir-100 bg-white/60 p-4 text-xs text-kumir-500"
            data-aos="fade-up"
            data-aos-delay="140"
          >
            <p className="mb-2 font-bold text-kumir-700">Demo hisoblar</p>
            <div className="space-y-1 font-mono">
              <p>
                Egasi: <span className="font-bold text-zar-700">egasi</span> /
                lazzat123
              </p>
              <p>
                Ofitsiant:{" "}
                <span className="font-bold text-zar-700">dilnoza</span> /
                lazzat123
              </p>
            </div>
          </div>
          )}
        </div>
      </div>
    </main>
  );
}
