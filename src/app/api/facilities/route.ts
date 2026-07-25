import { NextResponse } from "next/server";
import { loadData, SERVICES } from "@/lib/analytics";
import { csvResponse } from "@/lib/csv";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const status = p.get("status") ?? "all";
  const gov = p.get("governorate") ?? "all";
  const type = p.get("type") ?? "all";
  const service = p.get("service") ?? "all";
  const gap = p.get("gap") ?? "all"; // power | water | equipment | medicine
  const search = (p.get("q") ?? "").toLowerCase();
  const sort = p.get("sort") ?? "governorate";
  const dir = p.get("dir") === "desc" ? -1 : 1;

  const d = await loadData();
  const govName = new Map(d.govs.map((g) => [g.id, g.name]));
  const govNameAr = new Map(d.govs.map((g) => [g.id, g.nameAr]));
  let rows = d.facs.map((f) => ({
    ...f,
    governorate: govName.get(f.governorateId) ?? "",
    governorateAr: govNameAr.get(f.governorateId) ?? "",
  }));

  if (status !== "all") rows = rows.filter((r) => r.status === status);
  if (gov !== "all") rows = rows.filter((r) => r.governorate === gov || r.governorateAr === gov);
  if (type !== "all") rows = rows.filter((r) => r.type === type);
  if (service !== "all") {
    const key = SERVICES.find((s) => s.key === service)?.key;
    if (key) rows = rows.filter((r) => r[key]);
  }
  if (gap === "power") rows = rows.filter((r) => !r.electricity);
  if (gap === "water") rows = rows.filter((r) => !r.water);
  if (gap === "equipment") rows = rows.filter((r) => !r.equipmentAdequate);
  if (gap === "medicine") rows = rows.filter((r) => r.medicineStockLevel < 40);
  if (search)
    rows = rows.filter(
      (r) =>
        r.name.toLowerCase().includes(search) ||
        r.district.toLowerCase().includes(search) ||
        r.governorate.toLowerCase().includes(search) ||
        r.governorateAr.includes(search),
    );

  rows.sort((a, b) => {
    const av = a[sort as keyof typeof a];
    const bv = b[sort as keyof typeof b];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    return String(av ?? "").localeCompare(String(bv ?? "")) * dir;
  });

  if (p.get("format") === "csv") {
    return csvResponse(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        governorate: r.governorate,
        governorate_ar: r.governorateAr,
        district: r.district,
        type: r.type,
        status: r.status,
        damage_year: r.damageYear ?? "",
        beds: r.beds,
        doctors: r.doctors,
        nurses: r.nurses,
        ambulances: r.ambulances,
        electricity: r.electricity,
        water: r.water,
        equipment_adequate: r.equipmentAdequate,
        medicine_stock_pct: r.medicineStockLevel,
        monthly_patients: r.monthlyPatients,
        catchment_population: r.catchmentPopulation,
        surgery: r.svcSurgery,
        maternity: r.svcMaternity,
        icu: r.svcIcu,
        dialysis: r.svcDialysis,
        vaccination: r.svcVaccination,
        mental_health: r.svcMentalHealth,
        lat: r.lat,
        lng: r.lng,
      })),
      "syria-health-facilities.csv",
    );
  }

  return NextResponse.json({
    count: rows.length,
    totals: {
      beds: rows.reduce((a, r) => a + r.beds, 0),
      doctors: rows.reduce((a, r) => a + r.doctors, 0),
      nurses: rows.reduce((a, r) => a + r.nurses, 0),
      catchment: rows.reduce((a, r) => a + r.catchmentPopulation, 0),
    },
    governorates: d.govs.map((g) => g.name).sort(),
    facilities: rows,
  });
}
