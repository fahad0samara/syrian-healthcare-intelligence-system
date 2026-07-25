import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import { loadData, govProfiles } from "@/lib/analytics";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
const n = (v: number) => v.toLocaleString("ar-EG");

export default async function GovIndex() {
  const d = await loadData();
  const profiles = govProfiles(d);

  return (
    <>
      <SiteNav current="/governorates" />
      <main className="mx-auto max-w-6xl px-5 py-8" dir="rtl">
        <h1 className="text-2xl font-bold text-stone-900">ملفات المحافظات الصحية</h1>
        <p className="mt-1 max-w-3xl text-[13px] text-stone-600 leading-relaxed text-right">
          ملفات تحليلية مخصصة للمحافظات السورية الأربع عشرة، مرتبة تنازلياً حسب شدة الاحتياج الطبي والإنساني غير الملبى. يتضمن كل ملف خريطة للمنشآت، وإحصاءات الاستهداف والأضرار، وكثافة الكوادر البشرية، وأبرز الأمراض السارية والتوصيات المباشرة.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p, i) => {
            const rate = p.facilities ? Math.round(((p.destroyed + p.damaged) / p.facilities) * 100) : 0;
            return (
              <Link
                key={p.id}
                href={`/governorates/${slugify(p.name)}`}
                className="rounded border border-slate-300 bg-white p-4 shadow-sm transition hover:border-slate-900 hover:shadow-md text-right block"
              >
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-2">
                  <h2 className="text-[16px] font-bold text-slate-900">{p.nameAr}</h2>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">الأولوية {n(i + 1)}</span>
                </div>
                <p className="mt-2 text-[12px] text-slate-500 font-medium">الاسم الدولي: {p.name} · السكان: {n(p.population)} نسمة</p>
                <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-[12px] border-t border-slate-100 pt-2.5">
                  <dt className="text-slate-500">المنشآت المشمولة</dt>
                  <dd className="text-left font-bold text-slate-900 tabular-nums">{n(p.facilities)}</dd>
                  
                  <dt className="text-slate-500">تعطلت بسبب الحرب</dt>
                  <dd className="text-left font-bold text-red-700 tabular-nums">{n(rate)}%</dd>
                  
                  <dt className="text-slate-500">طبيب لكل 100 ألف</dt>
                  <dd className="text-left font-medium text-slate-800 tabular-nums">{n(p.doctorsPer100k)}</dd>
                  
                  <dt className="text-slate-500">وفرة الأدوية</dt>
                  <dd className="text-left font-medium text-slate-800 tabular-nums">{n(p.avgMedicineStock)}%</dd>
                  
                  <dt className="text-slate-500 font-semibold">مؤشر الأولوية</dt>
                  <dd className="text-left font-bold text-red-800 tabular-nums">{n(p.priorityScore)}</dd>
                </dl>
                <div className="mt-3.5 h-[6px] bg-slate-100 rounded-sm">
                  <div className="h-[6px] bg-red-700 rounded-sm" style={{ width: `${Math.min(100, (p.priorityScore / (profiles[0].priorityScore || 1)) * 100)}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
