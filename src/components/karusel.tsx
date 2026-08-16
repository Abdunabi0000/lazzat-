"use client";

import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import { ArrowRight } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";
import type { MenuItem } from "@/db/schema";
import { som } from "@/lib/utils";
import { Plita } from "./plita";
import { Belgicha } from "./belgilar";

export type Slayd = {
  sarlavha: string;
  matn: string;
  tugma: string;
  yol: string;
  belgi: string;
  gradient: string;
};

/** Bosh sahifa hero karuseli */
export function HeroKarusel({ slaydlar }: { slaydlar: Slayd[] }) {
  return (
    <Swiper
      modules={[Autoplay, Pagination, EffectFade]}
      effect="fade"
      fadeEffect={{ crossFade: true }}
      speed={900}
      loop
      autoplay={{ delay: 5500, disableOnInteraction: false }}
      pagination={{ clickable: true }}
      className="swiper-qora !pb-0"
    >
      {slaydlar.map((s) => (
        <SwiperSlide key={s.sarlavha}>
          <div
            className={`relative isolate overflow-hidden bg-gradient-to-br ${s.gradient}`}
          >
            <div className="naqsh absolute inset-0 opacity-40" />
            <span className="pointer-events-none absolute -right-16 -bottom-20 h-72 w-72 opacity-30 select-none sm:right-4 sm:h-96 sm:w-96 [--belgi-fon:#FFF7E8] [--belgi-fon-2:#F0DCB6] text-kumir-900/50">
              <Belgicha kalit={s.belgi} />
            </span>

            <div className="relative mx-auto flex min-h-[440px] max-w-6xl flex-col justify-center px-5 py-20 sm:min-h-[540px]">
              <div className="max-w-xl">
                <h2 className="text-[38px] leading-[1.06] font-bold tracking-tight whitespace-pre-line text-kumir-950 sm:text-6xl">
                  {s.sarlavha}
                </h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-kumir-800/85">
                  {s.matn}
                </p>
                <Link
                  href={s.yol}
                  className="mt-8 inline-flex h-14 items-center gap-2.5 rounded-full bg-kumir-950 px-8 text-base font-bold text-white transition-all hover:bg-kumir-800 active:scale-[0.98]"
                >
                  {s.tugma}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

/** Taomlar karuseli */
export function TaomKarusel({ taomlar }: { taomlar: MenuItem[] }) {
  return (
    <Swiper
      modules={[Navigation, Pagination, Autoplay]}
      spaceBetween={20}
      slidesPerView={1.15}
      loop={taomlar.length > 4}
      autoplay={{ delay: 4200, disableOnInteraction: false }}
      navigation
      pagination={{ clickable: true }}
      breakpoints={{
        640: { slidesPerView: 2.2 },
        900: { slidesPerView: 3 },
        1200: { slidesPerView: 4 },
      }}
    >
      {taomlar.map((t) => (
        <SwiperSlide key={t.id}>
          <article className="kotarilish group h-full overflow-hidden rounded-2xl border border-kumir-100 bg-white">
            <Plita
              belgi={t.belgi}
              kategoriya={t.kategoriya}
              rasmUrl={t.rasmUrl}
              className="h-44 w-full"
              belgiClassName="h-20 w-20"
            />
            <div className="p-5">
              <span className="text-[11px] font-bold tracking-widest text-zar-600 uppercase">
                {t.kategoriya}
              </span>
              <h3 className="mt-1.5 leading-snug font-bold text-kumir-900">
                {t.nomi}
              </h3>
              <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-kumir-500">
                {t.tavsif}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-kumir-100 pt-3.5">
                <span className="raqam font-bold text-kumir-900">
                  {som(t.narxi)}
                </span>
                <span className="text-xs font-semibold text-kumir-400">
                  {t.tayyorlashDaqiqa} daq
                </span>
              </div>
            </div>
          </article>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
