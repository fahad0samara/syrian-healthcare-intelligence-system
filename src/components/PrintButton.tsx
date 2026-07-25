"use client";

export default function PrintButton() {
  return (
    <div className="no-print mt-6 flex flex-wrap justify-center gap-3" dir="rtl">
      <button
        onClick={() => window.print()}
        className="rounded border border-slate-700 bg-slate-900 px-4 py-1.5 text-[12px] font-bold text-white shadow-sm hover:bg-slate-800 transition"
      >
        طباعة التقرير / حفظ بصيغة PDF
      </button>
      <a
        href="/api/governorates?format=csv"
        className="rounded border border-slate-300 bg-white px-4 py-1.5 text-[12px] font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition"
      >
        تنزيل مؤشرات المحافظات (CSV)
      </a>
      <a
        href="/api/facilities?format=csv"
        className="rounded border border-slate-300 bg-white px-4 py-1.5 text-[12px] font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition"
      >
        تنزيل سجل المنشآت الطبية (CSV)
      </a>
    </div>
  );
}
