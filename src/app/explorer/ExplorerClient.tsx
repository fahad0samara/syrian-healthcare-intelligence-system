"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { slugify } from "@/lib/slug";
import type { MapGov } from "@/components/DamageMap";

const DamageMap = dynamic(() => import("@/components/DamageMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse bg-stone-200" />,
});

export type Row = {
  id: number;
  name: string;
  governorate: string;
  governorateEn: string;
  district: string;
  type: string;
  status: string;
  beds: number;
  doctors: number;
  nurses: number;
  ambulances: number;
  electricity: boolean;
  water: boolean;
  equipmentAdequate: boolean;
  medicineStockLevel: number;
  monthlyPatients: number;
  catchmentPopulation: number;
  damageYear: number | null;
  svcSurgery: boolean;
  svcMaternity: boolean;
  svcIcu: boolean;
  svcDialysis: boolean;
  svcVaccination: boolean;
  svcMentalHealth: boolean;
  lat: number;
  lng: number;
  notes: string;
};

const STATUS_LABELS: Record<string, string> = {
  all: "جميع الحالات التشغيلية",
  fully_functional: "يعمل بكامل طاقته",
  partially_functional: "يعمل جزئياً",
  damaged: "متضرر بسبب الحرب",
  destroyed: "مدمر بالكامل",
};

const TYPE_LABELS: Record<string, string> = {
  all: "جميع أنواع المنشآت",
  hospital: "مستشفى وطني",
  phc: "مركز رعاية أولية",
  field_hospital: "مستشفى ميداني",
};

const GAPS = [
  ["all", "بدون تصفية النقص"],
  ["power", "لا توجد كهرباء منتظمة"],
  ["water", "لا توجد مياه آمنة"],
  ["equipment", "معدات طبية غير كافية"],
  ["medicine", "مخزون الأدوية أقل من 40%"],
];

const SERVICES = [
  ["all", "جميع الخدمات"],
  ["svcSurgery", "الجراحة العامة والتخصصية"],
  ["svcMaternity", "الولادة ورعاية الأمومة"],
  ["svcIcu", "العناية المركزة"],
  ["svcDialysis", "غسيل الكلى"],
  ["svcVaccination", "التطعيمات اللقاحات الروتينية"],
  ["svcMentalHealth", "الصحة النفسية والدعم"],
];

const SORTS: [keyof Row, string][] = [
  ["name", "اسم المنشأة"],
  ["governorate", "المحافظة"],
  ["status", "الحالة"],
  ["beds", "الأسرة"],
  ["doctors", "الأطباء"],
  ["nurses", "الممرضين"],
  ["medicineStockLevel", "الأدوية %"],
  ["monthlyPatients", "المرضى شهرياً"],
];

const n = (v: number) => v.toLocaleString("ar-EG");

