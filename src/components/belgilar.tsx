import { cn } from "@/lib/utils";

/**
 * Taom belgilari — emoji o'rniga qo'lda chizilgan SVG.
 * Ikki rangli: `fill` iliq fon, `stroke` esa currentColor (qorong'i chiziq).
 */

type SvgProps = { className?: string };

const S = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("h-full w-full", className)}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const F = "var(--belgi-fon, #F2DDBB)";
const F2 = "var(--belgi-fon-2, #E3B77E)";

// ── Osh / palov ───────────────────────────────────────────────
export const OshBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M11 25h26c0 7.2-5.8 13-13 13s-13-5.8-13-13Z" fill={F} />
    <path
      d="M15.5 25c.8-5 4.4-8 8.5-8s7.7 3 8.5 8"
      fill={F2}
    />
    <path d="M9 25h30" />
    <circle cx="19.5" cy="21.5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="27" cy="20.5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="23.5" cy="23.5" r="1.2" fill="currentColor" stroke="none" />
    <path d="M24 17v-4M20 13.5l1.5 2M28 13.5l-1.5 2" />
  </S>
);

// ── Qozon kabob ───────────────────────────────────────────────
export const QozonBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M10 20h28v8a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12v-8Z" fill={F} />
    <path d="M7 20h34" />
    <path d="M10 24H7a3 3 0 0 0 0 6h3M38 24h3a3 3 0 0 1 0 6h-3" />
    <path d="M16 16c0-2 2-2 2-4M24 15c0-2 2-2 2-4M32 16c0-2 2-2 2-4" />
    <ellipse cx="24" cy="30" rx="7" ry="4" fill={F2} />
  </S>
);

// ── Lag'mon (lagan + tugma) ───────────────────────────────────
export const LagmonBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M8 24h32c0 8.8-7.2 16-16 16S8 32.8 8 24Z" fill={F} />
    <path d="M6 24h36" />
    <path
      d="M14 24c2-3 4-3 6 0s4 3 6 0 4-3 6 0"
      stroke="currentColor"
      fill="none"
    />
    <path d="M18 19c0-2.5 1.5-3 1.5-5.5M24 18c0-2.5 1.5-3 1.5-5.5M30 19c0-2.5 1.5-3 1.5-5.5" />
    <path d="M20 31h8" stroke={F2} strokeWidth={3} />
  </S>
);

// ── Manti ─────────────────────────────────────────────────────
export const MantiBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M8 34c0-6 7-11 16-11s16 5 16 11" fill={F} />
    <path d="M6 34h36" />
    <path d="M14 24c1.6-4 4.6-6 10-6s8.4 2 10 6" fill={F2} />
    <path d="M18 23c1.5-2 3-3 6-3s4.5 1 6 3" />
    <path d="M24 17v-3" />
    <path d="M10 38h28" />
  </S>
);

// ── Shashlik ──────────────────────────────────────────────────
export const ShashlikBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M9 12 39 36" strokeWidth={2.2} />
    <rect x="12" y="13" width="9" height="9" rx="2.4" fill={F} transform="rotate(39 16.5 17.5)" />
    <rect x="20" y="19" width="9" height="9" rx="2.4" fill={F2} transform="rotate(39 24.5 23.5)" />
    <rect x="28" y="25" width="9" height="9" rx="2.4" fill={F} transform="rotate(39 32.5 29.5)" />
    <path d="M6 9.5 9.5 12" />
  </S>
);

// ── Tovuq (son) ───────────────────────────────────────────────
export const TovuqBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path
      d="M32 10c5 0 8 3.5 8 8 0 5-4.5 8-8.5 8.5-2.5.3-4 1.3-5.5 3.2"
      fill={F}
    />
    <path
      d="M30.5 9c5.6 0 9.5 3.8 9.5 9s-4.6 8.8-9 9.4c-2.3.3-3.4 1.1-4.8 2.9l-4.6-4.6c1.7-1.5 2.4-2.6 2.7-4.9C24.9 16 26.4 9 30.5 9Z"
      fill={F}
    />
    <path d="m21.8 25.6-9.3 9.3" />
    <circle cx="11" cy="37" r="3.4" fill={F2} />
    <circle cx="14.6" cy="33.4" r="3.4" fill={F2} />
  </S>
);

