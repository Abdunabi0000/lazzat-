import { cn } from "@/lib/utils";
import { Belgicha } from "./belgilar";

/** Kategoriyaga qarab iliq gradient — foto bo'lmasa ham ko'rinishi chiroyli */
const GRADIENTLAR: Record<string, string> = {
  "Asosiy taomlar": "from-[#F7E4C4] via-[#EDC392] to-[#DFA361]",
  "Sho'rvalar": "from-[#F8EAD4] via-[#EFD2A8] to-[#E0B87C]",
  Grill: "from-[#F2D4B6] via-[#E1AC85] to-[#C9855C]",
  Salatlar: "from-[#E2EFD2] via-[#C3DDAB] to-[#9BC47E]",
  Nonlar: "from-[#F8ECD6] via-[#EDD8AE] to-[#DABB85]",
  Ichimliklar: "from-[#D8E9F3] via-[#B2D3E5] to-[#88B4D0]",
  Shirinliklar: "from-[#F9E2E9] via-[#F0C4D2] to-[#E29FB4]",
};

/** Belgi ranglari — gradient bilan uyg'un */
const BELGI_RANG: Record<string, string> = {
  Salatlar: "[--belgi-fon:#EAF5DE] [--belgi-fon-2:#C6E0AE] text-emerald-950/70",
  Ichimliklar: "[--belgi-fon:#E7F2F9] [--belgi-fon-2:#BBD9EA] text-sky-950/70",
  Shirinliklar: "[--belgi-fon:#FCEDF2] [--belgi-fon-2:#F1CBD8] text-rose-950/70",
};

export function Plita({
  belgi,
  kategoriya,
  rasmUrl,
  className,
  belgiClassName = "h-1/2 w-1/2",
}: {
  belgi?: string | null;
  kategoriya?: string | null;
  rasmUrl?: string | null;
  className?: string;
  belgiClassName?: string;
}) {
  if (rasmUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-krem-200", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={rasmUrl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
        />
      </div>
    );
  }

  const gradient =
    GRADIENTLAR[kategoriya ?? ""] ?? "from-[#F4E7D2] via-[#E5CFA9] to-[#D0B384]";
  const rang =
    BELGI_RANG[kategoriya ?? ""] ??
    "[--belgi-fon:#FBF0DC] [--belgi-fon-2:#EDD3A6] text-kumir-900/70";

  return (
    <div
      className={cn(
        "plita grid place-items-center bg-gradient-to-br",
        gradient,
        className,
      )}
    >
      <div className={cn("drop-shadow-sm", rang, belgiClassName)}>
        <Belgicha kalit={belgi} />
      </div>
    </div>
  );
}
