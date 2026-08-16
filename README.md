# 🍲 Lazzat — restoran sayti va boshqaruv tizimi

Kichkina restoran/kafe uchun to'liq tizim: jonli sayt, onlayn navbat, ofitsiant
ilovasi va egasining boshqaruv paneli. Bitta loyihada, ortiqcha sozlamasiz.

## Ishga tushirish

```bash
npm install        # paketlar
npm run setup      # bazani yaratish + namuna ma'lumot
npm run dev        # http://localhost:3000
```

Ishlab chiqarish uchun:

```bash
npm run build
npm start
```

## Demo hisoblar

| Rol       | Login     | Parol |
| --------- | --------- | ----- |
| Egasi     | `egasi`   | 12345 |
| Ofitsiant | `dilnoza` | 12345 |
| Ofitsiant | `sardor`  | 12345 |

> ⚠️ Ishlab chiqarishga chiqarishdan oldin `.env` dagi `JWT_SECRET` ni
> o'zgartiring va demo parollarni yangilang.

## Sahifalar

**Mijoz uchun (login shart emas)**

| Yo'l           | Nima qiladi                                        |
| -------------- | -------------------------------------------------- |
| `/`            | Sayt: hero karusel, katalog, menyu, jonli holat     |
| `/navbat`      | Onlayn navbatga yozilish                            |
| `/navbat/[kod]`| Navbat holati — sahifa o'zi yangilanib turadi       |
| `/band-qilish` | Stolni oldindan band qilish                         |

**Ofitsiant**

| Yo'l                | Nima qiladi                                          |
| ------------------- | ---------------------------------------------------- |
| `/stollar`          | Stollar gridi, yangi buyurtma, to'lov, chek           |
| `/buyurtmalar`      | Ochiq cheklar, statusni bir bosishda o'zgartirish     |
| `/navbat-boshqaruv` | Mijozni chaqirish, stolga joylashtirish, «kelmadi»    |

**Egasi**

| Yo'l         | Nima qiladi                                                |
| ------------ | ---------------------------------------------------------- |
| `/boshqaruv` | «Bugun menda nima bor» — tushum, stollar, navbat, ombor     |
| `/hisobot`   | Bugun / kecha / 7 kun / 30 kun kesimida hisobot             |
| `/ombor`     | Mahsulot miqdori, minimal chegara, ogohlantirish            |
| `/menyu`     | Taom qo'shish, narx, «tugadi» belgisi                       |
| `/xodimlar`  | Xodim va stol qo'shish, parol berish                        |

## Texnologiya

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS v4** — iliq ko'mir/zarhal palitra, mobil-first
- **Drizzle ORM** + **libSQL/SQLite** (Turso yoki Postgres'ga oson ko'chadi)
- **jose** (JWT) + HTTP-only cookie, **bcryptjs** parol hash
- **Swiper** — karusellar, **AOS** — scroll animatsiyalari
- Jonli yangilanish: **polling** (7–8 sekund), WebSocket kerak emas

## Hisobga olingan "yoqimsiz" holatlar

| Holat                                | Yechim                                                                                              |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **Internet uzildi**                  | Buyurtma `localStorage`ga saqlanadi, ekranda «yuborilmoqda» belgisi turadi, aloqa qaytganda avtomatik jo'natiladi. `clientToken` tufayli takror yozilmaydi. |
| **Ikki ofitsiant bitta stolga**      | Server `STOL_BAND` qaytaradi, ofitsiant «yangi chek ochilsinmi?» ogohlantirishini ko'radi.            |
| **Mijoz kelmadi**                    | Chaqirilgandan 15 daqiqa o'tsa holat avtomatik `kelmadi` bo'ladi, stol bo'shaydi.                     |
| **Buyurtma bekor qilindi**           | Sabab tanlash majburiy, hisobotda sabablar kesimida ko'rinadi.                                       |
| **Mahsulot tugadi**                  | Taom tayyorlanganda retsept bo'yicha ombordan avtomatik yechiladi; chegaradan pastga tushsa bosh ekranda qizil ogohlantirish. Ombori tugagan taom ofitsiant menyusida «hozircha yo'q» bo'lib qoladi. |

## Ma'lumotlar bazasi

Standart holatda lokal fayl: `data/restoran.db`.

Turso yoki boshqa libSQL serveriga ko'chirish uchun `.env` ni o'zgartiring:

```
DATABASE_URL=libsql://sizning-baza.turso.io
DATABASE_AUTH_TOKEN=...
```

Sxema o'zgarsa: `npm run db:push`.