// ── Sho'rva ───────────────────────────────────────────────────
export const ShorvaBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M9 25h26c0 7.2-5.8 13-13 13S9 32.2 9 25Z" fill={F} />
    <path d="M7 25h30" />
    <path d="M35 27h3.5a3 3 0 0 1 0 6H34" />
    <path d="M17 19c0-2.5 1.6-3 1.6-5.5M23 18c0-2.5 1.6-3 1.6-5.5M29 19c0-2.5 1.6-3 1.6-5.5" />
    <circle cx="18" cy="29" r="1.6" fill={F2} stroke="none" />
    <circle cx="25" cy="31" r="1.6" fill={F2} stroke="none" />
  </S>
);

// ── Salat ─────────────────────────────────────────────────────
export const SalatBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M9 26h30c0 7.7-6.7 14-15 14S9 33.7 9 26Z" fill={F} />
    <path d="M7 26h34" />
    <path d="M15 25c-1-4 1.5-8 5-8.5" fill={F2} />
    <circle cx="21" cy="20" r="4" fill={F2} />
    <circle cx="29" cy="21.5" r="3.4" fill={F} />
    <path d="M24 16c0-3 2-5 5-5.5" />
  </S>
);

// ── Non ───────────────────────────────────────────────────────
export const NonBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <circle cx="24" cy="24" r="15" fill={F} />
    <circle cx="24" cy="24" r="7.5" fill={F2} />
    <circle cx="24" cy="24" r="1.6" fill="currentColor" stroke="none" />
    <path d="M24 16.5v2M24 29.5v2M16.5 24h2M29.5 24h2" />
    <path d="m18.7 18.7 1.4 1.4M27.9 27.9l1.4 1.4M29.3 18.7l-1.4 1.4M20.1 27.9l-1.4 1.4" />
  </S>
);

// ── Choy (choynak) ────────────────────────────────────────────
export const ChoyBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M12 22h20v8a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8v-8Z" fill={F} />
    <path d="M32 25h4a4 4 0 0 1 0 8h-4" />
    <path d="M10 22h24" />
    <path d="M17 22c0-4 3-6 7-6s7 2 7 6" fill={F2} />
    <path d="M24 16v-2" />
    <path d="M19 11c0-2 1.5-2.5 1.5-4M27 11c0-2 1.5-2.5 1.5-4" />
  </S>
);

// ── Gazli ichimlik ────────────────────────────────────────────
export const GazliBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M15 18h18l-2 20a3 3 0 0 1-3 2.6h-8A3 3 0 0 1 17 38L15 18Z" fill={F} />
    <path d="M13 18h22" />
    <path d="M16 26h16" stroke={F2} strokeWidth={3} />
    <path d="m28 18 4-11" />
    <circle cx="22" cy="31" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="27" cy="34" r="1.2" fill="currentColor" stroke="none" />
  </S>
);

// ── Ayron / sut ───────────────────────────────────────────────
export const AyronBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M14 12h20l-2.5 26a4 4 0 0 1-4 3.6h-7A4 4 0 0 1 16.5 38L14 12Z" fill={F} />
    <path d="M15 22h18" strokeWidth={2.6} stroke={F2} />
    <path d="M14 12h20" />
    <path d="M20 30h8" />
  </S>
);

// ── Suv ───────────────────────────────────────────────────────
export const SuvBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M18 16h12v22a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V16Z" fill={F} />
    <path d="M18 27h12" stroke={F2} strokeWidth={3} />
    <path d="M21 16v-5h6v5" />
    <path d="M22 6h4v5h-4z" fill={F2} />
  </S>
);

// ── Shirinlik ─────────────────────────────────────────────────
export const ShirinlikBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M10 26h28v10a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V26Z" fill={F} />
    <path d="M10 26c0-5 6-9 14-9s14 4 14 9" fill={F2} />
    <path d="M8 26h32" />
    <path d="M24 17v-4" />
    <circle cx="24" cy="11" r="2.4" fill={F2} />
    <path d="M16 32h16" />
  </S>
);

