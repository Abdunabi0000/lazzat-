"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import AOS from "aos";
import "aos/dist/aos.css";

/**
 * AOS (Animate On Scroll) — sahifa bo'limlari ko'ringanda yumshoq chiqadi.
 * `data-aos="fade-up"` kabi atributlar orqali ishlatiladi.
 */
export default function AOSBoshlash() {
  const yol = usePathname();

  useEffect(() => {
    AOS.init({
      duration: 750,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
      // Telefonlarda ham ishlasin, lekin biroz tezroq
      disable: () =>
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  // Sahifa almashganda qayta hisoblansin
  useEffect(() => {
    AOS.refreshHard();
  }, [yol]);

  return null;
}
