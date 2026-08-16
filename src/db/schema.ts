import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  real,
  index,
} from "drizzle-orm/sqlite-core";

/** Hozirgi vaqt (ISO string) — SQLite'da matn ko'rinishida saqlaymiz. */
const now = sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`;

// ─────────────────────────────────────────────────────────────
// Foydalanuvchilar: egasi (owner) va xodim (staff)
// ─────────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ism: text("ism").notNull(),
  rol: text("rol", { enum: ["owner", "staff"] })
    .notNull()
    .default("staff"),
  login: text("login").notNull().unique(),
  parolHash: text("parol_hash").notNull(),
  telefon: text("telefon"),
  faol: integer("faol", { mode: "boolean" }).notNull().default(true),
  yaratilgan: text("yaratilgan").notNull().default(now),
});

// ─────────────────────────────────────────────────────────────
// Stollar
// status: bosh | band | tolov_kutilmoqda
// ─────────────────────────────────────────────────────────────
export const tables = sqliteTable("tables", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  raqam: integer("raqam").notNull().unique(),
  sigim: integer("sigim").notNull().default(4),
  joylashuv: text("joylashuv").notNull().default("Zal"), // Zal / Ayvon / VIP
  status: text("status", {
    enum: ["bosh", "band", "tolov_kutilmoqda"],
  })
    .notNull()
    .default("bosh"),
});

// ─────────────────────────────────────────────────────────────
// Menyu
// ─────────────────────────────────────────────────────────────
export const menuItems = sqliteTable("menu_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomi: text("nomi").notNull(),
  kategoriya: text("kategoriya").notNull().default("Asosiy taomlar"),
  narxi: real("narxi").notNull(),
  tavsif: text("tavsif"),
  rasmUrl: text("rasm_url"),
  /** SVG belgi kaliti (src/components/belgilar.tsx) */
  belgi: text("belgi").notNull().default("taom"),
  tayyorlashDaqiqa: integer("tayyorlash_daqiqa").notNull().default(15),
  mavjud: integer("mavjud", { mode: "boolean" }).notNull().default(true),
  yaratilgan: text("yaratilgan").notNull().default(now),
});

// ─────────────────────────────────────────────────────────────
// Retsept: taom tayyorlanganda ombordan nima kamayadi
// ─────────────────────────────────────────────────────────────
export const recipes = sqliteTable(
  "recipes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    menuItemId: integer("menu_item_id")
      .notNull()
      .references(() => menuItems.id, { onDelete: "cascade" }),
    inventoryId: integer("inventory_id")
      .notNull()
      .references(() => inventory.id, { onDelete: "cascade" }),
    miqdor: real("miqdor").notNull(), // 1 porsiya uchun sarf
  },
  (t) => [index("recipes_menu_idx").on(t.menuItemId)],
);

// ─────────────────────────────────────────────────────────────
// Buyurtmalar
// status: yangi | tayyorlanmoqda | tayyor | yetkazildi | yakunlangan | bekor
// ─────────────────────────────────────────────────────────────
export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    tableId: integer("table_id").references(() => tables.id),
    staffId: integer("staff_id").references(() => users.id),
    status: text("status", {
      enum: [
        "yangi",
        "tayyorlanmoqda",
        "tayyor",
        "yetkazildi",
        "yakunlangan",
        "bekor",
      ],
    })
      .notNull()
      .default("yangi"),
    jamiSumma: real("jami_summa").notNull().default(0),
    izoh: text("izoh"),
    bekorSababi: text("bekor_sababi"),
    mijozTelefon: text("mijoz_telefon"),
    /** Offline yuborishda takrorlanishning oldini olish uchun */
    clientToken: text("client_token").unique(),
    yaratilganVaqt: text("yaratilgan_vaqt").notNull().default(now),
    yangilanganVaqt: text("yangilangan_vaqt").notNull().default(now),
    yopilganVaqt: text("yopilgan_vaqt"),
  },
  (t) => [
    index("orders_status_idx").on(t.status),
    index("orders_vaqt_idx").on(t.yaratilganVaqt),
  ],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    menuItemId: integer("menu_item_id").references(() => menuItems.id),
    nomi: text("nomi").notNull(), // menyu o'zgarsa ham chek buzilmasin
    soni: integer("soni").notNull().default(1),
    narx: real("narx").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

// ─────────────────────────────────────────────────────────────
// Onlayn navbat
// holat: kutilmoqda | chaqirildi | joylashtirildi | kelmadi | bekor
// ─────────────────────────────────────────────────────────────
export const queue = sqliteTable(
  "queue",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kod: text("kod").notNull().unique(), // mijoz linki uchun maxfiy kod
    raqam: integer("raqam").notNull(), // kunlik navbat raqami
    ism: text("ism").notNull(),
    telefon: text("telefon").notNull(),
    odamSoni: integer("odam_soni").notNull().default(2),
    holat: text("holat", {
      enum: ["kutilmoqda", "chaqirildi", "joylashtirildi", "kelmadi", "bekor"],
    })
      .notNull()
      .default("kutilmoqda"),
    tableId: integer("table_id").references(() => tables.id),
    izoh: text("izoh"),
    chaqirilganVaqt: text("chaqirilgan_vaqt"),
    yaratilganVaqt: text("yaratilgan_vaqt").notNull().default(now),
  },
  (t) => [index("queue_holat_idx").on(t.holat)],
);

// ─────────────────────────────────────────────────────────────
// Ombor
// ─────────────────────────────────────────────────────────────
export const inventory = sqliteTable("inventory", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomi: text("nomi").notNull(),
  miqdori: real("miqdori").notNull().default(0),
  birlik: text("birlik").notNull().default("kg"),
  minChegara: real("min_chegara").notNull().default(0),
  yangilangan: text("yangilangan").notNull().default(now),
});

/** Ombor harakati tarixi — kim, qachon, nega o'zgartirdi */
export const inventoryLog = sqliteTable("inventory_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  inventoryId: integer("inventory_id")
    .notNull()
    .references(() => inventory.id, { onDelete: "cascade" }),
  ozgarish: real("ozgarish").notNull(), // + kirim, − chiqim
  sabab: text("sabab").notNull(),
  userId: integer("user_id").references(() => users.id),
  vaqt: text("vaqt").notNull().default(now),
});

// ─────────────────────────────────────────────────────────────
// To'lovlar
// ─────────────────────────────────────────────────────────────
export const payments = sqliteTable(
  "payments",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    summa: real("summa").notNull(),
    turi: text("turi", { enum: ["naqd", "karta"] })
      .notNull()
      .default("naqd"),
    qabulQilgan: integer("qabul_qilgan").references(() => users.id),
    vaqt: text("vaqt").notNull().default(now),
  },
  (t) => [index("payments_vaqt_idx").on(t.vaqt)],
);

// ─────────────────────────────────────────────────────────────
// Stol bandlovi (mijoz oldindan band qiladi)
// ─────────────────────────────────────────────────────────────
export const reservations = sqliteTable("reservations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kod: text("kod").notNull().unique(),
  ism: text("ism").notNull(),
  telefon: text("telefon").notNull(),
  odamSoni: integer("odam_soni").notNull().default(2),
  sana: text("sana").notNull(), // YYYY-MM-DD
  vaqt: text("vaqt").notNull(), // HH:MM
  tableId: integer("table_id").references(() => tables.id),
  holat: text("holat", { enum: ["kutilmoqda", "tasdiqlandi", "bekor"] })
    .notNull()
    .default("kutilmoqda"),
  yaratilganVaqt: text("yaratilgan_vaqt").notNull().default(now),
});

// ─────────────────────────────────────────────────────────────
// Restoran sozlamalari (bitta qator)
// ─────────────────────────────────────────────────────────────
export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomi: text("nomi").notNull().default("Lazzat"),
  shior: text("shior").default("Uyingizdagidek mazza"),
  manzil: text("manzil").default("Toshkent sh., Amir Temur ko'chasi 12"),
  telefon: text("telefon").default("+998 90 123 45 67"),
  /** Navbatda javob bo'lmasa necha daqiqadan keyin "kelmadi" bo'ladi */
  navbatKutishDaqiqa: integer("navbat_kutish_daqiqa").notNull().default(15),
  /** Bitta stol o'rtacha necha daqiqa band bo'ladi — navbat vaqtini hisoblash uchun */
  ortachaStolDaqiqa: integer("ortacha_stol_daqiqa").notNull().default(45),
  ishBoshlanish: text("ish_boshlanish").notNull().default("10:00"),
  ishTugash: text("ish_tugash").notNull().default("23:00"),
  instagram: text("instagram"),
  telegram: text("telegram"),
});

export type User = typeof users.$inferSelect;
export type Table = typeof tables.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type QueueEntry = typeof queue.$inferSelect;
export type InventoryItem = typeof inventory.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type Settings = typeof settings.$inferSelect;
