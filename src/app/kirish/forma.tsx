"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, LogIn } from "lucide-react";
import { kirishAction, type KirishHolat } from "./actions";
import { Maydon, Tugma } from "@/components/ui";

function Yuborish() {
  const { pending } = useFormStatus();
  return (
    <Tugma type="submit" olcham="lg" toliq yuklanmoqda={pending}>
      {!pending && <LogIn className="h-5 w-5" />}
      {pending ? "Tekshirilmoqda..." : "Kirish"}
    </Tugma>
  );
}

export default function KirishForma({ keyin }: { keyin?: string }) {
  const [holat, action] = useActionState<KirishHolat, FormData>(kirishAction, {});

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="keyin" value={keyin ?? ""} />

      <Maydon
        yorliq="Login"
        name="login"
        autoComplete="username"
        placeholder="egasi"
        autoFocus
        required
      />
      <Maydon
        yorliq="Parol"
        name="parol"
        type="password"
        autoComplete="current-password"
        placeholder="••••••"
        required
      />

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
