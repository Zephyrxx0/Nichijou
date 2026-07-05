"use client";

import React from "react";
import { CHICAGO_WARDS } from "@/db/data/chicago-wards";

import { domainColors, domainLabels } from "@/lib/domain/tokens";

interface WardPopupProps {
  wardId: number;
  domainBreakdown: Record<string, number>;
  topAnomaly?: string;
  onClose: () => void;
}

export function WardPopup({ wardId, domainBreakdown, topAnomaly, onClose }: WardPopupProps) {
  const wardName = CHICAGO_WARDS.find(w => w.ward_id === wardId)?.name || `Ward ${wardId}`;

  // Find max value to scale the bars relative to the highest signal in the ward
  const maxCount = Math.max(...Object.values(domainBreakdown), 1);

  return (
    <div className="flex flex-col gap-3 font-sans w-full p-4">
      <div className="flex items-start justify-between border-b border-[var(--border)] pb-3">
        <div>
          <h3 className="font-semibold text-[var(--foreground)] text-[15px] tracking-tight">{wardName}</h3>
          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 font-medium">Activity Breakdown</p>
        </div>
        <button 
          onClick={onClose} 
          className="text-[var(--ink-muted)] hover:text-[var(--foreground)] transition-colors rounded-full p-1 -mr-1 -mt-1 hover:bg-[var(--surface-raised)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      {Object.keys(domainBreakdown).length > 0 ? (
        <div className="flex flex-col gap-3">
          {Object.entries(domainBreakdown).map(([domain, count]) => (
            <div key={domain} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[var(--foreground)] capitalize">
                    {domainLabels[domain] || domain}
                  </span>
                </div>
                <span className="text-[var(--ink-muted)] tabular-nums">
                  {domain === 'environment' ? `Avg AQI: ${count}` : `${count} active signals`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--surface)] rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full opacity-80" 
                  style={{ 
                    width: `${Math.min(100, (count / maxCount) * 100)}%`,
                    backgroundColor: domainColors[domain] || "var(--primary)" 
                  }} 
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-xs text-[var(--ink-muted)] py-2">No data available</div>
      )}

      {topAnomaly && (
        <div className="mt-1 rounded-lg bg-[var(--state-error)]/10 px-2.5 py-2 border border-[var(--state-error)]/20">
          <p className="text-[9px] font-bold text-[var(--state-error)] uppercase tracking-wider mb-0.5">Alert</p>
          <p className="text-[11.5px] font-medium text-[var(--foreground)] leading-snug">{topAnomaly}</p>
        </div>
      )}
    </div>
  );
}
