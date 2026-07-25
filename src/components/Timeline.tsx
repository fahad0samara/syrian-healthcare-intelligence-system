type Point = { year: number; incidents: number; facilitiesHit: number; healthWorkersKilled: number };

export default function Timeline({ data, figure }: { data: Point[]; figure?: string }) {
  const W = 720;
  const H = 220;
  const pad = { l: 38, r: 12, t: 12, b: 26 };
  const max = Math.max(1, ...data.map((d) => d.incidents));
  const bw = (W - pad.l - pad.r) / Math.max(1, data.length);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);

  const line = data
    .map((d, i) => `${pad.l + bw * i + bw / 2},${y(d.facilitiesHit)}`)
    .join(" ");

  return (
    <figure className="border border-slate-300 bg-white p-4 rounded shadow-sm" dir="rtl">
      <div className="border-b border-slate-100 pb-2">
        <h3 className="text-[14px] font-bold text-slate-900">
          مسار الهجمات والاعتداءات على الرعاية الصحية في سوريا (2011–2024)
        </h3>
        <p className="mt-0.5 text-[11.5px] text-slate-500 font-medium">
          الأعمدة الحمراء: إجمالي الحوادث المسجلة ضد المنشآت والكوادر الطبية. الخط الأسود المتصل: عدد المنشآت الصحية المستهدفة.
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(max * t)} y2={y(max * t)} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2,2" />
            <text x={pad.l - 8} y={y(max * t) + 3} textAnchor="end" fontSize="9" fill="#64748b" fontWeight="600" fontFamily="Arial, sans-serif">
              {Math.round(max * t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => (
          <rect
            key={d.year}
            x={pad.l + bw * i + bw * 0.18}
            y={y(d.incidents)}
            width={bw * 0.64}
            height={H - pad.b - y(d.incidents)}
            fill="#b91c1c"
            opacity="0.85"
            rx="2"
          >
            <title>{`عام ${d.year}: ${d.incidents} اعتداء مسجل، استهداف ${d.facilitiesHit} منشأة طبية، استشهاد ${d.healthWorkersKilled} كادر صحي`}</title>
          </rect>
        ))}
        <polyline points={line} fill="none" stroke="#0f172a" strokeWidth="1.8" />
        {data.map((d, i) => (
          <text
            key={d.year}
            x={pad.l + bw * i + bw / 2}
            y={H - 8}
            textAnchor="middle"
            fontSize="9"
            fill="#475569"
            fontWeight="600"
            fontFamily="Arial, sans-serif"
          >
            {d.year}
          </text>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="#0f172a" strokeWidth="1.5" />
      </svg>
      {figure && <figcaption className="mt-3 text-[11px] text-slate-500 font-medium border-t border-slate-100 pt-2">{figure}</figcaption>}
    </figure>
  );
}
