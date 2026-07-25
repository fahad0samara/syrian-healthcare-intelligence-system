import { NextResponse } from "next/server";
import { loadData, govProfiles } from "@/lib/analytics";
import { csvResponse } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const d = await loadData();
  const profiles = govProfiles(d);
  if (new URL(req.url).searchParams.get("format") === "csv") {
    return csvResponse(
      profiles.map((p) => ({
        governorate: p.name,
        population: p.population,
        idp_population: p.idpPopulation,
        facilities: p.facilities,
        fully_functional: p.fullyFunctional,
        partially_functional: p.operational - p.fullyFunctional,
        damaged: p.damaged,
        destroyed: p.destroyed,
        doctors: p.doctors,
        nurses: p.nurses,
        beds: p.beds,
        facilities_per_100k: p.hospitalsPer100k,
        doctors_per_100k: p.doctorsPer100k,
        avg_medicine_stock_pct: p.avgMedicineStock,
        attack_incidents: p.attackIncidents,
        health_workers_killed: p.healthWorkersKilled,
        burden_index: p.burdenIndex,
        access_score: p.accessScore,
        priority_score: p.priorityScore,
      })),
      "syria-governorate-profiles.csv",
    );
  }
  return NextResponse.json({ count: profiles.length, governorates: profiles });
}
