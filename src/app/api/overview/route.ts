import { NextResponse } from "next/server";
import { nationalSummary } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await nationalSummary());
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
