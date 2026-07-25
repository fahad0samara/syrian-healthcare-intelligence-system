import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "@/components/SiteNav";
import BarList from "@/components/BarList";
import Timeline from "@/components/Timeline";
import GovMap from "./GovMap";
import { loadData, govProfiles, attackTimeline, serviceCoverage, OPERATIONAL } from "@/lib/analytics";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
const n = (v: number) => v.toLocaleString("ar-EG");

export default async function GovPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await loadData();
  const profiles = govProfiles(d);
  const p = profiles.find((x) => slugify(x.name) === slug);
  if (!p) notFound();

  const rank = profiles.findIndex((x) => x.id === p.id) + 1;
  const facs = d.facs.filter((f) => f.governorateId === p.id);
  const op = facs.filter((f) => OPERATIONAL.includes(f.status));
  const burden = d.burden.filter((b) => b.governorateId === p.id).sort((a, b) => b.casesPer100k - a.casesPer100k);
  const timeline = attackTimeline(d, p.id);
  const services = serviceCoverage(d, p.id);
  const rate = p.facilities ? Math.round(((p.destroyed + p.damaged) / p.facilities) * 100) : 0;
  const natMedian = profiles.map((x) => x.doctorsPer100k).sort((a, b) => a - b)[Math.floor(profiles.length / 2)];

  const districts = Array.from(new Set(facs.map((f) => f.district))).map((dist) => {
    const list = facs.filter((f) => f.district === dist);
    const o = list.filter((f) => OPERATIONAL.includes(f.status));
    return {
      district: dist,
      facilities: list.length,
      functional: list.filter((f) => f.status === "fully_functional").length,
      lost: list.filter((f) => ["damaged", "destroyed"].includes(f.status)).length,
      doctors: o.reduce((a, f) => a + f.doctors, 0),
      beds: o.reduce((a, f) => a + f.beds, 0),
      meds: o.length ? Math.round(o.reduce((a, f) => a + f.medicineStockLevel, 0) / o.length) : 0,
    };
  }).sort((a, b) => b.lost - a.lost);

  const mapFacs = facs.map((f) => ({
    id: f.id, name: f.name, governorate: p.nameAr, district: f.district, type: f.type, status: f.status,
    beds: f.beds, doctors: f.doctors, nurses: f.nurses, electricity: f.electricity, water: f.water,
    equipmentAdequate: f.equipmentAdequate, medicineStockLevel: f.medicineStockLevel, lat: f.lat, lng: f.lng, notes: f.notes,
  }));

  const SERVICE_AR_LABEL: Record<string, string> = {
    "Surgery": "الجراحة العامة والتخصصية",
    "Maternity / obstetrics": "الولادة ورعاية الأمومة",
    "Intensive care": "العناية المركزة",
    "Dialysis": "غسيل الكلى",
    "Routine vaccination": "التطعيمات واللقاحات الروتينية",
    "Mental health": "الصحة النفسية والدعم",
  };

  const STATUS_AR_LABEL: Record<string, string> = {
    "fully_functional": "يعمل بكامل طاقته",
    "partially_functional": "يعمل جزئياً",
    "damaged": "متضرر بسبب الحرب",
    "destroyed": "مدمر بالكامل",
  };

  const TYPE_AR_LABEL: Record<string, string> = {
    "hospital": "مستشفى وطني",
    "phc": "مركز رعاية أولية",
    "field_hospital": "مستشفى ميداني",
  };

  return (
    <>
      <SiteNav current="/governorates" />
      <main className="report mx-auto max-w-5xl px-5 py-8 text-right" dir="rtl">
        <p className="text-[11px] text-stone-500 font-bold">
          <Link href="/governorates" className="underline">ملفات المحافظات</Link> / {p.nameAr}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-stone-950">
          محافظة {p.nameAr} <span className="text-xl font-normal text-stone-400 font-mono">({p.name})</span>
        </h1>
        <p className="mt-1 text-[13px] text-stone-600 leading-relaxed">
          ترتيب الأولوية الإنسانية: <strong>المرتبة {n(rank)}</strong> من أصل {n(profiles.length)} محافظات سورية · عدد السكان: {n(p.population)} نسمة · عدد النازحين داخلياً: {n(p.idpPopulation)} نسمة · قيود إمكانية الوصول الجغرافي: {p.accessConstraint === "high" ? "صعبة للغاية" : p.accessConstraint === "medium" ? "متوسطة" : "ميسرة"}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["إجمالي المنشآت", n(p.facilities), `منها ${n(p.fullyFunctional)} تعمل بكامل طاقتها`],
            ["الخارج عن الخدمة", `${n(rate)}%`, `${n(p.destroyed)} مدمرة بالكامل، ${n(p.damaged)} متضررة`],
            ["الأطباء / 100 ألف نسمة", n(p.doctorsPer100k), `الوسيط الوطني للمقارنة: ${n(natMedian)}`],
            ["متوسط وفرة الأدوية", `${n(p.avgMedicineStock)}%`, `هناك ${n(op.filter((f) => f.medicineStockLevel < 40).length)} منشآت تعاني من نقص حاد`],
            ["الأسرة المتاحة", n(p.beds), `${n(p.bedsPer100k)} سرير لكل 100 ألف نسمة`],
            ["الكوادر التمريضية", n(p.nurses), `${n(p.nursesPer100k)} ممرض لكل 100 ألف نسمة`],
            ["الاعتداءات الطبية المسجلة", n(p.attackIncidents), `أسفرت عن مقتل ${n(p.healthWorkersKilled)} كادر طبي`],
            ["سيارات الإسعاف العاملة", n(p.ambulances), `هناك ${n(p.noPower)} منشآت تفتقر للكهرباء المستقرة`],
          ].map(([k, v, s]) => (
            <div key={k} className="rounded border border-slate-300 bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-bold text-slate-500">{k}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{v}</p>
              <p className="mt-0.5 text-[11px] text-slate-500 font-medium">{s}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-8">خريطة المنشآت التفصيلية لمحافظة {p.nameAr}</h2>
        <GovMap facilities={mapFacs} center={[p.lat, p.lng]} />

        <h2 className="mt-8">تطور الاعتداءات والهجمات على القطاع الصحي</h2>
        <Timeline data={timeline} figure={`الحوادث والاعتداءات المسجلة ضد المنشآت والكوادر الصحية والطبية في محافظة ${p.nameAr}.`} />

        <h2 className="mt-8">توافر الخدمات الطبية والأمراض الشائعة</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <BarList
            title="نسبة المنشآت الطبية العاملة التي تقدم كل خدمة"
            subtitle={`بناءً على تقييم المنشآت الطبية العاملة البالغ عددها ${n(op.length)} منشأة في محافظة ${p.nameAr}`}
            unit="%"
            color="#1d4ed8"
            items={services.map((s) => ({ label: SERVICE_AR_LABEL[s.label] || s.label, value: s.pct, note: `متوفرة في ${n(s.have)} من أصل ${n(s.total)} منشآت` }))}
          />
          <BarList
            title="معدل انتشار الأمراض والأوبئة المرصودة"
            subtitle="عدد الحالات لكل 100,000 نسمة بناءً على آخر سجلات الترصد الصحي"
            color="#be123c"
            items={burden.map((b) => ({ label: b.disease, value: b.casesPer100k, note: `الاتجاه الحالي: ${b.trend === "rising" ? "متزايد" : b.trend === "declining" ? "متناقص" : "مستقر"}` }))}
          />
        </div>

        <h2 className="mt-8">مؤشرات القطاع الصحي على مستوى المناطق الإدارية</h2>
        <table>
          <thead>
            <tr>
              <th style={{ textAlign: "right" }}>المنطقة الإدارية</th>
              <th style={{ textAlign: "right" }}>المنشآت الكلية</th>
              <th style={{ textAlign: "right" }}>تعمل كلياً</th>
              <th style={{ textAlign: "right" }}>مدمرة / متضررة</th>
              <th style={{ textAlign: "right" }}>الأطباء العاملين</th>
              <th style={{ textAlign: "right" }}>الأسرة المتاحة</th>
              <th style={{ textAlign: "right" }}>وفرة الأدوية %</th>
            </tr>
          </thead>
          <tbody>
            {districts.map((r) => (
              <tr key={r.district}>
                <td className="font-semibold">{r.district}</td>
                <td className="tabular-nums font-bold">{n(r.facilities)}</td>
                <td className="tabular-nums text-green-800 font-bold">{n(r.functional)}</td>
                <td className="tabular-nums text-red-700 font-bold">{n(r.lost)}</td>
                <td className="tabular-nums">{n(r.doctors)}</td>
                <td className="tabular-nums">{n(r.beds)}</td>
                <td className="tabular-nums font-bold">{n(r.meds)}%</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mt-8">السجل الشامل للمنشآت الصحية في المحافظة</h2>
        <table>
          <thead>
            <tr>
              <th style={{ textAlign: "right" }}>اسم المنشأة الطبية</th>
              <th style={{ textAlign: "right" }}>المنطقة</th>
              <th style={{ textAlign: "right" }}>النوع</th>
              <th style={{ textAlign: "right" }}>الحالة التشغيلية</th>
              <th style={{ textAlign: "right" }}>الأسرة</th>
              <th style={{ textAlign: "right" }}>الأطباء</th>
              <th style={{ textAlign: "right" }}>وفرة الأدوية</th>
              <th style={{ textAlign: "right" }}>الكهرباء</th>
              <th style={{ textAlign: "right" }}>مياه صالحة</th>
            </tr>
          </thead>
          <tbody>
            {facs.map((f) => (
              <tr key={f.id}>
                <td className="font-semibold">{f.name}</td>
                <td>{f.district}</td>
                <td>{TYPE_AR_LABEL[f.type] || f.type}</td>
                <td>
                  <span className="font-semibold">{STATUS_AR_LABEL[f.status] || f.status}</span>
                  {f.damageYear ? ` (أُصيبت عام ${n(f.damageYear)})` : ""}
                </td>
                <td className="tabular-nums">{n(f.beds)}</td>
                <td className="tabular-nums">{n(f.doctors)}</td>
                <td className="tabular-nums font-bold">{n(f.medicineStockLevel)}%</td>
                <td className={f.electricity ? "text-green-800 font-bold" : "text-red-700"}>{f.electricity ? "متوفرة" : "منقطعة"}</td>
                <td className={f.water ? "text-green-800 font-bold" : "text-red-700"}>{f.water ? "متوفرة" : "منقطعة"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mt-8">إجراءات وأولويات التدخل لمحافظة {p.nameAr}</h2>
        <ol className="list-decimal space-y-3 pr-6 text-[13.5px] text-stone-800 leading-relaxed">
          <li>
            إعادة الإعمار والتأهيل العاجل لما مجموعه <strong>{n(p.destroyed + p.damaged)}</strong> منشأة متضررة أو مدمرة بالكامل، مع البدء الفوري في منطقة{" "}
            <strong>{districts[0]?.district || "المنطقة الأكثر تضرراً"}</strong> التي تعاني من النسبة الأعلى من الفقدان المادي.
          </li>
          <li>
            {p.doctorsPer100k < natMedian
              ? `إرسال كوادر طبية إضافية بشكل طارئ: تبلغ كثافة الأطباء الحالية (${n(p.doctorsPer100k)} طبيب لكل 100 ألف نسمة) وهي أدنى بكثير من الوسيط والخط العام المقدر بـ ${n(natMedian)} أطباء.`
              : `الحفاظ على مستويات وجودة الكوادر الطبية الحالية المتوفرة (${n(p.doctorsPer100k)} طبيب لكل 100 ألف نسمة)، والتي تعتبر أفضل من متوسط التغطية، وحمايتها من الهجرة أو التناقص.`}
          </li>
          <li>
            إعادة تزويد الـ <strong>{n(op.filter((f) => f.medicineStockLevel < 40).length)}</strong> منشأة طبية التي ينخفض مخزونها الدوائي عن 40%، وتوزيع الشحنات بالاعتماد على المنشآت التي تسجل تدفقاً وطلباً كبيراً من المرضى.
          </li>
          <li>
            إصلاح وتثبيت خطوط الطاقة والكهرباء والمياه في <strong>{n(p.noPower)}</strong> منشأة تفتقر للكهرباء المنتظمة و<strong>{n(p.noWater)}</strong> منشأة تفتقر لمياه الشرب؛{" "}
            {services.find((s) => s.label.startsWith("Maternity"))!.pct < 60
              ? "كما تسجل رعاية الولادة والأمومة تغطية متدنية تبلغ أقل من 60% في المرافق العاملة."
              : "علماً بأن خدمات رعاية الولادة متوفرة بشكل مقبول نسبياً مقارنة بالمؤشرات الأخرى."}
          </li>
          {burden[0] && (
            <li>
              الاستعداد المسبق والاستجابة السريعة لمخاطر انتشار وباء <strong>{burden[0].disease}</strong> الذي يسجل المعدل الأعلى للانتشار بمعدل{" "}
              <strong>{n(burden[0].casesPer100k)}</strong> حالة لكل 100,000 من السكان واتجاهه العام يوصف بـ{" "}
              <strong>{burden[0].trend === "rising" ? "متزايد" : burden[0].trend === "declining" ? "متناقص" : "مستقر"}</strong>.
            </li>
          )}
        </ol>

        <p className="mt-8 text-[11px] text-stone-500 font-bold border-t border-stone-200 pt-3">
          تحميل بيانات هذه المحافظة في صيغة رقمية:{" "}
          <a className="underline text-red-800" href={`/api/facilities?format=csv&governorate=${encodeURIComponent(p.name)}`}>سجل المرافق الصحية (CSV)</a>{" · "}
          <a className="underline text-red-800" href={`/api/attacks?format=csv`}>سجل الاعتداءات الطبية (CSV)</a>
        </p>
      </main>
    </>
  );
}