// ── Grill / cho'g' ────────────────────────────────────────────
export const GrillBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <path d="M10 22h28a14 14 0 0 1-14 14A14 14 0 0 1 10 22Z" fill={F} />
    <path d="M8 22h32" />
    <path d="m16 36-3 6M32 36l3 6" />
    <path d="M19 16c0-3 3-3.5 3-7 2.5 2.5 3 4 3 7" fill={F2} />
    <path d="M27 16c0-2 2-2.5 2-4.5 1.7 1.7 2 2.7 2 4.5" fill={F2} />
  </S>
);

// ── Umumiy taom ───────────────────────────────────────────────
export const TaomBelgi = ({ className }: SvgProps) => (
  <S className={className}>
    <circle cx="24" cy="24" r="15" fill={F} />
    <circle cx="24" cy="24" r="9" fill={F2} />
    <path d="M14 10v8a3 3 0 0 0 3 3" />
    <path d="M34 10v8a3 3 0 0 1-3 3" />
  </S>
);

// ── Logotip ───────────────────────────────────────────────────
export const LazzatLogo = ({ className }: SvgProps) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    className={cn("h-full w-full", className)}
    aria-hidden="true"
  >
    <path
      d="M8 21h32v6c0 8.3-6.7 15-15 15h-2C14.7 42 8 35.3 8 27v-6Z"
      fill="currentColor"
      opacity={0.92}
    />
    <path
      d="M6 21h36"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
    />
    <path
      d="M8 26H5.5a3.5 3.5 0 0 0 0 7H9M40 26h2.5a3.5 3.5 0 0 1 0 7H39"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
    />
    <path
      d="M17 16c0-3 2.5-3 2.5-6M24 15c0-3 2.5-3 2.5-6M31 16c0-3 2.5-3 2.5-6"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      opacity={0.75}
    />
  </svg>
);

// ─────────────────────────────────────────────────────────────
// Slug → komponent
// ─────────────────────────────────────────────────────────────
export const BELGILAR = {
  osh: { komponent: OshBelgi, nomi: "Osh / palov" },
  qozon: { komponent: QozonBelgi, nomi: "Qozon taomi" },
  lagmon: { komponent: LagmonBelgi, nomi: "Lag'mon" },
  manti: { komponent: MantiBelgi, nomi: "Manti / chuchvara" },
  shashlik: { komponent: ShashlikBelgi, nomi: "Shashlik" },
  tovuq: { komponent: TovuqBelgi, nomi: "Tovuq" },
  shorva: { komponent: ShorvaBelgi, nomi: "Sho'rva" },
  salat: { komponent: SalatBelgi, nomi: "Salat" },
  non: { komponent: NonBelgi, nomi: "Non" },
  choy: { komponent: ChoyBelgi, nomi: "Choy" },
  gazli: { komponent: GazliBelgi, nomi: "Gazli ichimlik" },
  ayron: { komponent: AyronBelgi, nomi: "Ayron / sut" },
  suv: { komponent: SuvBelgi, nomi: "Suv" },
  shirinlik: { komponent: ShirinlikBelgi, nomi: "Shirinlik" },
  grill: { komponent: GrillBelgi, nomi: "Grill" },
  taom: { komponent: TaomBelgi, nomi: "Umumiy taom" },
} as const;

export type BelgiKalit = keyof typeof BELGILAR;

export const BELGI_KALITLARI = Object.keys(BELGILAR) as BelgiKalit[];

export function belgiTogriMi(k: string | null | undefined): k is BelgiKalit {
  return !!k && k in BELGILAR;
}

/** Kalitdan belgi chizish */
export function Belgicha({
  kalit,
  className,
}: {
  kalit: string | null | undefined;
  className?: string;
}) {
  const K = belgiTogriMi(kalit) ? BELGILAR[kalit].komponent : TaomBelgi;
  return <K className={className} />;
}

/** Kategoriyaga mos standart belgi */
export function kategoriyaBelgisi(kategoriya: string): BelgiKalit {
  switch (kategoriya) {
    case "Sho'rvalar":
      return "shorva";
    case "Grill":
      return "grill";
    case "Salatlar":
      return "salat";
    case "Nonlar":
      return "non";
    case "Ichimliklar":
      return "choy";
    case "Shirinliklar":
      return "shirinlik";
    default:
      return "osh";
  }
}
