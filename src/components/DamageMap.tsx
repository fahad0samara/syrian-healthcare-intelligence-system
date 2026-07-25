"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

export type MapFacility = {
  id: number;
  name: string;
  governorate: string;
  district: string;
  type: string;
  status: string;
  beds: number;
  doctors: number;
  nurses: number;
  electricity: boolean;
  water: boolean;
  equipmentAdequate: boolean;
  medicineStockLevel: number;
  lat: number;
  lng: number;
  notes: string;
};

export type MapGov = {
  id: number;
  name: string;
  nameAr: string;
  lat: number;
  lng: number;
  destroyed: number;
  damaged: number;
  facilities: number;
  destructionRate: number;
};

const COLORS: Record<string, string> = {
  fully_functional: "#1a6b3c",
  partially_functional: "#9c6018",
  damaged: "#9c3a1a",
  destroyed: "#8c2525",
};

const LABEL: Record<string, string> = {
  fully_functional: "يعمل بكامل طاقته",
  partially_functional: "يعمل جزئياً",
  damaged: "متضرر بسبب الحرب",
  destroyed: "مدمر بالكامل",
};

const TYPE_LABEL: Record<string, string> = {
  hospital: "مستشفى وطني",
  phc: "مركز رعاية أولية",
  field_hospital: "مستشفى ميداني",
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export default function DamageMap({
  facilities,
  govs,
  height = 560,
  center = [35.0, 38.6],
  zoom = 7,
  caption,
  compact = false,
}: {
  facilities: MapFacility[];
  govs: MapGov[];
  height?: number;
  center?: [number, number];
  zoom?: number;
  caption?: string;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const layersRef = useRef<Record<string, unknown>>({});
  const heatRef = useRef<unknown>(null);
  const [active, setActive] = useState<Record<string, boolean>>({
    fully_functional: true,
    partially_functional: true,
    damaged: true,
    destroyed: true,
  });
  const [showHeat, setShowHeat] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const LeafletMod = await import("leaflet");
      const L = LeafletMod.default || LeafletMod;
      if (cancelled || !ref.current || mapRef.current) return;

      const map = L.map(ref.current, { scrollWheelZoom: false, zoomControl: true }).setView(center, zoom);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 18,
      }).addTo(map);

      const heat = L.layerGroup();
      govs.forEach((g) => {
        L.circle([g.lat, g.lng], {
          radius: 12000 + g.destructionRate * 55000,
          color: "#8c2525",
          weight: 1.5,
          opacity: 0.3,
          fillColor: "#8c2525",
          fillOpacity: 0.05 + g.destructionRate * 0.18,
        })
          .bindTooltip(
            `<strong>${esc(g.nameAr)}</strong><br/>${g.destroyed} مدمر · ${g.damaged} متضرر من أصل ${g.facilities} منشآت<br/>نسبة التعطل: <strong>${Math.round(g.destructionRate * 100)}%</strong>`,
            { direction: "top" }
          )
          .addTo(heat);
        
        L.marker([g.lat, g.lng], {
          icon: L.divIcon({
            className: "",
            html: `<div style="font:600 12px/1.2 'Noto Naskh Arabic','Traditional Arabic',serif;color:#1a1817;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;white-space:nowrap;transform:translate(-50%,-50%);text-align:center;">${esc(g.nameAr)}<br/><span style="color:#8c2525;font-weight:700">${Math.round(g.destructionRate * 100)}%</span></div>`,
          }),
          interactive: false,
        }).addTo(heat);
      });
      heat.addTo(map);
      heatRef.current = heat;

      const groups: Record<string, ReturnType<typeof L.layerGroup>> = {};
      Object.keys(COLORS).forEach((s) => (groups[s] = L.layerGroup().addTo(map)));

      facilities.forEach((f) => {
        const g = groups[f.status];
        if (!g) return;
        L.circleMarker([f.lat, f.lng], {
          radius: f.type === "hospital" ? 7 : 4.5,
          color: "#fff",
          weight: 1.5,
          fillColor: COLORS[f.status],
          fillOpacity: 0.9,
        })
          .bindPopup(
            `<div style="font:12px/1.6 'Noto Naskh Arabic','Traditional Arabic',serif;min-width:220px;text-align:right" dir="rtl">
              <div style="font-size:13px;font-weight:700;margin-bottom:4px;border-bottom:1px solid #d6d1c8;padding-bottom:4px">${esc(f.name)}</div>
              <div style="color:#6b6460;font-size:11px;margin-bottom:5px">${esc(f.governorate)} · ${esc(f.district)} · ${esc(TYPE_LABEL[f.type] || f.type)}</div>
              <div style="margin:5px 0;font-weight:700;color:${COLORS[f.status]};font-size:12px">${LABEL[f.status]}</div>
              <div style="display:flex;flex-wrap:wrap;gap:2px 8px;font-size:11px;border-top:1px solid #edeae4;padding-top:5px;margin-top:4px">
                <span>الأسرة: <strong>${f.beds}</strong></span>
                <span>أطباء/ممرضين: <strong>${f.doctors}/${f.nurses}</strong></span>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:2px 8px;font-size:11px;margin-top:3px">
                <span style="color:${f.electricity ? '#1a6b3c' : '#8c2525'}">الكهرباء: ${f.electricity ? "متوفرة" : "غير متوفرة"}</span>
                <span style="color:${f.water ? '#1a6b3c' : '#8c2525'}">المياه: ${f.water ? "متوفرة" : "غير متوفرة"}</span>
              </div>
              <div style="font-size:10.5px;margin-top:2px">
                <span>المعدات: ${f.equipmentAdequate ? "كافية" : "نقص"}</span>
                <span style="margin-right:8px">الأدوية: ${f.medicineStockLevel}%</span>
              </div>
              <div style="margin-top:5px;color:#6b6460;font-style:italic;font-size:10.5px;border-top:1px solid #edeae4;padding-top:4px">${esc(f.notes)}</div>
            </div>`
          )
          .addTo(g);
      });

      layersRef.current = groups;
      mapRef.current = map;
      setReady(true);
      setTimeout(() => map.invalidateSize(), 200);
    })();
    return () => {
      cancelled = true;
    };
  }, [facilities, govs, center, zoom]);

  useEffect(() => {
    const map = mapRef.current as { addLayer: (l: unknown) => void; removeLayer: (l: unknown) => void } | null;
    if (!map) return;
    Object.entries(layersRef.current).forEach(([s, layer]) => {
      if (active[s]) map.addLayer(layer);
      else map.removeLayer(layer);
    });
  }, [active, ready]);

  useEffect(() => {
    const map = mapRef.current as { addLayer: (l: unknown) => void; removeLayer: (l: unknown) => void } | null;
    if (!map || !heatRef.current) return;
    if (showHeat) map.addLayer(heatRef.current);
    else map.removeLayer(heatRef.current);
  }, [showHeat, ready]);

  return (
    <figure className="my-6" dir="rtl">
      <div className="border border-slate-300 bg-white p-3 rounded shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold text-slate-700 ml-2">مفتاح الخريطة التشغيلي:</span>
            {Object.keys(COLORS).map((s) => (
              <button
                key={s}
                onClick={() => setActive((a) => ({ ...a, [s]: !a[s] }))}
                className={`flex items-center gap-2 rounded border px-2.5 py-1 text-[11.5px] font-medium transition ${
                  active[s] ? "border-slate-700 bg-slate-900 text-white shadow-sm" : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLORS[s] }} />
                {LABEL[s]} ({facilities.filter((f) => f.status === s).length})
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[12px] font-bold text-slate-700 cursor-pointer select-none bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
            <input type="checkbox" checked={showHeat} onChange={(e) => setShowHeat(e.target.checked)} className="accent-slate-900" />
            إظهار كثافة تعطل المنشآت الطبية حسب المحافظة
          </label>
        </div>
        <div ref={ref} style={{ height }} className="w-full bg-slate-100 rounded border border-slate-200" />
      </div>
      {!compact && (
        <figcaption className="mt-2 text-[11px] leading-relaxed text-stone-600">
          {caption ?? (
            <>
              <strong>الشكل 1.</strong> التوزيع الجغرافي للمنشآت الصحية في سوريا حسب حالة أضرار الحرب. النقاط الكبيرة: مستشفيات، الصغيرة: مراكز رعاية أولية ومشافٍ ميدانية. التظليل الأحمر: شدة التعطل في المنشآت الصحية حسب المحافظة.
            </>
          )}{" "}
          <span style={{ color: "#8c8578" }}>خرائط الأساس: © OpenStreetMap و © CARTO.</span>
        </figcaption>
      )}
    </figure>
  );
}