export default function ExplorerClient({ facilities, govs }: { facilities: Row[]; govs: MapGov[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [gov, setGov] = useState("all");
  const [type, setType] = useState("all");
  const [gap, setGap] = useState("all");
  const [service, setService] = useState("all");
  const [sort, setSort] = useState<keyof Row>("governorate");
  const [desc, setDesc] = useState(false);
  const [view, setView] = useState<"table" | "map">("table");
  const [page, setPage] = useState(0);
  const perPage = 25;

  const govOptions = useMemo(() => {
    const m = new Map<string, string>();
    facilities.forEach((f) => m.set(f.governorateEn, f.governorate));
    return Array.from(m, ([en, ar]) => ({ en, ar })).sort((a, b) => a.ar.localeCompare(b.ar, "ar"));
  }, [facilities]);

  const rows = useMemo(() => {
    let r = facilities.filter((f) => {
      if (status !== "all" && f.status !== status) return false;
      if (gov !== "all" && f.governorateEn !== gov) return false;
      if (type !== "all" && f.type !== type) return false;
      if (gap === "power" && f.electricity) return false;
      if (gap === "water" && f.water) return false;
      if (gap === "equipment" && f.equipmentAdequate) return false;
      if (gap === "medicine" && f.medicineStockLevel >= 40) return false;
      if (service !== "all" && !f[service as keyof Row]) return false;
      if (q && !`${f.name} ${f.district} ${f.governorate}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    r = [...r].sort((a, b) => {
      const av = a[sort];
      const bv = b[sort];
      const c = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return desc ? -c : c;
    });
    return r;
  }, [facilities, status, gov, type, gap, service, q, sort, desc]);

  const totals = {
    beds: rows.reduce((a, r) => a + r.beds, 0),
    doctors: rows.reduce((a, r) => a + r.doctors, 0),
    nurses: rows.reduce((a, r) => a + r.nurses, 0),
    catchment: rows.reduce((a, r) => a + r.catchmentPopulation, 0),
  };

  const pageRows = rows.slice(page * perPage, page * perPage + perPage);
  const pages = Math.max(1, Math.ceil(rows.length / perPage));

  const csvUrl = `/api/facilities?format=csv&status=${status}&governorate=${encodeURIComponent(gov)}&type=${type}&gap=${gap}&service=${service}&q=${encodeURIComponent(q)}`;

  const sel = "border border-slate-300 bg-white px-2.5 py-1.5 text-[12px] text-slate-800 rounded shadow-sm outline-none";

  return (
    <div className="mt-5" dir="rtl">
      <div className="flex flex-wrap items-center gap-2 border border-slate-300 bg-slate-50 p-3.5 rounded shadow-sm">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(0); }}
          placeholder="ابحث عن اسم المنشأة، المنطقة، أو المحافظة..."
          className={`${sel} min-w-[240px] flex-1 text-right font-medium`}
        />
        <select value={gov} onChange={(e) => { setGov(e.target.value); setPage(0); }} className={sel}>
          <option value="all">جميع المحافظات</option>
          {govOptions.map((g) => <option key={g.en} value={g.en}>{g.ar}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} className={sel}>
          {Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select value={type} onChange={(e) => { setType(e.target.value); setPage(0); }} className={sel}>
          {Object.entries(TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select value={gap} onChange={(e) => { setGap(e.target.value); setPage(0); }} className={sel}>
          {GAPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={service} onChange={(e) => { setService(e.target.value); setPage(0); }} className={sel}>
          {SERVICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button
          onClick={() => { setQ(""); setStatus("all"); setGov("all"); setType("all"); setGap("all"); setService("all"); setPage(0); }}
          className="border border-slate-400 bg-white px-3.5 py-1.5 text-[12px] hover:bg-slate-100 font-bold rounded shadow-sm"
        >
          إعادة تعيين
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-[12px] bg-white p-3 border border-slate-200 rounded shadow-sm">
        <div className="flex flex-wrap gap-4 text-slate-700 font-medium">
          <span>المرافق المشمولة: <strong className="text-slate-900 font-bold">{n(rows.length)}</strong> منشأة</span>
          <span>الأسرة: <strong className="text-slate-900 font-bold">{n(totals.beds)}</strong> سرير</span>
          <span>الأطباء: <strong className="text-slate-900 font-bold">{n(totals.doctors)}</strong> طبيب</span>
          <span>الممرضون: <strong className="text-slate-900 font-bold">{n(totals.nurses)}</strong> ممرض</span>
          <span>السكان المغطون: <strong className="text-slate-900 font-bold">{n(totals.catchment)}</strong> نسمة</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView("table")} className={`rounded border px-3.5 py-1 text-[12.5px] font-bold ${view === "table" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>جدول البيانات</button>
          <button onClick={() => setView("map")} className={`rounded border px-3.5 py-1 text-[12.5px] font-bold ${view === "map" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}`}>الخريطة الجغرافية</button>
          <a href={csvUrl} className="rounded border border-slate-300 bg-white px-3.5 py-1 hover:bg-slate-50 font-bold text-slate-700">تصدير CSV</a>
        </div>
      </div>

      {view === "map" ? (
        <div className="mt-3">
          <DamageMap facilities={rows} govs={govs} height={480} compact />
          <p className="mt-2 text-[11px] text-stone-500 text-right">الخريطة تعرض حالياً الفلاتر النشطة ({n(rows.length)} منشأة صحية).</p>
        </div>
      ) : (
        <>
          <div className="report mt-3 overflow-x-auto border border-stone-300 bg-white">
            <table>
              <thead>
                <tr>
                  {SORTS.map(([k, label]) => (
                    <th
                      key={k}
                      onClick={() => { if (sort === k) setDesc(!desc); else { setSort(k); setDesc(false); } }}
                      className="cursor-pointer select-none hover:bg-stone-200 text-right"
                    >
                      {label}{sort === k ? (desc ? " ▼" : " ▲") : ""}
                    </th>
                  ))}
                  <th className="text-right">البنية التحتية</th>
                  <th className="text-right">الخدمات الطبية المتاحة</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((f) => {
                  return (
                    <tr key={f.id}>
                      <td>
                        <span className="font-semibold text-stone-900">{f.name}</span>
                        <div className="text-[10px] text-stone-500">المنطقة: {f.district}{f.damageYear ? ` · العام المتضرر فيه: ${n(f.damageYear)}` : ""}</div>
                      </td>
                      <td>
                        <Link href={`/governorates/${slugify(f.governorateEn)}`} className="underline decoration-stone-300 hover:decoration-stone-800 text-red-800 font-medium">
                          {f.governorate}
                        </Link>
                      </td>
                      <td>
                        <span
                          className="inline-block px-1.5 py-0.5 text-[10px] font-semibold text-white"
                          style={{
                            background:
                              f.status === "fully_functional" ? "#15803d" :
                              f.status === "partially_functional" ? "#b45309" :
                              f.status === "damaged" ? "#c2410c" : "#b91c1c",
                          }}
                        >
                          {STATUS_LABELS[f.status] || f.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="tabular-nums font-medium">{n(f.beds)}</td>
                      <td className="tabular-nums font-medium">{n(f.doctors)}</td>
                      <td className="tabular-nums font-medium">{n(f.nurses)}</td>
                      <td className={`tabular-nums font-medium ${f.medicineStockLevel < 40 ? "font-bold text-red-700" : ""}`}>{n(f.medicineStockLevel)}%</td>
                      <td className="tabular-nums font-medium">{n(f.monthlyPatients)}</td>
                      <td className="whitespace-nowrap text-[11px]">
                        <span className={f.electricity ? "text-green-800" : "text-red-700"} title={f.electricity ? "الكهرباء متوفرة" : "لا توجد كهرباء"}>⚡ كهرباء</span>{" "}
                        <span className={f.water ? "text-green-800" : "text-red-700"} title={f.water ? "المياه متوفرة" : "لا توجد مياه آمنة"}>💧 مياه</span>{" "}
                        <span className={f.equipmentAdequate ? "text-green-800" : "text-red-700"} title={f.equipmentAdequate ? "المعدات كافية" : "نقص في المعدات"}>🛠 معدات</span>
                      </td>
                      <td className="text-[10px] text-stone-600">
                        {[
                          f.svcSurgery && "جراحة",
                          f.svcMaternity && "أمومة وتوليد",
                          f.svcIcu && "عناية مركزة",
                          f.svcDialysis && "غسيل كلى",
                          f.svcVaccination && "لقاحات",
                          f.svcMentalHealth && "دعم نفسي",
                        ].filter(Boolean).join(", ") || "—"}
                      </td>
                    </tr>
                  );
                })}
                {!pageRows.length && (
                  <tr><td colSpan={10} className="py-6 text-center text-stone-500">لا توجد منشآت مطابقة للفلاتر المحددة.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center justify-between text-[12px]">
            <span className="text-stone-500">الصفحة {n(page + 1)} من {n(pages)}</span>
            <div className="flex gap-2">
              <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="border border-stone-300 bg-white px-3 py-1 disabled:opacity-40 font-bold">السابق</button>
              <button disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="border border-stone-300 bg-white px-3 py-1 disabled:opacity-40 font-bold">التالي</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
