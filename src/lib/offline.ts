"use client";

import { useCallback, useEffect, useState } from "react";
import type { YangiBuyurtmaTaom } from "./mutations";

const KALIT = "lazzat_kutayotgan_buyurtmalar";

export type KutayotganBuyurtma = {
  clientToken: string;
  tableId: number;
  stolRaqami: number;
  taomlar: YangiBuyurtmaTaom[];
  izoh?: string;
  majburan?: boolean;
  jamiSumma: number;
  yaratilgan: number;
  urinishlar: number;
  xato?: string;
};

function oqish(): KutayotganBuyurtma[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KALIT) || "[]");
  } catch {
    return [];
  }
}

function yozish(royxat: KutayotganBuyurtma[]) {
  localStorage.setItem(KALIT, JSON.stringify(royxat));
  window.dispatchEvent(new Event("lazzat-navbat-ozgardi"));
}

/**
 * Buyurtmalar hech qachon yo'qolmasligi kerak.
 * Yuborilmagan buyurtma localStorage'da turadi va internet qaytganda
 * avtomatik serverga jo'natiladi.
 */
export function useOfflineNavbat() {
  const [kutayotgan, setKutayotgan] = useState<KutayotganBuyurtma[]>([]);
  const [yuborilmoqda, setYuborilmoqda] = useState(false);

  const oqib = useCallback(() => setKutayotgan(oqish()), []);

  useEffect(() => {
    oqib();
    window.addEventListener("lazzat-navbat-ozgardi", oqib);
    window.addEventListener("storage", oqib);
    return () => {
      window.removeEventListener("lazzat-navbat-ozgardi", oqib);
      window.removeEventListener("storage", oqib);
    };
  }, [oqib]);

  /** Navbatdagilarni serverga yuborishga urinish */
  const yubor = useCallback(async () => {
    const royxat = oqish();
    if (royxat.length === 0 || !navigator.onLine) return;

    setYuborilmoqda(true);
    const qolgan: KutayotganBuyurtma[] = [];

    for (const b of royxat) {
      try {
        const r = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tableId: b.tableId,
            taomlar: b.taomlar,
            izoh: b.izoh,
            majburan: b.majburan ?? true, // offline navbatda ogohlantirish so'ralmaydi
            clientToken: b.clientToken,
          }),
        });
        const javob = await r.json();
        if (!r.ok || !javob.ok) {
          qolgan.push({
            ...b,
            urinishlar: b.urinishlar + 1,
            xato: javob.xato || "Server rad etdi",
          });
        }
      } catch {
        qolgan.push({ ...b, urinishlar: b.urinishlar + 1 });
      }
    }

    yozish(qolgan);
    setKutayotgan(qolgan);
    setYuborilmoqda(false);
  }, []);

  /** Navbatga qo'shish (internet bo'lmasa ham) */
  const navbatgaQosh = useCallback(
    (b: Omit<KutayotganBuyurtma, "yaratilgan" | "urinishlar">) => {
      const royxat = oqish();
      royxat.push({ ...b, yaratilgan: Date.now(), urinishlar: 0 });
      yozish(royxat);
      setKutayotgan(royxat);
      void yubor();
    },
    [yubor],
  );

  const ochirish = useCallback((clientToken: string) => {
    const royxat = oqish().filter((b) => b.clientToken !== clientToken);
    yozish(royxat);
    setKutayotgan(royxat);
  }, []);

  // Internet qaytganda va har 15 sekundda qayta urinish
  useEffect(() => {
    const qayta = () => void yubor();
    window.addEventListener("online", qayta);
    const id = setInterval(() => {
      if (navigator.onLine) void yubor();
    }, 15000);
    void yubor();
    return () => {
      window.removeEventListener("online", qayta);
      clearInterval(id);
    };
  }, [yubor]);

  return { kutayotgan, navbatgaQosh, yubor, ochirish, yuborilmoqda };
}

export function tokenYasash() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
