"use client";

import dynamic from "next/dynamic";
import type { MapFacility, MapGov } from "@/components/DamageMap";

const DamageMap = dynamic(() => import("@/components/DamageMap"), {
  ssr: false,
  loading: () => <div className="my-6 h-[560px] w-full animate-pulse border border-stone-300 bg-stone-200" />,
});

export default function ReportMap({ facilities, govs }: { facilities: MapFacility[]; govs: MapGov[] }) {
  return <DamageMap facilities={facilities} govs={govs} />;
}
