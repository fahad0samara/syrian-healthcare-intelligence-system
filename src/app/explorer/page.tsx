import SiteNav from "@/components/SiteNav";
import ExplorerClient from "./ExplorerClient";
import { loadData, govProfiles } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default async function ExplorerPage() {
  const d = await loadData();
  const govNameAr = new Map(d.govs.map((g) => [g.id, g.nameAr]));
  const govNameEn = new Map(d.govs.map((g) => [g.id, g.name]));
  const profiles = govProfiles(d);

  return (
    <>
      <SiteNav current="/explorer" />
      <main className="mx-auto max-w-6xl px-5 py-8" dir="rtl">
        <h1 className="text-2xl font-bold text-stone-900">مستكشف بيانات المنشآت الطبية</h1>
        <p className="mt-1 max-w-3xl text-[13px] text-stone-600 leading-relaxed text-right">
          قم بتصفية وترتيب وعرض وتصدير السجل الكامل للمنشآت الصحية في سوريا. استخدمه للإجابة على الأسئلة التشغيلية مباشرة: أي المستشفيات تعمل حالياً، أيها مدمر كلياً، أين تتوافر خدمات الجراحة أو رعاية الولادة، وأي المنشآت تفتقر للكهرباء والماء والمعدات الطبية أو تعاني من شح الأدوية.
        </p>
        <ExplorerClient
          facilities={d.facs.map((f) => ({
            ...f,
            governorate: govNameAr.get(f.governorateId) ?? "",
            governorateEn: govNameEn.get(f.governorateId) ?? "",
            lastAssessed: String(f.lastAssessed),
          }))}
          govs={profiles.map((p) => ({
            id: p.id,
            name: p.name,
            nameAr: p.nameAr,
            lat: p.lat,
            lng: p.lng,
            destroyed: p.destroyed,
            damaged: p.damaged,
            facilities: p.facilities,
            destructionRate: p.facilities ? (p.destroyed + p.damaged) / p.facilities : 0,
          }))}
        />
      </main>
    </>
  );
}
