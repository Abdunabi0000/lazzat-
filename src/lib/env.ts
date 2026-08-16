import fs from "node:fs";
import path from "node:path";

/**
 * Kichkina .env o'quvchi — tashqi kutubxonaga bog'liq emas.
 * Next.js .env ni o'zi yuklaydi; bu faqat drizzle-kit va seed skripti uchun.
 */
export function config() {
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }

  // Lokal SQLite fayl uchun papka tayyorlab qo'yamiz.
  const url = process.env.DATABASE_URL || "";
  if (url.startsWith("file:")) {
    const filePath = url.slice(5);
    const dir = path.dirname(path.resolve(process.cwd(), filePath));
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}
