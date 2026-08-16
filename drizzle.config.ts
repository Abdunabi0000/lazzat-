import type { Config } from "drizzle-kit";
import { config as loadEnv } from "./src/lib/env";

loadEnv();

export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.DATABASE_URL || "file:./data/restoran.db",
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  },
} satisfies Config;
