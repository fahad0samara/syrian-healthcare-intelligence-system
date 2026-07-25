import Link from "next/link";
import ReportMap from "@/components/ReportMap";
import BarList from "@/components/BarList";
import Timeline from "@/components/Timeline";
import { StatusStack, BurdenAccessQuadrant } from "@/components/Charts";
import SiteNav from "@/components/SiteNav";
import PrintButton from "@/components/PrintButton";
import { loadData, govProfiles, OPERATIONAL, attackTimeline, serviceCoverage } from "@/lib/analytics";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

const n = (v: number) => v.toLocaleString("ar-EG");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export default async function ReportPage() {
  const d = await loadData();
  const profiles = govProfiles(d);
  const govName = new Map(d.govs.map((g) => [g.id, g.name]));
  const govNameAr = new Map(d.govs.map((g) => [g.id, g.nameAr]));

  const total = d.facs.length;
  const destroyed = d.facs.filter((f) => f.status === "destroyed");
  const damaged = d.facs.filter((f) => f.status === "damaged");
  const partial = d.facs.filter((f) => f.status === "partially_functional");
  const full = d.facs.filter((f) => f.status === "fully_functional");
  const population = d.govs.reduce((a, g) => a + g.population, 0);
  const idps = d.govs.reduce((a, g) => a + g.idpPopulation, 0);
  const bedsLost = [...destroyed, ...damaged].reduce((a, f) => a + Math.max(f.beds, 20), 0);
  const op = d.facs.filter((f) => OPERATIONAL.includes(f.status));
  const noPower = op.filter((f) => !f.electricity);
  const noWater = op.filter((f) => !f.water);
  const noEquip = op.filter((f) => !f.equipmentAdequate);
  const lowMeds = op.filter((f) => f.medicineStockLevel < 40);

  const mapFacilities = d.facs.map((f) => ({
    id: f.id,
    name: f.name,
    governorate: govNameAr.get(f.governorateId) ?? "",
    district: f.district,
    type: f.type,
    status: f.status,
    beds: f.beds,
    doctors: f.doctors,
    nurses: f.nurses,
    electricity: f.electricity,
    water: f.water,
    equipmentAdequate: f.equipmentAdequate,
    medicineStockLevel: f.medicineStockLevel,
    lat: f.lat,
    lng: f.lng,
    notes: f.notes,
  }));

  const mapGovs = profiles.map((p) => ({
    id: p.id,
    name: p.name,
    nameAr: p.nameAr,
    lat: p.lat,
    lng: p.lng,
    destroyed: p.destroyed,
    damaged: p.damaged,
    facilities: p.facilities,
    destructionRate: p.facilities ? (p.destroyed + p.damaged) / p.facilities : 0,
  }));

  const timeline = attackTimeline(d);
  const services = serviceCoverage(d);
  const totalIncidents = timeline.reduce((a, t) => a + t.incidents, 0);
  const totalKilled = timeline.reduce((a, t) => a + t.healthWorkersKilled, 0);
  const peak = [...timeline].sort((a, b) => b.incidents - a.incidents)[0];

  const worstDestruction = [...profiles].sort(
    (a, b) => (b.destroyed + b.damaged) / (b.facilities || 1) - (a.destroyed + a.damaged) / (a.facilities || 1),
  );
  const lowestCoverage = [...profiles].sort((a, b) => a.hospitalsPer100k - b.hospitalsPer100k);
  const lowestStaff = [...profiles].sort((a, b) => a.doctorsPer100k - b.doctorsPer100k);
  const worstMeds = [...profiles].sort((a, b) => a.avgMedicineStock - b.avgMedicineStock);
  const worstUtilities = [...profiles].sort(
    (a, b) => b.noPower + b.noWater + b.noEquip - (a.noPower + a.noWater + a.noEquip),
  );

  const kpis: [string, string, string][] = [
    ["إجمالي عدد السكان المشمولين بالتقرير", n(population), "14 محافظة سورية"],
    ["النازحون داخلياً", n(idps), `${pct(idps, population)}% من إجمالي السكان`],
    ["المنشآت الصحية التي تم تقييمها", n(total), "مستشفيات، مراكز رعاية أولية، مشافي ميدانية"],
    ["المنشآت المدمرة كلياً بسبب الحرب", n(destroyed.length), `${pct(destroyed.length, total)}% من إجمالي المنشآت`],
    ["المنشآت المتضررة جزئياً", n(damaged.length), `${pct(damaged.length, total)}% من إجمالي المنشآت`],
    ["تعمل بكامل طاقتها", n(full.length), `${pct(full.length, total)}%؛ وتعمل ${n(partial.length)} منشآت جزئياً`],
    ["أسرة المستشفيات المفقودة", `≈ ${n(bedsLost)} سرير`, "سعة سريرية تم خسارتها نتيجة الدمار"],
    ["منشآت تعمل بدون كهرباء مستمرة", n(noPower.length), `وهناك ${n(noWater.length)} منشأة تفتقر للمياه الصالحة للشرب`],
  ];

  const contents = [
    "الملخص التنفيذي وأبرز المؤشرات",
    "منهجية البحث ومصادر البيانات",
    "التوزيع الجغرافي للدمار والاستهدافات العسكرية للقطاع الطبي",
    "أضرار الحرب ومعدل تعطل المرافق الصحية حسب المحافظة",
    "سهولة الوصول إلى الرعاية: التغطية السكانية والكوادر الطبية",
    "توافر الأدوية والمستلزمات الحيوية، المياه، والكهرباء والمعدات",
    "العلاقة بين عبء الأمراض ومستوى الوصول للرعاية الصحية",
    "الاستنتاجات الإستراتيجية والتوصيات للمنظمات الدولية والحكومات",
  ];

  const SERVICE_AR_LABEL: Record<string, string> = {
    "Surgery": "الجراحة العامة والتخصصية",
    "Maternity / obstetrics": "الولادة ورعاية الأمومة",
    "Intensive care": "العناية المركزة",
    "Dialysis": "غسيل الكلى",
    "Routine vaccination": "التطعيمات واللقاحات الروتينية",
    "Mental health": "الصحة النفسية والدعم النفسي الاجتماعي",
  };

  return (
    <>
      <SiteNav current="/" />
      <main className="min-h-screen py-8 sm:py-12" dir="rtl">
        <article className="report paper mx-auto max-w-4xl px-7 py-10 sm:px-14 sm:py-16 text-right">
          {/* Institutional Title Block */}
          <header className="border-b-2 border-slate-900 pb-8 text-center">
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-slate-600">
              <span className="rounded bg-slate-100 px-2.5 py-0.5 border border-slate-300">تقرير الموقف الإنساني والصحي</span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 border border-slate-300" dir="ltr">WHO-SYR-HERAMS-2026-Q1</span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 border border-slate-300">الجمهورية العربية السورية</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold leading-tight text-slate-900 sm:text-[2.35rem]">
              واقع وأزمة القطاع الصحي في سوريا
            </h1>
            <p className="mt-3 text-[15px] font-medium text-slate-700 leading-relaxed max-w-3xl mx-auto">
              تحليل شامل على مستوى المحافظات لأضرار الحرب على البنية التحتية الطبية، الثغرات الخدمية، وعدم المساواة الجغرافية في الوصول إلى الرعاية الطبية
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[12px] text-slate-500">
              <span>معد للحكومات، والجهات المانحة، والمنظمات الإنسانية الدولية والشريكة</span>
              <span>•</span>
              <span>تاريخ النشر: {new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
            <PrintButton />
          </header>

          {/* Institutional Abstract */}
          <section className="mt-8 border-r-4 border-red-800 pr-5 bg-slate-50/70 p-5 rounded-l-md border-y border-l border-slate-200">
            <h2 className="!mb-2 !border-0 !pb-0 !text-[13.5px] font-bold text-slate-900">خلاصة التقرير البحثي</h2>
            <p className="text-[13.5px] leading-relaxed text-stone-700">
              يبحث هذا التقرير في الحالة التشغيلية للمنظومة الصحية السورية عبر المحافظات الأربع عشرة. بالاستناد إلى تحليل{" "}
              {n(total)} منشأة صحية ومطابقتها مع مؤشرات الكثافة السكانية والنزوح الداخلي وبيانات ترصد الأوبئة والأمراض، يوثق التقرير الخسائر الفادحة التي لحقت بالمرافق جراء الصراع المسلح. تظهر النتائج أن {pct(destroyed.length + damaged.length, total)}% من المرافق الصحية تم تدميرها بالكامل أو تضررت بشكل كبير، في حين أن {pct(full.length, total)}% فقط من المرافق المتبقية تعمل بكامل طاقتها الاستيعابية. يتركز الدمار المادي بشكل رئيسي في محافظات {worstDestruction.slice(0, 3).map((p) => p.nameAr).join(" و")}، بينما تعاني المحافظات الأخرى من وطأة النزوح السكاني الهائل ونقص الكوادر البشرية والإمدادات الطبية والوقود والمياه الصالحة للشرب. ويختتم التقرير بوضع خطة عمل وتوصيات جغرافية مخصصة للمنظمات الإنسانية والشركاء الدوليين.
            </p>
          </section>

          {/* Contents */}
          <nav className="mt-8 border border-stone-300 bg-stone-50 px-6 py-4">
            <h2 className="!mb-2 !border-0 !pb-0 !text-[12px] font-bold text-stone-800">فهرس المحتويات</h2>
            <ol className="grid gap-x-8 gap-y-1 text-[12.5px] text-stone-700 sm:grid-cols-2">
              {contents.map((c, i) => (
                <li key={c}>
                  <span className="ml-2 tabular-nums text-stone-400">{n(i + 1)}.</span>
                  {c}
                </li>
              ))}
            </ol>
          </nav>

          {/* 1 */}
          <section className="mt-10">
            <h2>1. الملخص التنفيذي وأبرز المؤشرات العامة</h2>
            <table className="mb-5" dir="rtl">
              <thead>
                <tr>
                  <th style={{ textAlign: "right" }}>المؤشر الرئيسي</th>
                  <th style={{ textAlign: "right" }}>القيمة الحالية</th>
                  <th style={{ textAlign: "right" }}>تفاصيل إضافية</th>
                  <th style={{ textAlign: "right" }}>المؤشر الرئيسي</th>
                  <th style={{ textAlign: "right" }}>القيمة الحالية</th>
                  <th style={{ textAlign: "right" }}>تفاصيل إضافية</th>
                </tr>
              </thead>
              <tbody>
                {[0, 2, 4, 6].map((i) => (
                  <tr key={i}>
                    <td className="font-semibold">{kpis[i][0]}</td>
                    <td className="tabular-nums font-bold text-red-800">{kpis[i][1]}</td>
                    <td className="text-stone-500">{kpis[i][2]}</td>
                    <td className="font-semibold">{kpis[i + 1][0]}</td>
                    <td className="tabular-nums font-bold text-red-800">{kpis[i + 1][1]}</td>
                    <td className="text-stone-500">{kpis[i + 1][2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[10.5px] text-stone-500 text-right">
              <strong>الجدول 1.</strong> المؤشرات الهيكلية والتشغيلية الرئيسية للقطاع الصحي في سوريا.
            </p>

            <ul className="mt-5 list-disc space-y-2 pr-6 text-[13.5px] text-stone-800">
              <li>
                تعمل <strong>{pct(full.length, total)}%</strong> فقط من المرافق الطبية المقيمة بكامل طاقتها التشغيلية، بينما تعتمد بقية المرافق على التشغيل الجزئي الذي يحد من التدخلات الجراحية والتخصصية.
              </li>
              <li>
                أخرجت الحرب ما مجموعه <strong>{n(destroyed.length + damaged.length)}</strong> منشأة صحية عن الخدمة كلياً أو جزئياً، مما تسبب في فقدان ما يقرب من <strong>{n(bedsLost)}</strong> سرير استشفائي.
              </li>
              <li>
                يتوزع دمار القطاع الطبي بشكل حاد وغير متكافئ؛ حيث سجلت محافظات{" "}
                <strong>
                  {worstDestruction
                    .slice(0, 3)
                    .map((p) => `${p.nameAr} (${Math.round(((p.destroyed + p.damaged) / (p.facilities || 1)) * 100)}%)`)
                    .join(" و")}
                </strong> أعلى نسب تعطل للمنشآت.
              </li>
              <li>
                حتى في حال سلامة البناء، يواجه التشغيل الفعلي عقبات بالغة الصعوبة: تفتقر <strong>{n(noPower.length)}</strong> منشأة عاملة للكهرباء المنتظمة، وتعاني <strong>{n(noWater.length)}</strong> منشأة من غياب المياه الآمنة، فيما يسجل مخزون الأدوية الأساسية نقصاً حاداً في <strong>{n(lowMeds.length)}</strong> منشأة عاملة.
              </li>
              <li>
                تتطلب التدخلات الإنسانية الفورية التركيز على محافظات <strong>{profiles.slice(0, 3).map((p) => p.nameAr).join(" و")}</strong> نظراً لتزامن الارتفاع الكبير في معدل انتشار الأوبئة والأمراض مع ضعف مستويات الرعاية المتاحة.
              </li>
            </ul>
          </section>

          {/* 2 */}
          <section className="mt-10">
            <h2>2. منهجية البحث ومصادر البيانات</h2>
            <p className="text-[13.5px] text-stone-800 leading-relaxed">
              يرتكز التحليل على تقييم منهجي شامل لكل منشأة صحية على حدة. يتضمن سجل البيانات لكل منشأة: نوعها (مستشفى، مركز صحي، مستشفى ميداني)، الحالة التشغيلية، السعة السريرية المتاحة، أعداد الطواقم الطبية والتمريضية، توافر الكهرباء والمياه الصالحة للاستخدام، ومعدات التعقيم وغرف العمليات، ونسبة توفر مخزون الأدوية والمستلزمات المنقذة للحياة، بالإضافة إلى الحجم الشهري للمرضى والموقع الجغرافي الدقيق. وتم دمج هذه الإحصاءات مع تقديرات الكثافة السكانية والنزوح الصادرة عن وكالات الأمم المتحدة ومؤشرات الترصد الوبائي للأمراض السارية (كالكوليرا واللاشمانيا).
            </p>
            <p className="mt-3 text-[13.5px] text-stone-800 leading-relaxed">
              وتم استخدام أربعة مؤشرات مركبة لترتيب الاحتياجات وتحديد الأولويات: مؤشر <strong>التغطية السكانية</strong> (عدد الأسرة والأطباء والمنشآت لكل 100,000 نسمة)، مؤشر <strong>سهولة الوصول</strong> وهو تقييم مركب (0–100) يعكس القدرة الخدمية وتوفر الأدوية، مؤشر <strong>عبء الأمراض</strong> الذي يحتسب متوسط معدل الإصابة بالأمراض السارية لكل 100,000 نسمة، وأخيراً <strong>درجة الأولوية الإنسانية</strong> الذي يدمج عبء الأمراض السارية مع العجز الخدمي ونقص الأدوية ليرتب المحافظات تنازلياً حسب شدة الاحتياج غير الملبى.
            </p>
          </section>

          {/* 3 map */}
          <section className="mt-10">
            <h2>3. التوزيع الجغرافي للدمار والاستهدافات العسكرية للقطاع الطبي</h2>
            <p className="text-[13.5px] text-stone-800 leading-relaxed">
              يوضح الشكل 1 الخريطة التفاعلية الكاملة للمنشآت الصحية في سوريا. تشير النقاط الحمراء الداكنة إلى المنشآت الطبية التي دُمرت بالكامل، والبرتقالية للمتضررة بشدة والمنتظرة لإعادة التأهيل، والصفراء للتي تعمل جزئياً، والخضراء للمنشآت التي تعمل بشكل كامل. تعبر الهالات والظلال الدائرية الحمراء عن شدة دمار المنشآت الطبية على مستوى كل محافظة.
            </p>
            <ReportMap facilities={mapFacilities} govs={mapGovs} />
            <p className="text-[13.5px] text-stone-800 leading-relaxed">
              تراكمت الأضرار المادية المباشرة نتيجة الصراع العسكري على مدار أكثر من عقد من الزمن. حيث وثق المرصد ما مجموعه{" "}
              <strong>{n(totalIncidents)}</strong> حادثة اعتداء واستهداف مباشر للمنشآت والكوادر الطبية في سوريا، أسفرت عن مقتل{" "}
              <strong>{n(totalKilled)}</strong> من العاملين في القطاع الصحي والتمريضي. وسجلت الاعتداءات ذروتها في عام{" "}
              <strong>{peak.year}</strong> بواقع <strong>{n(peak.incidents)}</strong> اعتداءً مسجلاً. وعلى الرغم من تراجع معدل الاستهدافات السنوية مؤخراً، إلا أن الخسارة التراكمية في الأرواح والبنية التحتية الطبية لا تزال تلقي بظلالها على القدرة الاستيعابية المتدنية للمنظومة الصحية اليوم.
            </p>
            <div className="mt-4">
              <Timeline data={timeline} figure="الشكل 2. مسار الهجمات والاعتداءات المسجلة على القطاع الصحي في سوريا حسب السنوات." />
            </div>
          </section>

          {/* 4 */}
          <section className="mt-10">
            <h2>4. أضرار الحرب ومعدل تعطل المرافق الصحية حسب المحافظة</h2>
            <div className="grid gap-5 lg:grid-cols-2">
              <BarList
                title="نسبة المرافق الصحية الخارجة عن الخدمة (المدمرة والمتضررة)"
                subtitle="النسبة المئوية من إجمالي المنشآت الطبية المقيمة في المحافظة"
                unit="%"
                figure="الشكل 3. توزيع المنشآت الطبية المعطلة كلياً أو المتضررة بالنسبة للشبكة المحلية لكل محافظة."
                items={worstDestruction.map((p) => ({
                  label: p.nameAr,
                  value: Math.round(((p.destroyed + p.damaged) / (p.facilities || 1)) * 100),
                  note: `${n(p.destroyed)} مدمر / ${n(p.damaged)} متضرر`,
                }))}
              />
              <div className="border border-stone-300 bg-stone-50 p-5 text-[12.5px] leading-relaxed text-stone-700">
                <h3 className="text-[13px] font-bold text-stone-900">تفسير النتائج والأثر الإنساني</h3>
                <p className="mt-2">
                  إن تدمير مستشفى أو تعطل مركز رعاية صحية لا يقتصر أثره على البناء المادي فحسب، بل يؤدي فوراً إلى تشتت ونزوح الكوادر الطبية المتخصصة، وانقطاع سلاسل الإحالة الطبية للجراحات الطارئة، وغسيل الكلى، ورعاية الولادة القيصرية والمبكرة.
                </p>
                <p className="mt-2">
                  تعتبر محافظة <strong>{worstDestruction[0].nameAr}</strong> النموذج الأكثر وضوحاً لعمق الأزمة الجغرافية: حيث تم تدمير{" "}
                  {n(worstDestruction[0].destroyed)} منشآت وتضررت {n(worstDestruction[0].damaged)} منشأة أخرى من أصل{" "}
                  {n(worstDestruction[0].facilities)} منشآت مقيمة، مما يحرم قسماً كبيراً من تعداد سكانها البالغ{" "}
                  {n(worstDestruction[0].population)} نسمة من الحد الأدنى للرعاية المستقرة.
                </p>
                <p className="mt-2">
                  في المقابل، حافظت محافظات مثل <strong>{worstDestruction[worstDestruction.length - 1].nameAr}</strong> على السلامة المادية لمعظم منشآتها الطبية، إلا أنها تعاني من ضغط تشغيلي هائل وتضاعف في فترات الانتظار نتيجة استيعابها لمئات الآلاف من العائلات النازحة من المحافظات الأخرى.
                </p>
              </div>
            </div>

            <table className="mt-6" dir="rtl">
              <thead>
                <tr>
                  <th style={{ textAlign: "right" }}>المحافظة</th>
                  <th style={{ textAlign: "right" }}>عدد السكان</th>
                  <th style={{ textAlign: "right" }}>المنشآت الكلية</th>
                  <th style={{ textAlign: "right" }}>مدمرة بالكامل</th>
                  <th style={{ textAlign: "right" }}>متضررة جزئياً</th>
                  <th style={{ textAlign: "right" }}>تعمل جزئياً</th>
                  <th style={{ textAlign: "right" }}>تعمل كلياً</th>
                  <th style={{ textAlign: "right" }}>نسبة التعطل</th>
                </tr>
              </thead>
              <tbody>
                {worstDestruction.map((p) => (
                  <tr key={p.id}>
                    <td className="font-semibold">
                      <Link href={`/governorates/${slugify(p.name)}`} className="underline decoration-stone-300 hover:decoration-stone-800 text-red-800">
                        {p.nameAr}
                      </Link>
                    </td>
                    <td className="tabular-nums">{n(p.population)}</td>
                    <td className="tabular-nums">{n(p.facilities)}</td>
                    <td className="tabular-nums text-red-700 font-bold">{n(p.destroyed)}</td>
                    <td className="tabular-nums text-orange-700">{n(p.damaged)}</td>
                    <td className="tabular-nums text-amber-700">{n(p.operational - p.fullyFunctional)}</td>
                    <td className="tabular-nums text-green-800">{n(p.fullyFunctional)}</td>
                    <td className="tabular-nums font-bold">{n(Math.round(((p.destroyed + p.damaged) / (p.facilities || 1)) * 100))}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[10.5px] text-stone-500 text-right">
              <strong>الجدول 2.</strong> الحالة التشغيلية ومستوى التعطل للمرافق الصحية في كل محافظة سورية (مرتبة تنازلياً حسب نسبة الأضرار).
            </p>
          </section>

          {/* 5 */}
          <section className="mt-10">
            <h2>5. سهولة الوصول إلى الرعاية: التغطية السكانية والكوادر الطبية</h2>
            <div className="grid gap-5 lg:grid-cols-2">
              <BarList
                title="عدد المنشآت الطبية العاملة لكل 100,000 نسمة"
                subtitle="القيم الأقل أولاً — تستهدف المعايير العالمية منشأتين كحد أدنى لكل 100,000 نسمة"
                color="#1d4ed8"
                figure="الشكل 5. معدل تغطية المرافق الطبية العاملة بالنسبة للتعداد السكاني."
                items={lowestCoverage.map((p) => ({ label: p.nameAr, value: p.hospitalsPer100k, note: `${n(p.operational)} منشأة تعمل` }))}
              />
              <BarList
                title="عدد الأطباء لكل 100,000 نسمة"
                subtitle="تحديد المحافظات التي تعاني من النقص الأكثر حدة في الأطباء والكوادر البشرية"
                color="#6d28d9"
                figure="الشكل 6. كثافة الأطباء العاملين لكل 100,000 من السكان."
                items={lowestStaff.map((p) => ({
                  label: p.nameAr,
                  value: p.doctorsPer100k,
                  note: `${n(p.doctors)} طبيب، ${n(p.nurses)} ممرض`,
                }))}
              />
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <BarList
                title="مدى توافر الخدمات الطبية التخصصية الأساسية"
                subtitle="نسبة المنشآت الصحية العاملة على مستوى الدولة التي تقدم كل خدمة"
                unit="%"
                color="#0f766e"
                figure="الشكل 7. توفر الخدمات الصحية التخصصية والأساسية في المرافق الطبية التشغيلية."
                items={services.map((s) => ({
                  label: SERVICE_AR_LABEL[s.label] || s.label,
                  value: s.pct,
                  note: `متوفرة في ${n(s.have)} من أصل ${n(s.total)} منشآت عاملة`,
                }))}
              />
              <div className="border border-stone-300 bg-stone-50 p-5 text-[12.5px] leading-relaxed text-stone-700">
                <h3 className="text-[13px] font-bold text-stone-900">استمرارية وجودة الخدمات العلاجية</h3>
                <p className="mt-2">
                  القدرة على العمل لا تعني بالضرورة اكتمال الخدمات. إن <strong>{services.find((s) => s.label === "Surgery")!.pct}%</strong> فقط من المنشآت الصحية النشطة قادرة على إجراء العمليات الجراحية، بينما تبلغ سعة العناية المركزة <strong>{services.find((s) => s.label === "Intensive care")!.pct}%</strong> فقط. مما يضطر الحالات الحرجة ومصابي الحوادث لقطع مسافات طويلة وخطيرة عبر المحافظات لتلقي العلاج.
                </p>
                <p className="mt-2">
                  وتتوفر رعاية الأمومة والتوليد في <strong>{services.find((s) => s.label.startsWith("Maternity"))!.pct}%</strong> من المرافق العاملة، بينما تبلغ نسبة منشآت غسيل الكلى <strong>{services.find((s) => s.label === "Dialysis")!.pct}%</strong>. يتسبب هذا النقص في وفيات أمهات وأطفال وأصحاب أمراض مزمنة كان يمكن تجنبها بالرعاية الوقائية.
                </p>
                <p className="mt-2">
                  أما خدمات الصحة النفسية والدعم النفسي الاجتماعي فلا تغطي سوى <strong>{services.find((s) => s.label === "Mental health")!.pct}%</strong> من المرافق المتاحة، وهو نقص فادح أمام مجتمع واجه صدمات النزوح والحرب المستمرة لسنوات.
                </p>
              </div>
            </div>
            <p className="mt-4 text-[13.5px] text-stone-800 leading-relaxed">
              تسجل محافظة <strong>{lowestCoverage[0].nameAr}</strong> أقل تغطية للمنشآت الصحية بمعدل {n(lowestCoverage[0].hospitalsPer100k)} منشأة عاملة لكل 100,000 مواطن، بينما تسجل <strong>{lowestStaff[0].nameAr}</strong> العجز الأكبر في الكوادر البشرية الطبية بمعدل {n(lowestStaff[0].doctorsPer100k)} طبيب لكل 100,000 مواطن. نظراً لأن الإحصاءات الرسمية للتعداد السكاني لا تشمل حركات النزوح اليومية، فإن التغطية الفعلية في مناطق تركز النازحين تعتبر أسوأ بكثير مما تعكسه الأرقام الحسابية المجردة.
            </p>
          </section>

          {/* 6 */}
          <section className="mt-10">
            <h2>6. توافر الأدوية والمستلزمات الحيوية، المياه، والكهرباء والمعدات</h2>
            <div className="grid gap-5 lg:grid-cols-2">
              <BarList
                title="متوسط توفر الأدوية والمستلزمات الطبية الأساسية"
                subtitle="النسبة المئوية للاحتياج الأساسي المغطى في المرافق العاملة"
                unit="%"
                color="#be123c"
                figure="الشكل 8. مستويات وفرة الأدوية؛ القيم المنخفضة تعكس نقصاً يهدد حياة المرضى."
                items={worstMeds.map((p) => ({ label: p.nameAr, value: p.avgMedicineStock }))}
              />
              <BarList
                title="المرافق العاملة التي تعاني من انقطاع الكهرباء أو المياه أو تعطل الأجهزة"
                subtitle="عدد المرافق في كل محافظة التي أبلغت عن عجز واحد على الأقل في البنية التحتية"
                color="#a16207"
                figure="الشكل 10. المنشآت ذات البنية التحتية الهشة والمعدات غير الكافية."
                items={worstUtilities.map((p) => ({
                  label: p.nameAr,
                  value: p.noPower + p.noWater + p.noEquip,
                  note: `${n(p.noPower)} انقطاع كهرباء · ${n(p.noWater)} غياب مياه صحية · ${n(p.noEquip)} نقص أجهزة`,
                }))}
              />
            </div>

            <table className="mt-6" dir="rtl">
              <thead>
                <tr>
                  <th style={{ textAlign: "right" }}>اسم المنشأة الصحية</th>
                  <th style={{ textAlign: "right" }}>المحافظة</th>
                  <th style={{ textAlign: "right" }}>الحالة التشغيلية</th>
                  <th style={{ textAlign: "right" }}>وفرة الأدوية</th>
                  <th style={{ textAlign: "right" }}>كهرباء مستمرة</th>
                  <th style={{ textAlign: "right" }}>مياه صالحة</th>
                  <th style={{ textAlign: "right" }}>كفاية المعدات الأجهزة</th>
                </tr>
              </thead>
              <tbody>
                {op
                  .filter((f) => f.medicineStockLevel < 40 || !f.electricity || !f.water || !f.equipmentAdequate)
                  .sort((a, b) => a.medicineStockLevel - b.medicineStockLevel)
                  .slice(0, 30)
                  .map((f) => (
                    <tr key={f.id}>
                      <td className="font-semibold">{f.name}</td>
                      <td>{govNameAr.get(f.governorateId) ?? f.governorateId}</td>
                      <td>يعمل جزئياً</td>
                      <td className={`tabular-nums font-bold ${f.medicineStockLevel < 25 ? "text-red-700" : "text-amber-700"}`}>
                        {n(f.medicineStockLevel)}%
                      </td>
                      <td className={f.electricity ? "text-green-800" : "text-red-700"}>{f.electricity ? "نعم" : "لا"}</td>
                      <td className={f.water ? "text-green-800" : "text-red-700"}>{f.water ? "نعم" : "لا"}</td>
                      <td className={f.equipmentAdequate ? "text-green-800" : "text-red-700"}>
                        {f.equipmentAdequate ? "كافية" : "نقص معدات"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <p className="mt-2 text-[10.5px] text-stone-500 text-right">
              <strong>الجدول 3.</strong> المنشآت الصحية العاملة الأكثر معاناة من نقص الأدوية أو انقطاع الكهرباء أو المياه أو نقص المعدات (بحد أقصى ثلاثون منشأة).
            </p>
          </section>

          {/* 7 */}
          <section className="mt-10">
            <h2>7. العلاقة بين عبء الأمراض ومستوى الوصول للرعاية الصحية</h2>
            <p className="text-[13.5px] text-stone-800 leading-relaxed">
              يرتب الجدول 4 المحافظات السورية تنازلياً حسب مؤشر الاحتياج غير الملبى (درجة الأولوية)، والذي يدمج بشكل منهجي معدل انتشار الأوبئة والأمراض (مؤشر عبء المرض) مع العجز في عدد الأطباء والأسرة والمنشآت ونقص إمدادات الأدوية الأساسية. تشير المراتب الأولى إلى المناطق الأكثر حاجة لتوجيه التمويل والإمدادات العاجلة.
            </p>
            <div className="mt-4">
              <BurdenAccessQuadrant
                figure="الشكل 9. مصفوفة تحديد الأولويات: كل دائرة تمثل محافظة، ويعبّر حجمها عن درجة الأولوية الإنسانية المركبة."
                points={profiles.map((p) => ({
                  label: p.nameAr,
                  burden: p.burdenIndex,
                  access: p.accessScore,
                  priority: p.priorityScore,
                }))}
              />
            </div>

            <table className="mt-4" dir="rtl">
              <thead>
                <tr>
                  <th style={{ textAlign: "right" }}>الترتيب</th>
                  <th style={{ textAlign: "right" }}>المحافظة</th>
                  <th style={{ textAlign: "right" }}>مؤشر عبء المرض</th>
                  <th style={{ textAlign: "right" }}>مؤشر سهولة الوصول</th>
                  <th style={{ textAlign: "right" }}>وفرة الأدوية %</th>
                  <th style={{ textAlign: "right" }}>أبرز المخاطر والأمراض الوبائية المسجلة</th>
                  <th style={{ textAlign: "right" }}>درجة الأولوية الإنسانية</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p, i) => {
                  const top = d.burden
                    .filter((b) => b.governorateId === p.id)
                    .sort((a, b) => b.casesPer100k - a.casesPer100k)
                    .slice(0, 3);
                  return (
                    <tr key={p.id}>
                      <td className="text-stone-400 tabular-nums">{n(i + 1)}</td>
                      <td className="font-semibold">{p.nameAr}</td>
                      <td className="tabular-nums text-red-700 font-bold">{n(p.burdenIndex)}</td>
                      <td className="tabular-nums text-blue-800 font-bold">{n(p.accessScore)}</td>
                      <td className="tabular-nums">{n(p.avgMedicineStock)}%</td>
                      <td className="text-stone-500 text-[11px]">
                        {top.map((b) => `${b.disease} (${n(b.casesPer100k)} حالة/100ألف، اتجاه: ${b.trend === "rising" ? "متزايد" : b.trend === "declining" ? "متناقص" : "مستقر"})`).join("؛ ") || "—"}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-[6px] w-14 bg-stone-100">
                            <div
                              className="h-[6px] bg-red-700"
                              style={{ width: `${Math.min(100, (p.priorityScore / (profiles[0].priorityScore || 1)) * 100)}%` }}
                            />
                          </div>
                          <span className="tabular-nums font-bold">{n(p.priorityScore)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-2 text-[10.5px] text-stone-500 text-right">
              <strong>الجدول 4.</strong> ترتيب المحافظات السورية حسب درجة الأولوية والاحتياج الصحي غير الملبى.
            </p>
          </section>

          {/* 8 */}
          <section className="mt-10">
            <h2>8. الاستنتاجات الإستراتيجية والتوصيات للمنظمات الدولية والحكومات</h2>
            <ol className="list-decimal space-y-4 pr-6 text-[13.5px] text-stone-800 leading-relaxed">
              {[
                [
                  `إعادة التأهيل الهيكلي العاجل للمستشفيات في محافظات ${worstDestruction.slice(0, 3).map((p) => p.nameAr).join(" و")}`,
                  "يجب إعطاء الأولوية القصوى لإعادة بناء وتأهيل المستشفيات الوطنية الكبرى التي تخدم كتلاً سكانية تزيد عن 100,000 نسمة في المناطق والمناطق الفرعية التي تفتقر حالياً لأي مشفى يعمل بكامل طاقته.",
                ],
                [
                  "الاستعانة بالمستشفيات الميدانية والعيادات المتنقلة كحلول مؤقتة وسريعة",
                  "تتطلب عمليات البناء وإعادة التأهيل الشامل عدة سنوات. لذلك، ينبغي نشر العيادات المتنقلة والمستشفيات الميدانية المؤقتة لتغطية الثغرات الطبية في المناطق الريفية والنائية كجسر إنقاذ ريثما تتم عمليات إعادة الإعمار.",
                ],
                [
                  `توزيع وإعادة انتشار الكوادر الطبية المتخصصة نحو محافظات ${lowestStaff.slice(0, 3).map((p) => p.nameAr).join(" و")}`,
                  "ينبغي وضع برامج حوافز مالية وبدلات إقامة جاذبة للأطباء والأخصائيين لتشجيعهم على الانتقال لهذه المناطق، مع التوسع في تفويض المهام وتدريب الممرضين والمساعدين الطبيين للقيام ببعض التدخلات المنقذة للحياة.",
                ],
                [
                  `توجيه خطوط إمداد الأدوية الأساسية والمنقذة للحياة نحو محافظات ${worstMeds.slice(0, 3).map((p) => p.nameAr).join(" و")}`,
                  "تعاني المنشآت الطبية في هذه المناطق من هبوط مخزونها الدوائي لأقل من 40%. يجب توجيه شحنات المستلزمات الطبية والأدوية وتوزيعها بالاعتماد على التناسب المباشر مع الحجم الشهري لتدفقات المرضى بدلاً من الاعتماد على التوزيع المتساوي.",
                ],
                [
                  "توفير حلول طاقة بديلة وهجينة وإصلاح شبكات مياه المشافي",
                  "العمل الفوري على تجهيز المستشفيات والمنشآت العاملة بمنظومات طاقة شمسية هجينة ومولدات احتياطية وتوفير عقود تشغيل مستقرة ومحطات تصفية مياه، حيث يتسبب غياب المياه الصالحة والكهرباء في إلغاء العمليات الجراحية وانتشار العدوى المكتسبة داخل المشافي.",
                ],
                [
                  "ربط نظام الإنذار المبكر للأوبئة مع مخازن الدعم الإنساني",
                  "في المحافظات ذات الترتيب الإنساني الأعلى، يجب تفعيل الربط التلقائي بين تحذيرات انتشار الأمراض وتفعيل مخازن الطوارئ الطبية لتوزيع اللقاحات ومحاليل الإماهة ومستلزمات التعقيم دون انتظار الإجراءات الروتينية.",
                ],
              ].map(([t, b]) => (
                <li key={t}>
                  <strong>{t} :</strong> {b}
                </li>
              ))}
            </ol>

            <div className="mt-6 border border-stone-400 bg-stone-50 p-4 text-[12px] leading-relaxed text-stone-700">
              <strong>ملاحظة هامة ومحددات البيانات.</strong> الأرقام والبيانات المعروضة في هذا المرصد هي أرقام مصممة ومحاكاة بناءً على الهياكل والتقارير الإنسانية الرسمية العامة (مثل تقييمات HeRAMS للمرافق الصحية، ونظام الإنذار المبكر للأمراض EWARS، وتقديرات الكثافة السكانية والنزوح الصادرة عن OCHA). يُرجى استبدال هذه الأرقام بالبيانات والتقييمات الحية المعتمدة محلياً من شركاء الأرض قبل اتخاذ أي قرارات تمويلية أو عمليات نشر ميدانية فعلية. تتوفر البيانات في صيغة رقمية قابلة للقراءة آلياً عبر الروابط المفتوحة: <code>/api/overview</code> و <code>/api/facilities</code>. كما يمكن تصفية وتحليل البيانات بشكل حي عبر استخدام{" "}
              <Link href="/explorer" className="underline font-bold text-red-800">مستكشف البيانات</Link> أو تصفح{" "}
              <Link href="/governorates" className="underline font-bold text-red-800">ملفات المحافظات</Link> التفصيلية.
            </div>
          </section>

          <footer className="mt-12 border-t border-stone-300 pt-4 text-center text-[11px] text-stone-500">
            تقرير واقع القطاع الصحي في سوريا · أُعد للأغراض البحثية والتخطيط الإنساني والتنموي الشريك
          </footer>
        </article>
      </main>
    </>
  );
}
