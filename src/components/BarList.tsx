export default function BarList({
  figure,
  title,
  subtitle,
  unit,
  color = "#97352e",
  items,
}: {
  figure?: string;
  title: string;
  subtitle?: string;
  unit?: string;
  color?: string;
  items: { label: string; value: number; note?: string }[];
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <figure className="border border-slate-300 bg-white p-4 rounded shadow-sm" dir="rtl">
      <div className="border-b border-slate-100 pb-2">
        <h3 className="text-[14px] font-bold text-slate-900">
          {title}
        </h3>
        {subtitle && <p className="mt-0.5 text-[11.5px] text-slate-500 font-medium">{subtitle}</p>}
      </div>
      <ul className="mt-3 space-y-2.5">
        {items.map((i) => (
          <li key={i.label}>
            <div className="flex items-baseline justify-between gap-2 text-[12px]">
              <span className="text-slate-800 font-bold">{i.label}</span>
              <span className="tabular-nums text-slate-500 font-medium text-[11.5px]">
                {i.value.toLocaleString("ar-EG")}
                {unit ?? ""}
                {i.note ? ` · ${i.note}` : ""}
              </span>
            </div>
            <div className="mt-1 h-[7px] bg-slate-100 rounded-sm">
              <div
                className="h-[7px] rounded-sm transition-all duration-300"
                style={{ width: `${(i.value / max) * 100}%`, background: color }}
              />
            </div>
          </li>
        ))}
      </ul>
      {figure && (
        <figcaption className="mt-3 text-[11px] text-slate-500 font-medium border-t border-slate-100 pt-2">
          {figure}
        </figcaption>
      )}
    </figure>
  );
}
