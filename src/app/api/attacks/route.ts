import { NextResponse } from "next/server";
import { loadData, attackTimeline } from "@/lib/analytics";
import { csvResponse } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const d = await loadData();
  const govName = new Map(d.govs.map((g) => [g.id, g.name]));
  const gov = p.get("governorate");
  const govId = gov ? d.govs.find((g) => g.name.toLowerCase() === gov.toLowerCase())?.id : undefined;

  if (p.get("format") === "csv") {
    return csvResponse(
      d.attacks.filter((a) => (govId ? a.governorateId === govId : true)).map((a) => ({
        governorate: govName.get(a.governorateId),
        governorate_ar: d.govs.find((g) => g.id === a.governorateId)?.nameAr ?? "",
        year: a.year,
        incidents: a.incidents,
        facilities_hit: a.facilitiesHit,
        health_workers_killed: a.healthWorkersKilled,
      })),
      "syria-attacks-on-healthcare.csv",
    );
  }
  return NextResponse.json({ timeline: attackTimeline(d, govId) });
}
