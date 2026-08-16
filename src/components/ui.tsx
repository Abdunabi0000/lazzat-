"use client";

import { cn, type BuyurtmaStatus } from "@/lib/utils";
import {
  X,
  Sparkles,
  Flame,
  CheckCircle2,
  UtensilsCrossed,
  Wallet,
  XCircle,
} from "lucide-react";
import { useEffect, type ReactNode } from "react";

// ─────────────────────────────────────────────────────────────
// Buyurtma statusi belgisi
// ─────────────────────────────────────────────────────────────
const STATUS_IKON: Record<
  BuyurtmaStatus,
  React.ComponentType<{ className?: string }>
> = {
  yangi: Sparkles,
  tayyorlanmoqda: Flame,
  tayyor: CheckCircle2,
  yetkazildi: UtensilsCrossed,
  yakunlangan: Wallet,
  bekor: XCircle,
};

export function StatusIkon({
  status,
  className,
}: {
  status: BuyurtmaStatus;
  className?: string;
}) {
  const I = STATUS_IKON[status] ?? Sparkles;
  return <I className={cn("h-3.5 w-3.5", className)} />;
}

// ─────────────────────────────────────────────────────────────
// Tugma
// ─────────────────────────────────────────────────────────────
type TugmaProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "asosiy" | "ikkilamchi" | "shaffof" | "xavfli" | "yashil";
  olcham?: "sm" | "md" | "lg";
  toliq?: boolean;
  yuklanmoqda?: boolean;
};

export function Tugma({
  variant = "asosiy",
  olcham = "md",
  toliq,
  yuklanmoqda,
  className,
  children,
  disabled,
  ...props
}: TugmaProps) {
  const variantlar = {
    asosiy:
      "bg-kumir-900 text-white hover:bg-kumir-800 active:bg-kumir-950 shadow-sm",
    ikkilamchi:
      "bg-white text-kumir-800 border border-kumir-200 hover:bg-kumir-50 active:bg-kumir-100",
    shaffof: "text-kumir-600 hover:bg-kumir-100 active:bg-kumir-200",
    xavfli: "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm",
    yashil:
      "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 shadow-sm",
  };
  const olchamlar = {
    sm: "h-9 px-3 text-sm rounded-lg gap-1.5",
    md: "h-11 px-4 text-[15px] rounded-xl gap-2",
    lg: "h-14 px-6 text-base rounded-xl gap-2.5",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-150",
        "disabled:opacity-45 disabled:pointer-events-none select-none",
        "active:scale-[0.98]",
        variantlar[variant],
        olchamlar[olcham],
        toliq && "w-full",
        className,
      )}
      disabled={disabled || yuklanmoqda}
      {...props}
    >
      {yuklanmoqda && (
        <span className="aylanuvchi h-4 w-4 rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// Belgi (badge)
// ─────────────────────────────────────────────────────────────
export function Belgi({
  children,
  className,
  nuqta,
}: {
  children: ReactNode;
  className?: string;
  nuqta?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        className,
      )}
    >
      {nuqta && <span className={cn("h-1.5 w-1.5 rounded-full", nuqta)} />}
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────
// Maydon (input)
// ─────────────────────────────────────────────────────────────
export function Maydon({
  yorliq,
  xato,
  yordam,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  yorliq?: string;
  xato?: string;
  yordam?: string;
}) {
  return (
    <label className="block">
      {yorliq && (
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          {yorliq}
        </span>
      )}
      <input
        className={cn(
          "w-full rounded-xl border bg-white px-4 text-[15px] text-kumir-900 h-12",
          "placeholder:text-kumir-300 transition-colors",
          "focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none",
          xato ? "border-rose-300 bg-rose-50/40" : "border-kumir-200",
          className,
        )}
        {...props}
      />
      {xato && <span className="mt-1.5 block text-xs font-medium text-rose-600">{xato}</span>}
      {!xato && yordam && (
        <span className="mt-1.5 block text-xs text-kumir-400">{yordam}</span>
      )}
    </label>
  );
}

export function Tanlov({
  yorliq,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { yorliq?: string }) {
  return (
    <label className="block">
      {yorliq && (
        <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
          {yorliq}
        </span>
      )}
      <select
        className={cn(
          "h-12 w-full rounded-xl border border-kumir-200 bg-white px-3 text-[15px] text-kumir-900",
          "focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

// ─────────────────────────────────────────────────────────────
// Modal — mobil-first (pastdan chiqadi)
// ─────────────────────────────────────────────────────────────
export function Modal({
  ochiq,
  yopish,
  sarlavha,
  tavsif,
  children,
  keng,
}: {
  ochiq: boolean;
  yopish: () => void;
  sarlavha: string;
  tavsif?: string;
  children: ReactNode;
  keng?: boolean;
}) {
  useEffect(() => {
    if (!ochiq) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && yopish();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [ochiq, yopish]);

  if (!ochiq) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-kumir-950/45 backdrop-blur-[2px]"
        onClick={yopish}
      />
      <div
        className={cn(
          "anim-kirish relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden bg-white",
          "rounded-t-2xl sm:rounded-2xl shadow-2xl",
          keng ? "sm:max-w-2xl" : "sm:max-w-md",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-kumir-100 px-5 py-4">
          <div>
            <h3 className="text-lg font-bold text-kumir-900">{sarlavha}</h3>
            {tavsif && <p className="mt-0.5 text-sm text-kumir-500">{tavsif}</p>}
          </div>
          <button
            onClick={yopish}
            aria-label="Yopish"
            className="-mr-1 rounded-lg p-2 text-kumir-400 transition-colors hover:bg-kumir-100 hover:text-kumir-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Bo'sh holat
// ─────────────────────────────────────────────────────────────
export function BoshHolat({
  belgi,
  sarlavha,
  tavsif,
  children,
}: {
  belgi?: ReactNode;
  sarlavha: string;
  tavsif?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-kumir-200 bg-white/60 px-6 py-14 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-kumir-100 text-kumir-400">
        {belgi ?? <UtensilsCrossed className="h-6 w-6" />}
      </div>
      <p className="font-semibold text-kumir-800">{sarlavha}</p>
      {tavsif && <p className="mt-1 max-w-sm text-sm text-kumir-500">{tavsif}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Sarlavha bloki
// ─────────────────────────────────────────────────────────────
export function Sarlavha({
  matn,
  tavsif,
  ong,
}: {
  matn: string;
  tavsif?: string;
  ong?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-kumir-900 sm:text-[28px]">
          {matn}
        </h1>
        {tavsif && <p className="mt-1 text-sm text-kumir-500">{tavsif}</p>}
      </div>
      {ong}
    </div>
  );
}
