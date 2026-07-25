import SiteNav from "@/components/SiteNav";
import { loadData } from "@/lib/analytics";

export const dynamic = "force-dynamic";
const n = (v: number) => v.toLocaleString("ar-EG");

const ENDPOINTS = [
  ["GET /api/overview", "الملخص الوطني والملفات الإحصائية الكاملة لجميع المحافظات (JSON)."],
  ["GET /api/governorates", "مؤشرات المحافظات والنسب المئوية المستخرجة. يدعم إضافة ?format=csv لتنزيل ملف جدول."],
  ["GET /api/facilities", "السجل الشامل للمنشآت الصحية. الفلاتر المتاحة: الحالة، المحافظة، النوع، الخدمة، العجز الفني، البحث النصي، والترتيب التنازلي والتصاعدي. يدعم إضافة ?format=csv."],
  ["GET /api/attacks", "مسار الاعتداءات التاريخي على القطاع الطبي حسب السنوات. يدعم التصفية حسب المحافظة وإضافة ?format=csv."],
  ["GET /api/health", "فحص جاهزية واتصال قاعدة البيانات."],
];

const EXAMPLES = [
  ["المستشفيات التي تعمل بكامل طاقتها", "/api/facilities?status=fully_functional&type=hospital"],
  ["المنشآت المدمرة كلياً في حلب", "/api/facilities?status=destroyed&governorate=Aleppo"],
  ["المرافق الطبية التي تفتقر للكهرباء", "/api/facilities?gap=power"],
  ["المرافق التي تقدم خدمات التوليد والأمومة", "/api/facilities?service=svcMaternity"],
  ["ترتيب المرافق حسب العجز ونقص الأدوية", "/api/facilities?gap=medicine&sort=medicineStockLevel&dir=asc"],
  ["مؤشرات المحافظات المجمعة بصيغة CSV", "/api/governorates?format=csv"],
];

export default async function DataPage() {
  const d = await loadData();
  return (
    <>
      <SiteNav current="/data" />
      <main className="report mx-auto max-w-4xl px-5 py-8 text-right" dir="rtl">
        <h1 className="text-2xl font-bold text-stone-900">البيانات المفتوحة وواجهة البرمجة (API)</h1>
        <p className="mt-1 text-[13px] text-stone-600 leading-relaxed text-right">
          يتم توفير جميع المؤشرات والبيانات التفصيلية الواردة في هذا التقرير عبر واجهات برمجية مفتوحة ومجانية ومحدّثة بانتظام، بهدف تمكين المنظمات والهيئات الشريكة من ربطها وتضمينها داخل أدوات التخطيط وتخصيص الموارد الخاصة بها. تدعم الواجهات صيغ JSON وصيغة جداول CSV للتنزيل المباشر.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["عدد المرافق الصحية الموثقة", n(d.facs.length)],
            ["المحافظات المشمولة", n(d.govs.length)],
            ["سجلات الترصد الوبائي", n(d.burden.length)],
            ["سجلات الاعتداءات والهجمات", n(d.attacks.length)],
          ].map(([k, v]) => (
            <div key={k} className="rounded border border-slate-300 bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-bold text-slate-500">{k}</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{v}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-8">نقاط الاتصال البرمجية (Endpoints)</h2>
        <table>
          <thead>
            <tr>
              <th style={{ textAlign: "right" }}>نقطة الاتصال</th>
              <th style={{ textAlign: "right" }}>الوصف وعملية التصفية</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map(([e, desc]) => (
              <tr key={e}>
                <td className="whitespace-nowrap font-mono text-[11.5px] text-blue-800 font-bold" dir="ltr">{e}</td>
                <td>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mt-8">أمثلة على الاستعلام المباشر</h2>
        <ul className="space-y-2 text-[13px]">
          {EXAMPLES.map(([label, url]) => (
            <li key={url} className="border border-stone-200 bg-white px-3 py-2 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
              <span className="text-stone-700 font-medium">{label}</span>
              <a href={url} className="font-mono text-[11px] text-blue-800 underline hover:text-blue-600" dir="ltr">{url}</a>
            </li>
          ))}
        </ul>

        <h2 className="mt-8">التنزيل الجماعي للبيانات</h2>
        <div className="flex flex-wrap gap-2">
          {[
            ["تنزيل سجل المرافق بالكامل (CSV)", "/api/facilities?format=csv"],
            ["تنزيل مؤشرات المحافظات المجمعة (CSV)", "/api/governorates?format=csv"],
            ["تنزيل سجلات الاعتداءات الطبية (CSV)", "/api/attacks?format=csv"],
          ].map(([l, u]) => (
            <a key={u} href={u} className="border border-stone-400 bg-white px-3 py-1.5 text-[12px] hover:bg-stone-100 font-bold">{l}</a>
          ))}
        </div>

        <h2 className="mt-8">بنية الجداول وقاعدة البيانات</h2>
        <table>
          <thead>
            <tr>
              <th style={{ textAlign: "right" }}>اسم الجدول</th>
              <th style={{ textAlign: "right" }}>الحقول الرئيسية والمؤشرات</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-mono text-[11px] font-bold text-stone-800" dir="ltr">governorates</td>
              <td>المعرف، الاسم بالإنجليزية، الاسم بالعربية، عدد السكان، عدد النازحين داخلياً، تصنيف قيود الوصول، الإحداثيات</td>
            </tr>
            <tr>
              <td className="font-mono text-[11px] font-bold text-stone-800" dir="ltr">facilities</td>
              <td>المعرف، معرف المحافظة، المنطقة الإدارية، النوع، الحالة، سنة التضرر، الأسرة، الأطباء، الممرضين، سيارات الإسعاف، توفر الكهرباء، توفر المياه، كفاية المعدات، نسبة توفر مخزون الأدوية، عدد المرضى شهرياً، التعداد السكاني للتغطية، الأعلام الخدمية لـ svc_*، الإحداثيات، الملاحظات الإنسانية</td>
            </tr>
            <tr>
              <td className="font-mono text-[11px] font-bold text-stone-800" dir="ltr">disease_burden</td>
              <td>المحافظة، اسم المرض، عدد الحالات لكل 100 ألف نسمة، الاتجاه العام للمرض</td>
            </tr>
            <tr>
              <td className="font-mono text-[11px] font-bold text-stone-800" dir="ltr">attacks</td>
              <td>المحافظة، السنة، عدد الاعتداءات، عدد المنشآت الطبية المستهدفة، عدد الشهداء القتلى من الكوادر الطبية والتمريضية</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 border border-stone-400 bg-stone-50 p-4 text-[12px] leading-relaxed text-stone-700">
          <strong>ملاحظة هامة.</strong> تم تصميم وهيكلة هذه البيانات بالاعتماد على معايير التقارير الطبية الإنسانية المعتمدة عالمياً (مثل الاستجابة الطارئة HeRAMS وترصد الأمراض السارية EWARS وبلاغات حماية الكوادر والمنشآت). يرجى استيراد البيانات الحقيقية وتحديث جداول قاعدة البيانات عند النشر التشغيلي المباشر للشركاء على الأرض.
        </div>
      </main>
    </>
  );
}
