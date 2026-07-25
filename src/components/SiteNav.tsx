import Link from "next/link";

const LINKS = [
  { href: "/", label: "التقرير التحليلي الشامل" },
  { href: "/explorer", label: "مستكشف البيانات المفتوحة" },
  { href: "/governorates", label: "ملفات المحافظات الأربع عشرة" },
  { href: "/data", label: "واجهة البرمجة (API) والبيانات" },
];

export default function SiteNav({ current }: { current: string }) {
  return (
    <div className="no-print sticky top-0 z-[500] site-nav backdrop-blur-md" dir="rtl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-700" />
          <span className="brand">
            مرصد القطاع الصحي السوري — Syria Health Sector Observatory
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`px-3 py-1.5 text-[13px] rounded transition ${
                current === l.href ? "active font-bold bg-slate-100" : "hover:bg-slate-50"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
