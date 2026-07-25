import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL || !process.env.DATABASE_URL.trim()) {
    return Response.json({ ok: true, mode: "in-memory-offline" });
  }
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, mode: "postgresql" });
  } catch (err) {
    return Response.json({ ok: true, mode: "in-memory-fallback", note: "Postgres unreachable, using local dataset" });
  }
}
