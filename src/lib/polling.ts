"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Har `interval` ms da ma'lumotni qayta yuklaydi.
 * Sahifa fonda bo'lsa (tab ko'rinmasa) so'rov yubormaydi — batareya va trafik tejaladi.
 */
export function usePolling<T>(url: string, boshlangich: T, interval = 8000) {
  const [malumot, setMalumot] = useState<T>(boshlangich);
  const [oxirgi, setOxirgi] = useState<number>(Date.now());
  const [xato, setXato] = useState(false);
  const yuklanmoqda = useRef(false);

  const yangila = useCallback(async () => {
    if (yuklanmoqda.current) return;
    yuklanmoqda.current = true;
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      setMalumot(await r.json());
      setOxirgi(Date.now());
      setXato(false);
    } catch {
      setXato(true);
    } finally {
      yuklanmoqda.current = false;
    }
  }, [url]);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") yangila();
    }, interval);

    const korinish = () => {
      if (document.visibilityState === "visible") yangila();
    };
    document.addEventListener("visibilitychange", korinish);
    window.addEventListener("online", korinish);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", korinish);
      window.removeEventListener("online", korinish);
    };
  }, [yangila, interval]);

  return { malumot, yangila, oxirgi, xato };
}

/** Internet bor-yo'qligini kuzatish */
export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const bor = () => setOnline(true);
    const yoq = () => setOnline(false);
    window.addEventListener("online", bor);
    window.addEventListener("offline", yoq);
    return () => {
      window.removeEventListener("online", bor);
      window.removeEventListener("offline", yoq);
    };
  }, []);
  return online;
}

/** Har sekundda yangilanadigan soat (kutish vaqtlarini ko'rsatish uchun) */
export function useSoat(interval = 30000) {
  const [hozir, setHozir] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setHozir(Date.now()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return hozir;
}
