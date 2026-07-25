const AR = (v: number) => v.toLocaleString("ar-EG");

export type StatusRow = {
  label: string;
  fully: number;
  partial: number;
  damaged: number;
  destroyed: number;
};

const STATUS_COLORS = {
  fully: "#15803d",
  partial: "#b45309",
  damaged: "#c2410c",
  destroyed: "#b91c1c",
};

const STATUS_LABELS = {
  fully: "تعمل بكامل طاقتها",
  partial: "تعمل جزئياً",
  damaged: "متضررة",
  destroyed: "مدمرة بالكامل",
};

/** مخطط أعمدة تراكمي: توزيع الحالة التشغيلية للمنشآت في كل محافظة */
export function StatusStack({ rows, figure }: { rows: StatusRow[]; figure?: string }) {
  return (
    <figure className="border border-slate-300 bg-white p-4 rounded shadow-sm" dir="rtl">
      <div className="border-b border-slate-100 pb-2">
        <h3 className="text-[14px] font-bold text-slate-900">التوزيع التشغيلي للمنشآت الصحية في كل محافظة</h3>
        <p className="mt-0.5 text-[11.5px] text-slate-500 font-medium">
          كل شريط يمثل مجموع المنشآت المقيّمة في المحافظة موزعة حسب حالتها التشغيلية.
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {(Object.keys(STATUS_COLORS) as (keyof typeof STATUS_COLORS)[]).map((k) => (
          <span key={k} className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: STATUS_COLORS[k] }} />
            {STATUS_LABELS[k]}
          </span>
        ))}
      </div>

      <ul className="mt-3 space-y-2">
        {rows.map((r) => {
          const total = r.fully + r.partial + r.damaged + r.destroyed || 1;
          const seg = (v: number) => `${(v / total) * 100}%`;
          return (
            <li key={r.label}>
              <div className="flex items-baseline justify-between text-[12px]">
                <span className="font-bold text-slate-800">{r.label}</span>
                <span className="tabular-nums text-slate-500 text-[11.5px]">
                  {AR(total)} منشأة · خارج الخدمة {AR(Math.round(((r.damaged + r.destroyed) / total) * 100))}%
                </span>
              </div>
              <div className="mt-1 flex h-[14px] w-full overflow-hidden rounded-sm bg-slate-100">
                {(["fully", "partial", "damaged", "destroyed"] as const).map((k) =>
                  r[k] > 0 ? (
                    <div
                      key={k}
                      title={`${STATUS_LABELS[k]}: ${AR(r[k])}`}
                      style={{ width: seg(r[k]), background: STATUS_COLORS[k] }}
                      className="h-[14px]"
                    />
                  ) : null,
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {figure && (
        <figcaption className="mt-3 border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500">{figure}</figcaption>
      )}
    </figure>
  );
}

export type QuadrantPoint = { label: string; burden: number; access: number; priority: number };

/** مخطط انتشار: عبء الأمراض مقابل مستوى الوصول للرعاية */
export function BurdenAccessQuadrant({ points, figure }: { points: QuadrantPoint[]; figure?: string }) {
  const W = 720;
  const H = 380;
  const pad = { l: 52, r: 20, t: 18, b: 42 };
  const maxB = Math.max(1, ...points.map((p) => p.burden)) * 1.1;
  const maxA = Math.max(1, ...points.map((p) => p.access)) * 1.15;
  const x = (v: number) => pad.l + (v / maxA) * (W - pad.l - pad.r);
  const y = (v: number) => H - pad.b - (v / maxB) * (H - pad.t - pad.b);
  const midA = maxA / 2;
  const midB = maxB / 2;

  return (
    <figure className="border border-slate-300 bg-white p-4 rounded shadow-sm" dir="rtl">
      <div className="border-b border-slate-100 pb-2">
        <h3 className="text-[14px] font-bold text-slate-900">عبء الأمراض مقابل مستوى الوصول إلى الرعاية الصحية</h3>
        <p className="mt-0.5 text-[11.5px] text-slate-500 font-medium">
          المحافظات في الربع العلوي الأيسر (عبء مرضي مرتفع + وصول منخفض) هي الأولوية القصوى للتدخل الإنساني.
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full">
        <rect x={pad.l} y={pad.t} width={x(midA) - pad.l} height={y(midB) - pad.t} fill="#fef2f2" />
        <text x={pad.l + 8} y={pad.t + 16} fontSize="10.5" fill="#b91c1c" fontWeight="700">
          أولوية قصوى: عبء مرتفع ووصول منخفض
        </text>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(maxB * t)} y2={y(maxB * t)} stroke="#e2e8f0" strokeDasharray="2,2" />
            <text x={pad.l - 8} y={y(maxB * t) + 3} textAnchor="end" fontSize="9" fill="#64748b" fontWeight="600">
              {Math.round(maxB * t)}
            </text>
          </g>
        ))}

        <line x1={x(midA)} x2={x(midA)} y1={pad.t} y2={H - pad.b} stroke="#cbd5e1" strokeDasharray="4,3" />
        <line x1={pad.l} x2={W - pad.r} y1={y(midB)} y2={y(midB)} stroke="#cbd5e1" strokeDasharray="4,3" />

        {points.map((p) => {
          const r = 5 + (p.priority / Math.max(...points.map((q) => q.priority))) * 7;
          return (
            <g key={p.label}>
              <circle cx={x(p.access)} cy={y(p.burden)} r={r} fill="#b91c1c" fillOpacity="0.55" stroke="#7f1d1d" strokeWidth="1">
                <title>{`${p.label} — عبء الأمراض: ${AR(p.burden)} | الوصول: ${AR(p.access)} | الأولوية: ${AR(p.priority)}`}</title>
              </circle>
              <text x={x(p.access)} y={y(p.burden) - r - 4} textAnchor="middle" fontSize="10" fill="#0f172a" fontWeight="600">
                {p.label}
              </text>
            </g>
          );
        })}

        <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="#0f172a" strokeWidth="1.5" />
        <line x1={pad.l} x2={pad.l} y1={pad.t} y2={H - pad.b} stroke="#0f172a" strokeWidth="1.5" />
        <text x={(W - pad.r + pad.l) / 2} y={H - 10} textAnchor="middle" fontSize="11" fill="#334155" fontWeight="700">
          ← مؤشر سهولة الوصول إلى الرعاية الصحية (0–100)
        </text>
        <text x={14} y={pad.t + 90} fontSize="11" fill="#334155" fontWeight="700" transform={`rotate(-90 14 ${pad.t + 90})`}>
          مؤشر عبء الأمراض (حالة / 100 ألف)
        </text>
      </svg>
      {figure && (
        <figcaption className="mt-2 border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500">{figure}</figcaption>
      )}
    </figure>
  );
}
