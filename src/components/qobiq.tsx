"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  UtensilsCrossed,
  Users,
  LogOut,
  Menu as MenuIcon,
  X,
  ClipboardList,
  Grid3x3,
  ListOrdered,
  CalendarCheck,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { chiqishAction } from "@/app/kirish/actions";

export type Havola = { yol: string; matn: string; icon: string; belgi?: number };

const IKONKALAR: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  hisobot: BarChart3,
  ombor: Package,
  menyu: UtensilsCrossed,
  xodimlar: Users,
  buyurtma: ClipboardList,
  stollar: Grid3x3,
  navbat: ListOrdered,
  bandlov: CalendarCheck,
  sozlama: Settings,
};

// ─────────────────────────────────────────────────────────────
// Egasi uchun: chap panel (desktop) + yuqori panel (mobil)
// ─────────────────────────────────────────────────────────────
export function EgasiQobiq({
  havolalar,
  ism,
  children,
}: {
  havolalar: Havola[];
  ism: string;
  children: ReactNode;
}) {
  const yol = usePathname();
  const [ochiq, setOchiq] = useState(false);

  const Royxat = ({ onClick }: { onClick?: () => void }) => (
    <nav className="space-y-1">
      {havolalar.map((h) => {
        const Icon = IKONKALAR[h.icon] ?? LayoutDashboard;
        const faol = yol === h.yol || yol.startsWith(h.yol + "/");
        return (
          <Link
            key={h.yol}
            href={h.yol}
            onClick={onClick}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-semibold transition-all",
              faol
                ? "bg-zar-400 text-kumir-950 shadow-sm"
                : "text-kumir-300 hover:bg-white/8 hover:text-white",
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span className="flex-1">{h.matn}</span>
            {!!h.belgi && (
              <span
                className={cn(
                  "raqam grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold",
                  faol ? "bg-kumir-950/15 text-kumir-950" : "bg-rose-500 text-white",
                )}
              >
                {h.belgi}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop panel */}
      <aside className="naqsh sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-white/5 bg-kumir-950 p-4 lg:flex">
        <Link href="/boshqaruv" className="mb-7 flex items-center gap-2.5 px-2 pt-2">
          <Logo className="h-9 w-9" ichki="h-5 w-5" />

          <div>
            <p className="leading-tight font-bold text-white">Lazzat</p>
            <p className="text-[11px] leading-tight text-kumir-500">
              Boshqaruv paneli
            </p>
          </div>
        </Link>

        <Royxat />

        <div className="mt-auto border-t border-white/8 pt-4">
          <div className="mb-2 px-3">
            <p className="truncate text-sm font-semibold text-white">{ism}</p>
            <p className="text-xs text-kumir-500">Egasi</p>
          </div>
          <form action={chiqishAction}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-kumir-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300">
              <LogOut className="h-4 w-4" />
              Chiqish
            </button>
          </form>
        </div>
      </aside>

      {/* Mobil yuqori panel */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/5 bg-kumir-950 px-4 lg:hidden">
        <Link href="/boshqaruv" className="flex items-center gap-2">
          <Logo className="h-9 w-9" ichki="h-5 w-5" />

          <span className="font-bold text-white">Lazzat</span>
        </Link>
        <button
          onClick={() => setOchiq(true)}
          className="rounded-lg p-2 text-kumir-300 hover:bg-white/10"
          aria-label="Menyu"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
      </header>

      {ochiq && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-kumir-950/60"
            onClick={() => setOchiq(false)}
          />
          <div className="naqsh anim-kirish absolute top-0 right-0 flex h-full w-72 flex-col bg-kumir-950 p-4">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-bold text-white">{ism}</span>
              <button
                onClick={() => setOchiq(false)}
                className="rounded-lg p-2 text-kumir-400 hover:bg-white/10"
                aria-label="Yopish"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Royxat onClick={() => setOchiq(false)} />
            <form action={chiqishAction} className="mt-auto">
              <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-rose-300 hover:bg-rose-500/10">
                <LogOut className="h-4 w-4" />
                Chiqish
              </button>
            </form>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 pb-10">{children}</main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Xodim uchun: pastki panel (telefon/planshet)
// ─────────────────────────────────────────────────────────────
export function XodimQobiq({
  havolalar,
  ism,
  children,
}: {
  havolalar: Havola[];
  ism: string;
  children: ReactNode;
}) {
  const yol = usePathname();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between border-b border-kumir-800 bg-kumir-950 px-4">
        <div className="flex items-center gap-2.5">
          <Logo className="h-9 w-9" ichki="h-5 w-5" />

          <div className="leading-tight">
            <p className="text-sm font-bold text-white">{ism}</p>
            <p className="text-[11px] text-kumir-500">Ofitsiant</p>
          </div>
        </div>
        <form action={chiqishAction}>
          <button
            className="rounded-lg p-2 text-kumir-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            aria-label="Chiqish"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </form>
      </header>

      <main className="flex-1 pb-24">{children}</main>

      <nav className="xavfsiz-past fixed inset-x-0 bottom-0 z-40 border-t border-kumir-200 bg-white/95 pt-2 backdrop-blur">
        <div className="mx-auto flex max-w-lg">
          {havolalar.map((h) => {
            const Icon = IKONKALAR[h.icon] ?? ClipboardList;
            const faol = yol === h.yol || yol.startsWith(h.yol + "/");
            return (
              <Link
                key={h.yol}
                href={h.yol}
                className={cn(
                  "relative flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition-colors",
                  faol ? "text-kumir-900" : "text-kumir-400",
                )}
              >
                <span className="relative">
                  <Icon className="h-6 w-6" />
                  {!!h.belgi && (
                    <span className="raqam absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {h.belgi}
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-semibold">{h.matn}</span>
                {faol && (
                  <span className="absolute -top-2 h-1 w-8 rounded-full bg-zar-400" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
