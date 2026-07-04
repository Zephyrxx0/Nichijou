"use client";

import React from "react";
import { PlannerAggregate } from "@/db/types";
import { domainColors } from "@/lib/domain/tokens";

interface BottomDataStripProps {
  anomalyCounts: Array<{ward_id: number; domain: string; count: number}>;
  aggregates: PlannerAggregate[] | null;
}

export function BottomDataStrip({ anomalyCounts, aggregates }: BottomDataStripProps) {
  if (!aggregates) {
    return (
      <div className="absolute bottom-[80px] w-full h-12 z-30 flex items-center justify-center bg-[var(--surface-raised)]/90 backdrop-blur border-t border-[var(--border)]">
        <span className="text-[0.6875rem] text-[var(--ink-muted)]">Loading signals...</span>
      </div>
    );
  }

  if (aggregates.length === 0) {
    return (
      <div className="absolute bottom-[80px] w-full h-12 z-30 flex items-center justify-center bg-[var(--surface-raised)]/90 backdrop-blur border-t border-[var(--border)]">
        <span className="text-[0.6875rem] text-[var(--ink-muted)]">No community signals yet. Start the demo flow.</span>
      </div>
    );
  }

  const affectedWards = new Set(anomalyCounts.map(ac => ac.ward_id)).size;
  const totalAnomalies = anomalyCounts.reduce((acc, ac) => acc + ac.count, 0);

  return (
    <div className="absolute bottom-[80px] w-full h-12 z-30 flex items-center justify-between px-4 bg-[var(--surface-raised)]/90 backdrop-blur border-t border-[var(--border)] pb-safe">
      <div className="flex gap-1.5 items-center">
        {Object.entries(domainColors).map(([domain, color]) => (
          <div key={domain} className="w-[2.5px] h-[2.5px] rounded-full" style={{ backgroundColor: color }} />
        ))}
      </div>
      <div className="text-[0.6875rem] text-[var(--ink-muted)] tabular-nums">
        {affectedWards > 0 ? (
          <span>{affectedWards} wards affected · {totalAnomalies} signals</span>
        ) : (
          <span>City signals nominal</span>
        )}
      </div>
    </div>
  );
}
