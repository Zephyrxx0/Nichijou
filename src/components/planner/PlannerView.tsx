"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { PlannerMap } from "./PlannerMap";
import { BottomDataStrip } from "./BottomDataStrip";
import { Search, Bookmark } from "lucide-react";

import { PlannerErrorBoundary } from "./PlannerErrorBoundary";
import { PlannerAggregate } from "@/db/types";

import { WardPopup } from "./WardPopup";
import L from "leaflet";

interface PlannerSignals {
  aggregates: PlannerAggregate[];
  points: Array<{lat: number; lng: number; wardId: number; type: string; value?: number}>;
  computedAt: string;
}

export function PlannerView({ injectionTriggered }: { injectionTriggered?: boolean }) {
  const [viewState, setViewState] = useState<"loading" | "ready" | "error">("loading");
  const [signals, setSignals] = useState<PlannerSignals | null>(null);
  const [selectedWardId, setSelectedWardId] = useState<number | null>(null);
  
  // Layer Toggles
  const [showCrime, setShowCrime] = useState(true);
  const [showAQI, setShowAQI] = useState(true);
  const [show311, setShow311] = useState(true);

  const pollCountRef = useRef(0);
  const wasEverReady = useRef(false);

  const fetchSignals = useCallback(async () => {
    try {
      const res = await fetch('/api/planner/live-signals');
      if (!res.ok) throw new Error("Failed to load live signals");
      const data = await res.json();
      setSignals(data);
      setViewState("ready");
      wasEverReady.current = true;
    } catch (err) {
      console.error("[PlannerView] Error fetching signals:", err);
      if (!wasEverReady.current) {
        setViewState("error");
      }
    }
  }, []);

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

  const handleWardTap = useCallback((wardId: number) => {
    setSelectedWardId(wardId);
  }, []);

  const selectedWardAggs = selectedWardId ? signals?.aggregates.filter(a => a.ward_id === selectedWardId) || [] : [];
  const selectedWardBreakdown: Record<string, number> = {};
  selectedWardAggs.forEach(a => {
    selectedWardBreakdown[a.domain] = Math.round(a.avg_value);
  });
  const topAnomaly = undefined;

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
        <div className="absolute inset-0 pb-[128px]">
          <PlannerMap 
            aggregates={signals?.aggregates || []} 
            points={signals?.points || []} 
            showCrime={showCrime}
            showAQI={showAQI}
            show311={show311}
            onWardTap={handleWardTap}
          />
        </div>

        {/* Top Search & Favorites Bar */}
        <div className="absolute top-4 left-4 right-4 z-[400] flex items-center gap-3">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[var(--ink-muted)] group-focus-within:text-[var(--primary)] transition-colors" />
            <input 
              type="text" 
              placeholder="Search locations or wards..." 
              className="w-full h-12 pl-11 pr-4 bg-[var(--surface-raised)]/90 backdrop-blur-xl border border-[var(--border)] rounded-full shadow-lg text-[var(--foreground)] placeholder-[var(--ink-subtle)] text-[15px] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)] transition-all"
            />
          </div>
          <button 
            className="flex shrink-0 items-center justify-center size-12 bg-[var(--surface-raised)]/90 backdrop-blur-xl border border-[var(--border)] rounded-full shadow-lg text-[var(--ink-muted)] hover:text-[var(--primary)] transition-colors active:scale-95"
            aria-label="Favorites"
          >
            <Bookmark className="size-5" />
          </button>
        </div>

        <BottomDataStrip 
          anomalyCounts={[]} 
          aggregates={signals?.aggregates || null} 
          toggles={{ showCrime, setShowCrime, showAQI, setShowAQI, show311, setShow311 }}
        />
        
        {/* Floating Overlay Card instead of Leaflet Popup */}
        {selectedWardId && (
          <>
            {/* Focus backdrop */}
            <div 
              className="absolute inset-0 z-[390] bg-black/30 backdrop-blur-[2px] animate-in fade-in duration-300"
              onClick={() => setSelectedWardId(null)}
            />
            {/* Centered Menu */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[400] w-[90%] max-w-[340px] animate-in zoom-in-95 fade-in duration-300">
              <div className="bg-[var(--surface-raised)]/95 backdrop-blur-xl shadow-2xl rounded-lg border border-[var(--border)] overflow-hidden">
                <WardPopup 
                  wardId={selectedWardId} 
                  domainBreakdown={selectedWardBreakdown} 
                  topAnomaly={topAnomaly} 
                  onClose={() => setSelectedWardId(null)}
                />
              </div>
            </div>
          </>
        )}
      </PlannerErrorBoundary>
    </div>
  );
}
