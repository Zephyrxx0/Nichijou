"use client";

import React from "react";
import { PlannerAggregate } from "@/db/types";
import { domainColors } from "@/lib/domain/tokens";

interface BottomDataStripProps {
  anomalyCounts: Array<{ward_id: number; domain: string; count: number}>;
  aggregates: PlannerAggregate[] | null;
  toggles?: {
    showCrime: boolean;
    setShowCrime: (b: boolean) => void;
    showAQI: boolean;
    setShowAQI: (b: boolean) => void;
    show311: boolean;
    setShow311: (b: boolean) => void;
  };
}

export function BottomDataStrip({ anomalyCounts, aggregates, toggles }: BottomDataStripProps) {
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
      <div className="flex gap-4 items-center h-full">
        {toggles ? (
          <>
            <label className="flex items-center gap-1.5 cursor-pointer group">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-red-500 to-yellow-500 shadow-sm" />
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)] group-hover:text-[var(--primary)] transition-colors">Safety</span>
              <input type="checkbox" checked={toggles.showCrime} onChange={(e) => toggles.setShowCrime(e.target.checked)} className="accent-[var(--primary)] size-2.5 rounded-sm opacity-80" />
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer group">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-green-400 to-yellow-400 shadow-sm" />
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)] group-hover:text-[var(--primary)] transition-colors">AQI</span>
              <input type="checkbox" checked={toggles.showAQI} onChange={(e) => toggles.setShowAQI(e.target.checked)} className="accent-[var(--primary)] size-2.5 rounded-sm opacity-80" />
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer group">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--state-warning)] border border-[var(--state-warning)] shadow-sm" />
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--ink-muted)] group-hover:text-[var(--primary)] transition-colors">311</span>
              <input type="checkbox" checked={toggles.show311} onChange={(e) => toggles.setShow311(e.target.checked)} className="accent-[var(--primary)] size-2.5 rounded-sm opacity-80" />
            </label>
          </>
        ) : (
          Object.entries(domainColors).map(([domain, color]) => (
            <div key={domain} className="w-[2.5px] h-[2.5px] rounded-full" style={{ backgroundColor: color }} />
          ))
        )}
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
