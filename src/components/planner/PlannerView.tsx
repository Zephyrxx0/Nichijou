"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { PlannerMap } from "./PlannerMap";
import { BottomDataStrip } from "./BottomDataStrip";
import { SignalRipple } from "./SignalRipple";
import { PlannerErrorBoundary } from "./PlannerErrorBoundary";
import { PlannerAggregate } from "@/db/types";
import { createRoot } from "react-dom/client";
import { WardPopup } from "./WardPopup";
import L from "leaflet";

interface PlannerSignals {
  aggregates: PlannerAggregate[];
  anomalyCounts: Array<{ward_id: number; domain: string; count: number; max_severity: string}>;
  computedAt: string;
}

export function PlannerView({ injectionTriggered }: { injectionTriggered?: boolean }) {
  const [viewState, setViewState] = useState<"loading" | "ready" | "error">("loading");
  const [signals, setSignals] = useState<PlannerSignals | null>(null);
  const [affectedWardIds, setAffectedWardIds] = useState<number[]>([]);
  const pollCountRef = useRef(0);
  const popupRootRef = useRef<any>(null);

  const fetchSignals = useCallback(async () => {
    try {
      const res = await fetch('/api/planner/signals');
      if (!res.ok) throw new Error("Failed to load signals");
      const data = await res.json();
      setSignals(data);
      setViewState("ready");
    } catch (err) {
      console.error("[PlannerView] Error fetching signals:", err);
      if (viewState !== "ready") {
        setViewState("error");
      }
    }
  }, [viewState]);

  useEffect(() => {
    fetchSignals();
  }, [fetchSignals]);

  useEffect(() => {
    if (injectionTriggered) {
      pollCountRef.current = 0;
      const interval = setInterval(() => {
        if (pollCountRef.current < 5) {
          fetchSignals();
          pollCountRef.current++;
        } else {
          clearInterval(interval);
        }
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [injectionTriggered, fetchSignals]);

  const handleWardTap = useCallback((wardId: number, latlng: L.LatLng, map: L.Map) => {
    if (!signals) return;
    
    // Calculate breakdown
    const wardAggs = signals.aggregates.filter(a => a.ward_id === wardId);
    const breakdown: Record<string, number> = {};
    wardAggs.forEach(a => {
      breakdown[a.domain] = Math.round(a.avg_value);
    });

    const wardAnomalies = signals.anomalyCounts.filter(a => a.ward_id === wardId);
    const topAnomaly = wardAnomalies.length > 0 ? `${wardAnomalies[0].domain} anomaly (${wardAnomalies[0].max_severity})` : undefined;

    const popupContent = document.createElement("div");
    
    // Use React 18 createRoot
    if (!popupRootRef.current) {
      popupRootRef.current = createRoot(popupContent);
    }
    
    popupRootRef.current.render(<WardPopup wardId={wardId} domainBreakdown={breakdown} topAnomaly={topAnomaly} />);

    L.popup({
      closeButton: true,
      autoClose: true,
      className: "ward-popup",
    })
      .setLatLng(latlng)
      .setContent(popupContent)
      .openOn(map);
  }, [signals]);

  if (viewState === "loading") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[var(--background)]">
        <span className="text-[var(--ink-muted)]">Loading map...</span>
      </div>
    );
  }

  if (viewState === "error") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[var(--background)]">
        <span className="text-[var(--ink-muted)]">Unable to load city signals.</span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--background)]">
      <PlannerErrorBoundary>
        <div className="absolute inset-0 pb-12">
          <PlannerMap 
            aggregates={signals?.aggregates || []} 
            anomalyCounts={signals?.anomalyCounts || []} 
            onWardTap={handleWardTap}
          />
          {affectedWardIds.length > 0 && (
            <SignalRipple 
              affectedWardIds={affectedWardIds} 
              onComplete={() => setAffectedWardIds([])} 
            />
          )}
        </div>
        <BottomDataStrip 
          anomalyCounts={signals?.anomalyCounts || []} 
          aggregates={signals?.aggregates || null} 
        />
      </PlannerErrorBoundary>
    </div>
  );
}
