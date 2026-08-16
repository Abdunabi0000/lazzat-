import { cn } from "@/lib/utils";
import { LazzatLogo } from "./belgilar";

/** Sayt logotipi — yumaloq zarhal fonda idish belgisi */
export function Logo({
  className,
  ichki,
}: {
  className?: string;
  ichki?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-zar-400",
        className ?? "h-10 w-10",
      )}
    >
      <LazzatLogo className={cn("text-kumir-950", ichki ?? "h-6 w-6")} />
    </span>
  );
}
