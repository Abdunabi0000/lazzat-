"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Plita } from "./plita";
import { Tugma } from "./ui";

/**
 * Taom rasmi: kompyuterdan yuklash yoki tashqi havola kiritish.
 * Rasm bo'lmasa — kategoriyaga mos chizilgan belgi ko'rinadi.
 */
export function RasmYuklash({
  rasmUrl,
  belgi,
  kategoriya,
  onOzgardi,
}: {
  rasmUrl: string | null;
  belgi: string;
  kategoriya: string;
  onOzgardi: (url: string | null) => void;
}) {
  const kirish = useRef<HTMLInputElement>(null);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState<string | null>(null);
  const [havolaRejim, setHavolaRejim] = useState(false);
  const [havola, setHavola] = useState("");

  async function yubor(fayl: File) {
    setXato(null);

    if (fayl.size > 4 * 1024 * 1024) {
      setXato("Rasm 4 MB dan katta bo'lmasin");
      return;
    }

    setYuklanmoqda(true);
    try {
      const fd = new FormData();
      fd.append("rasm", fayl);
      const r = await fetch("/api/yuklash", { method: "POST", body: fd });
      const javob = await r.json();
      if (!r.ok || !javob.ok) {
        setXato(javob.xato || "Yuklab bo'lmadi");
      } else {
        onOzgardi(javob.url);
      }
    } catch {
      setXato("Internet bilan aloqa yo'q");
    } finally {
      setYuklanmoqda(false);
      if (kirish.current) kirish.current.value = "";
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-kumir-700">
        Taom rasmi
      </span>

      <div className="flex gap-3">
        <Plita
          belgi={belgi}
          kategoriya={kategoriya}
          rasmUrl={rasmUrl}
          className="h-24 w-24 shrink-0 rounded-xl border border-kumir-200"
          belgiClassName="h-12 w-12"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            ref={kirish}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void yubor(f);
            }}
          />

          <button
            type="button"
            onClick={() => kirish.current?.click()}
            disabled={yuklanmoqda}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-xl border border-kumir-200 bg-white text-sm font-semibold text-kumir-700 transition-colors",
              "hover:bg-kumir-50 disabled:opacity-50",
            )}
          >
            {yuklanmoqda ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {yuklanmoqda ? "Yuklanmoqda..." : "Rasm tanlash"}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setHavolaRejim((v) => !v)}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-kumir-500 hover:bg-kumir-100"
            >
              <Link2 className="h-3.5 w-3.5" />
              Havola
            </button>
            {rasmUrl && (
              <button
                type="button"
                onClick={() => {
                  if (rasmUrl.startsWith("/yuklamalar/")) {
                    void fetch(
                      `/api/yuklash?url=${encodeURIComponent(rasmUrl)}`,
                      { method: "DELETE" },
                    );
                  }
                  onOzgardi(null);
                }}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                O&apos;chirish
              </button>
            )}
          </div>
        </div>
      </div>

      {havolaRejim && (
        <div className="mt-3 flex gap-2">
          <input
            value={havola}
            onChange={(e) => setHavola(e.target.value)}
            placeholder="https://..."
            className="h-11 min-w-0 flex-1 rounded-xl border border-kumir-200 px-3 text-sm focus:border-zar-400 focus:ring-4 focus:ring-zar-100 focus:outline-none"
          />
          <Tugma
            olcham="sm"
            variant="ikkilamchi"
            onClick={() => {
              const v = havola.trim();
              if (!/^https?:\/\//i.test(v)) {
                setXato("Havola http:// yoki https:// bilan boshlansin");
                return;
              }
              setXato(null);
              onOzgardi(v);
              setHavolaRejim(false);
              setHavola("");
            }}
          >
            Qo&apos;shish
          </Tugma>
        </div>
      )}

      {xato && (
        <p className="mt-2 text-xs font-semibold text-rose-600">{xato}</p>
      )}
      <p className="mt-2 text-xs text-kumir-400">
        JPG, PNG, WebP yoki GIF · 4 MB gacha. Rasm qo&apos;yilmasa chizilgan
        belgi ishlatiladi.
      </p>
    </div>
  );
}
