"use client";

import dynamic from "next/dynamic";
import type { MapFacility } from "@/components/DamageMap";

const DamageMap = dynamic(() => import("@/components/DamageMap"), {
  ssr: false,
  loading: () => <div className="h-[420px] w-full animate-pulse bg-stone-200" />,
});

export default function GovMap({ facilities, center }: { facilities: MapFacility[]; center: [number, number] }) {
  return <DamageMap facilities={facilities} govs={[]} center={center} zoom={9} height={420} compact />;
}
