import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const hasDbUrl = Boolean(databaseUrl && databaseUrl.trim().length > 0);

// Provide a fallback connection string so importing this module never crashes when downloaded locally without a PostgreSQL server or .env file.
export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl || "postgresql://offline:offline@127.0.0.1:5432/offline_db",
    max: 10,
    connectionTimeoutMillis: 2000,
  });

if (process.env.NODE_ENV !== "production" && hasDbUrl) {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
