import { eq } from "drizzle-orm";
import { config } from "../lib/env";

config(); // .env ni db ulanishidan OLDIN yuklaymiz

/**
 * Demo hisoblar paroli. Parol qoidasi: kamida 6 belgi va faqat raqamdan
 * iborat bo'lmasin — shuning uchun "12345" emas.
 * Ishlab chiqarishga chiqarishdan oldin albatta o'zgartiring.
 */
const DEMO_PAROL = "lazzat123";

async function main() {
  const { db } = await import("./index");
  const s = await import("./schema");
  const bcrypt = (await import("bcryptjs")).default;

  console.log("-> Eski ma'lumotlar tozalanmoqda...");
  await db.delete(s.payments);
  await db.delete(s.orderItems);
  await db.delete(s.orders);
  await db.delete(s.recipes);
  await db.delete(s.inventoryLog);
  await db.delete(s.queue);
  await db.delete(s.reservations);
  await db.delete(s.menuItems);
  await db.delete(s.inventory);
  await db.delete(s.tables);
  await db.delete(s.users);
  await db.delete(s.settings);

  console.log("-> Sozlamalar...");
  await db.insert(s.settings).values({
    nomi: "Lazzat",
    shior: "Uyingizdagidek mazza",
    manzil: "Toshkent sh., Amir Temur ko'chasi 12",
    telefon: "+998 90 123 45 67",
    ishBoshlanish: "10:00",
    ishTugash: "23:00",
    instagram: "lazzat_restoran",
    telegram: "lazzat_restoran",
  });

  console.log("-> Foydalanuvchilar...");
  const hash = (p: string) => bcrypt.hashSync(p, 12);
  await db.insert(s.users).values({
    ism: "Alisher Karimov",
    rol: "owner",
    login: "egasi",
    parolHash: hash(DEMO_PAROL),
    telefon: "+998901234567",
  });

  const staffRows = await db
    .insert(s.users)
    .values([
      {
        ism: "Dilnoza Rahimova",
        rol: "staff" as const,
        login: "dilnoza",
        parolHash: hash(DEMO_PAROL),
        telefon: "+998912223344",
      },
      {
        ism: "Sardor Umarov",
        rol: "staff" as const,
        login: "sardor",
        parolHash: hash(DEMO_PAROL),
        telefon: "+998935556677",
      },
    ])
    .returning();

  console.log("-> Stollar...");
  const tableRows = await db
    .insert(s.tables)
    .values([
      { raqam: 1, sigim: 2, joylashuv: "Zal" },
      { raqam: 2, sigim: 4, joylashuv: "Zal" },
      { raqam: 3, sigim: 4, joylashuv: "Zal" },
      { raqam: 4, sigim: 6, joylashuv: "Zal" },
      { raqam: 5, sigim: 2, joylashuv: "Ayvon" },
      { raqam: 6, sigim: 4, joylashuv: "Ayvon" },
      { raqam: 7, sigim: 8, joylashuv: "Ayvon" },
      { raqam: 8, sigim: 4, joylashuv: "VIP" },
      { raqam: 9, sigim: 10, joylashuv: "VIP" },
      { raqam: 10, sigim: 4, joylashuv: "Zal" },
      { raqam: 11, sigim: 2, joylashuv: "Zal" },
      { raqam: 12, sigim: 6, joylashuv: "Ayvon" },
    ])
    .returning();

  console.log("-> Ombor...");
  const invRows = await db
    .insert(s.inventory)
    .values([
      { nomi: "Mol go'shti", miqdori: 14, birlik: "kg", minChegara: 5 },
      { nomi: "Qo'y go'shti", miqdori: 3.5, birlik: "kg", minChegara: 4 },
      { nomi: "Tovuq", miqdori: 9, birlik: "kg", minChegara: 4 },
      { nomi: "Guruch (lazer)", miqdori: 22, birlik: "kg", minChegara: 10 },
      { nomi: "Un", miqdori: 30, birlik: "kg", minChegara: 8 },
      { nomi: "Sabzi", miqdori: 12, birlik: "kg", minChegara: 5 },
      { nomi: "Piyoz", miqdori: 8, birlik: "kg", minChegara: 4 },
      { nomi: "Pomidor", miqdori: 2, birlik: "kg", minChegara: 3 },
      { nomi: "Bodring", miqdori: 6, birlik: "kg", minChegara: 3 },
      { nomi: "Kartoshka", miqdori: 25, birlik: "kg", minChegara: 10 },
      { nomi: "Paxta yog'i", miqdori: 11, birlik: "l", minChegara: 5 },
      { nomi: "Ko'k choy", miqdori: 1.2, birlik: "kg", minChegara: 1.5 },
      { nomi: "Coca-Cola 0.5", miqdori: 48, birlik: "dona", minChegara: 24 },
      { nomi: "Suv 0.5", miqdori: 60, birlik: "dona", minChegara: 24 },
      { nomi: "Ayron", miqdori: 30, birlik: "dona", minChegara: 12 },
    ])
    .returning();

  const inv = (nomi: string) => invRows.find((i) => i.nomi === nomi)!.id;

  console.log("-> Menyu...");
  const menuRows = await db
    .insert(s.menuItems)
    .values([
      {
        nomi: "Osh (to'y oshi)",
        kategoriya: "Asosiy taomlar",
        narxi: 38000,
        tavsif: "Devzira guruch, mol go'shti, sarimsoq va danak bilan",
        belgi: "osh",
        tayyorlashDaqiqa: 12,
      },
      {
        nomi: "Qozon kabob",
        kategoriya: "Asosiy taomlar",
        narxi: 52000,
        tavsif: "Qo'y go'shti, kartoshka va piyoz bilan qozonda",
        belgi: "qozon",
        tayyorlashDaqiqa: 25,
      },
      {
        nomi: "Lag'mon",
        kategoriya: "Asosiy taomlar",
        narxi: 35000,
        tavsif: "Qo'lda cho'zilgan xamir, mol go'shti va sabzavotlar",
        belgi: "lagmon",
        tayyorlashDaqiqa: 18,
      },
      {
        nomi: "Manti (5 dona)",
        kategoriya: "Asosiy taomlar",
        narxi: 32000,
        tavsif: "Qo'y go'shti va piyoz bilan, bug'da pishirilgan",
        belgi: "manti",
        tayyorlashDaqiqa: 30,
      },
      {
        nomi: "Shashlik (mol)",
        kategoriya: "Grill",
        narxi: 28000,
        tavsif: "Cho'g'da pishirilgan, piyoz va nordon bilan",
        belgi: "shashlik",
        tayyorlashDaqiqa: 15,
      },
      {
        nomi: "Tovuq shashlik",
        kategoriya: "Grill",
        narxi: 24000,
        tavsif: "Marinadlangan tovuq filesi",
        belgi: "tovuq",
        tayyorlashDaqiqa: 15,
      },
      {
        nomi: "Mastava",
        kategoriya: "Sho'rvalar",
        narxi: 26000,
        tavsif: "Guruchli sho'rva, qatiq bilan",
        belgi: "shorva",
        tayyorlashDaqiqa: 10,
      },
      {
        nomi: "Mo'ntikuftali sho'rva",
        kategoriya: "Sho'rvalar",
        narxi: 29000,
        tavsif: "Yengil va issiq, non bilan",
        belgi: "shorva",
        tayyorlashDaqiqa: 10,
      },
      {
        nomi: "Achchiq-chuchuk salat",
        kategoriya: "Salatlar",
        narxi: 15000,
        tavsif: "Pomidor, piyoz, ko'katlar",
        belgi: "salat",
        tayyorlashDaqiqa: 5,
      },
      {
        nomi: "Sezar salat",
        kategoriya: "Salatlar",
        narxi: 34000,
        tavsif: "Tovuq, parmezan, krutonlar",
        belgi: "salat",
        tayyorlashDaqiqa: 8,
      },
      {
        nomi: "Non (tandir)",
        kategoriya: "Nonlar",
        narxi: 5000,
        tavsif: "Issiq tandir noni",
        belgi: "non",
        tayyorlashDaqiqa: 2,
      },
      {
        nomi: "Ko'k choy",
        kategoriya: "Ichimliklar",
        narxi: 6000,
        tavsif: "Choynak, 1 litr",
        belgi: "choy",
        tayyorlashDaqiqa: 3,
      },
      {
        nomi: "Coca-Cola 0.5",
        kategoriya: "Ichimliklar",
        narxi: 12000,
        tavsif: "Sovuq",
        belgi: "gazli",
        tayyorlashDaqiqa: 1,
      },
      {
        nomi: "Ayron",
        kategoriya: "Ichimliklar",
        narxi: 9000,
        tavsif: "Uy ayroni",
        belgi: "ayron",
        tayyorlashDaqiqa: 1,
      },
      {
        nomi: "Suv 0.5",
        kategoriya: "Ichimliklar",
        narxi: 5000,
        tavsif: "Gazsiz",
        belgi: "suv",
        tayyorlashDaqiqa: 1,
      },
      {
        nomi: "Chak-chak",
        kategoriya: "Shirinliklar",
        narxi: 18000,
        tavsif: "Asal bilan",
        belgi: "shirinlik",
        tayyorlashDaqiqa: 5,
      },
    ])
    .returning();

  const menu = (nomi: string) => menuRows.find((m) => m.nomi === nomi)!.id;

  console.log("-> Retseptlar (taom -> ombor bog'lanishi)...");
  await db.insert(s.recipes).values([
    { menuItemId: menu("Osh (to'y oshi)"), inventoryId: inv("Mol go'shti"), miqdor: 0.15 },
    { menuItemId: menu("Osh (to'y oshi)"), inventoryId: inv("Guruch (lazer)"), miqdor: 0.2 },
    { menuItemId: menu("Osh (to'y oshi)"), inventoryId: inv("Sabzi"), miqdor: 0.15 },
    { menuItemId: menu("Osh (to'y oshi)"), inventoryId: inv("Paxta yog'i"), miqdor: 0.05 },
    { menuItemId: menu("Qozon kabob"), inventoryId: inv("Qo'y go'shti"), miqdor: 0.25 },
    { menuItemId: menu("Qozon kabob"), inventoryId: inv("Kartoshka"), miqdor: 0.3 },
    { menuItemId: menu("Lag'mon"), inventoryId: inv("Mol go'shti"), miqdor: 0.12 },
    { menuItemId: menu("Lag'mon"), inventoryId: inv("Un"), miqdor: 0.15 },
    { menuItemId: menu("Manti (5 dona)"), inventoryId: inv("Qo'y go'shti"), miqdor: 0.2 },
    { menuItemId: menu("Manti (5 dona)"), inventoryId: inv("Un"), miqdor: 0.15 },
    { menuItemId: menu("Shashlik (mol)"), inventoryId: inv("Mol go'shti"), miqdor: 0.18 },
    { menuItemId: menu("Tovuq shashlik"), inventoryId: inv("Tovuq"), miqdor: 0.2 },
    { menuItemId: menu("Mastava"), inventoryId: inv("Guruch (lazer)"), miqdor: 0.08 },
    { menuItemId: menu("Mastava"), inventoryId: inv("Mol go'shti"), miqdor: 0.08 },
    { menuItemId: menu("Achchiq-chuchuk salat"), inventoryId: inv("Pomidor"), miqdor: 0.2 },
    { menuItemId: menu("Achchiq-chuchuk salat"), inventoryId: inv("Piyoz"), miqdor: 0.05 },
    { menuItemId: menu("Sezar salat"), inventoryId: inv("Tovuq"), miqdor: 0.1 },
    { menuItemId: menu("Non (tandir)"), inventoryId: inv("Un"), miqdor: 0.1 },
    { menuItemId: menu("Ko'k choy"), inventoryId: inv("Ko'k choy"), miqdor: 0.01 },
    { menuItemId: menu("Coca-Cola 0.5"), inventoryId: inv("Coca-Cola 0.5"), miqdor: 1 },
    { menuItemId: menu("Ayron"), inventoryId: inv("Ayron"), miqdor: 1 },
    { menuItemId: menu("Suv 0.5"), inventoryId: inv("Suv 0.5"), miqdor: 1 },
  ]);

  // ── Namuna buyurtmalar: oxirgi 7 kun ────────────────────────
  console.log("-> Namuna buyurtmalar va to'lovlar...");
  const iso = (d: Date) => d.toISOString();
  const bugun = new Date();

  let orderCount = 0;
  for (let kunOrqaga = 6; kunOrqaga >= 0; kunOrqaga--) {
    const nechta = kunOrqaga === 0 ? 9 : 8 + ((kunOrqaga * 5) % 7);
    for (let i = 0; i < nechta; i++) {
      const d = new Date(bugun);
      d.setDate(d.getDate() - kunOrqaga);
      d.setHours(11 + (i % 10), (i * 13) % 60, 0, 0);
      if (d > bugun) d.setTime(bugun.getTime() - 60_000 * (i + 1));

      const stol = tableRows[(i * 3 + kunOrqaga) % tableRows.length];
      const xodim = staffRows[i % staffRows.length];

      const nechtaTaom = 1 + ((i + kunOrqaga) % 4);
      const tanlangan: { m: (typeof menuRows)[number]; soni: number }[] = [];
      for (let k = 0; k < nechtaTaom; k++) {
        const m = menuRows[(i * 5 + k * 3 + kunOrqaga) % menuRows.length];
        if (tanlangan.some((t) => t.m.id === m.id)) continue;
        tanlangan.push({ m, soni: 1 + ((i + k) % 3) });
      }
      const jami = tanlangan.reduce((sum, t) => sum + t.m.narxi * t.soni, 0);

      const ochiq = kunOrqaga === 0 && i >= nechta - 3;
      const bekor = !ochiq && (i * 7 + kunOrqaga) % 17 === 0;

      const status = bekor
        ? ("bekor" as const)
        : ochiq
          ? (["yangi", "tayyorlanmoqda", "tayyor"] as const)[i % 3]
          : ("yakunlangan" as const);

      const sabablar = [
        "Mijoz fikridan qaytdi",
        "Mahsulot tugadi",
        "Xato kiritildi",
      ];

      const [ord] = await db
        .insert(s.orders)
        .values({
          tableId: stol.id,
          staffId: xodim.id,
          status,
          jamiSumma: jami,
          bekorSababi: bekor ? sabablar[i % 3] : null,
          yaratilganVaqt: iso(d),
          yangilanganVaqt: iso(d),
          yopilganVaqt:
            status === "yakunlangan"
              ? iso(new Date(d.getTime() + 40 * 60000))
              : null,
        })
        .returning();

      await db.insert(s.orderItems).values(
        tanlangan.map((t) => ({
          orderId: ord.id,
          menuItemId: t.m.id,
          nomi: t.m.nomi,
          soni: t.soni,
          narx: t.m.narxi,
        })),
      );

      if (status === "yakunlangan") {
        await db.insert(s.payments).values({
          orderId: ord.id,
          summa: jami,
          turi: i % 3 === 0 ? "karta" : "naqd",
          qabulQilgan: xodim.id,
          vaqt: iso(new Date(d.getTime() + 40 * 60000)),
        });
      }

      if (ochiq) {
        await db
          .update(s.tables)
          .set({ status: "band" })
          .where(eq(s.tables.id, stol.id));
      }
      orderCount++;
    }
  }

  console.log("-> Navbat...");
  await db.insert(s.queue).values([
    {
      kod: "nvbdemobir1",
      raqam: 1,
      ism: "Jasur aka",
      telefon: "+998901112233",
      odamSoni: 4,
      holat: "kutilmoqda",
      yaratilganVaqt: iso(new Date(Date.now() - 6 * 60000)),
    },
    {
      kod: "nvbdemoikki",
      raqam: 2,
      ism: "Nilufar opa",
      telefon: "+998934445566",
      odamSoni: 2,
      holat: "kutilmoqda",
      yaratilganVaqt: iso(new Date(Date.now() - 3 * 60000)),
    },
  ]);

  console.log("-> Stol bandlovlari...");
  const ertaga = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  await db.insert(s.reservations).values([
    {
      kod: "bandemobir",
      ism: "Bekzod Tursunov",
      telefon: "+998907778899",
      odamSoni: 8,
      sana: ertaga,
      vaqt: "19:00",
      holat: "kutilmoqda",
    },
    {
      kod: "bandemoikki",
      ism: "Malika Yusupova",
      telefon: "+998971234455",
      odamSoni: 4,
      sana: ertaga,
      vaqt: "13:30",
      holat: "tasdiqlandi",
      tableId: tableRows[3].id,
    },
  ]);

  console.log("");
  console.log("Tayyor!");
  console.log(
    `   ${orderCount} ta buyurtma, ${menuRows.length} ta taom, ${tableRows.length} ta stol`,
  );
  console.log("");
  console.log("   Kirish:");
  console.log(`   Egasi   -> login: egasi    parol: ${DEMO_PAROL}`);
  console.log(`   Xodim   -> login: dilnoza  parol: ${DEMO_PAROL}`);
  console.log(`   Xodim   -> login: sardor   parol: ${DEMO_PAROL}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
