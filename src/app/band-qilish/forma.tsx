"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CalendarCheck, CheckCircle2 } from "lucide-react";
import { Maydon, Tanlov, Tugma } from "@/components/ui";
import { bandQilishAction, type BandHolat } from "./actions";

function Yuborish() {
  const { pending } = useFormStatus();
  return (
    <Tugma type="submit" olcham="lg" toliq yuklanmoqda={pending}>
      {!pending && <CalendarCheck className="h-5 w-5" />}
      {pending ? "Yuborilmoqda..." : "Stolni band qilish"}
    </Tugma>
  );
}

export default function BandForma({ bugun }: { bugun: string }) {
  const [holat, action] = useActionState<BandHolat, FormData>(
    bandQilishAction,
    {},
  );

  if (holat.ok) {
    return (
      <div className="py-4 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-kumir-900">
          So&apos;rovingiz qabul qilindi
        </h2>
        <p className="mt-2 text-sm text-kumir-600">
          Tez orada tasdiqlash uchun qo&apos;ng&apos;iroq qilamiz.
        </p>
        <p className="mt-4 rounded-xl bg-kumir-50 px-4 py-3 font-mono text-sm font-bold text-kumir-700">
          Kod: {holat.kod}
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-12 items-center rounded-xl bg-kumir-900 px-6 font-bold text-white"
        >
          Bosh sahifaga
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <Maydon yorliq="Ismingiz" name="ism" placeholder="Masalan: Jasur" required />
      <Maydon
        yorliq="Telefon raqam"
        name="telefon"
        type="tel"
        inputMode="tel"
        placeholder="90 123 45 67"
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Maydon yorliq="Sana" name="sana" type="date" min={bugun} defaultValue={bugun} required />
        <Maydon yorliq="Vaqt" name="vaqt" type="time" defaultValue="19:00" required />
      </div>

      <Tanlov yorliq="Necha kishi" name="odamSoni" defaultValue="4">
        {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].map((n) => (
          <option key={n} value={n}>
            {n} kishi
          </option>
        ))}
      </Tanlov>

      {holat.xato && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {holat.xato}
        </div>
      )}

      <Yuborish />
    </form>
  );
}
