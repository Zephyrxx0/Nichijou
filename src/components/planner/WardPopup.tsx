"use client";

import React from "react";
import { CHICAGO_WARDS } from "@/db/data/chicago-wards";

export const domainLabels: Record<string, string> = {
  transit: "Transit",
  environment: "Environment",
  healthcare: "Healthcare",
  community: "Community",
  reports: "311 Reports",
};

export const domainColors: Record<string, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};

interface WardPopupProps {
  wardId: number;
  domainBreakdown: Record<string, number>;
  topAnomaly?: string;
}

export function WardPopup({ wardId, domainBreakdown, topAnomaly }: WardPopupProps) {
  const wardName = CHICAGO_WARDS.find(w => w.ward_id === wardId)?.name || `Ward ${wardId}`;

  return (
    <div className="flex flex-col gap-2 max-w-[280px]">
      <h3 className="font-bold text-foreground text-sm">{wardName}</h3>
      <div className="flex flex-wrap gap-1">
        {Object.entries(domainBreakdown).map(([domain, count]) => (
          <span 
            key={domain} 
            className="text-[10px] px-2 py-0.5 rounded-full text-foreground/90 font-medium"
            style={{ backgroundColor: domainColors[domain] || "var(--surface-raised)" }}
          >
            {domainLabels[domain] || domain}: {count}
          </span>
        ))}
      </div>
      {topAnomaly && (
        <p className="text-xs text-[var(--ink-muted)] mt-1 leading-snug">
          <span className="font-semibold text-[var(--state-error)]">Top anomaly:</span> {topAnomaly}
        </p>
      )}
    </div>
  );
}
