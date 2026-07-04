# Phase 05: Demo Flow - Pattern Map

**Mapped:** 2026-07-04
**Files analyzed:** 22 new/modified
**Analogs found:** 18 / 22

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/app/planner/page.tsx` | page | request-response | `src/app/page.tsx` | role-match |
| `src/app/api/planner/signals/route.ts` | controller (API route) | request-response | `src/app/api/inject-event/route.ts` | role-match |
| `src/components/demo/TabBar.tsx` | component | event-driven | `src/components/conversation/BottomBar.tsx` | role-match |
| `src/components/demo/StormTrigger.tsx` | component | event-driven | `src/app/page.tsx` (settings button L261-268) | data-flow match |
| `src/components/planner/PlannerView.tsx` | component | request-response | `src/app/page.tsx` (PageState pattern) | role-match |
| `src/components/planner/PlannerMap.tsx` | component | streaming (Leaflet) | RESEARCH.md Pattern 1 (useMap hook) | no-analog |
| `src/components/planner/BottomDataStrip.tsx` | component | request-response | `src/components/daily/CardItem.tsx` (domain colors) | partial |
| `src/components/planner/SignalRipple.tsx` | component | event-driven | `src/components/conversation/AskSheet.tsx` (motion) | partial |
| `src/components/planner/WardPopup.tsx` | component | event-driven | `src/components/daily/CardItem.tsx` (domain badge) | partial |
| `src/components/planner/PlannerErrorBoundary.tsx` | component (error boundary) | N/A | `src/components/daily/CardErrorBoundary.tsx` | exact |
| `src/db/queries/planner.ts` | model/query | CRUD | `src/db/queries/community.ts` | exact |
| `src/db/data/chicago-wards.ts` | utility/data | N/A | None | no-analog |
| `src/components/demo/__tests__/StormTrigger.test.tsx` | test | N/A | `src/components/conversation/__tests__/ask-sheet.test.tsx` | exact |
| `src/components/demo/__tests__/TabBar.test.tsx` | test | N/A | `src/components/conversation/__tests__/ask-sheet.test.tsx` | exact |
| `src/components/planner/__tests__/PlannerMap.test.tsx` | test | N/A | `src/components/conversation/__tests__/ask-sheet.test.tsx` | exact |
| `src/components/planner/__tests__/PlannerView.test.tsx` | test | N/A | `src/components/conversation/__tests__/ask-sheet.test.tsx` | exact |
| `src/app/__tests__/planner-signals.test.ts` | test | N/A | `src/db/__tests__/queries.test.ts` | exact |
| `src/db/__tests__/planner-seed.test.ts` | test | N/A | `src/db/__tests__/seed.test.ts` | exact |
| `src/app/page.tsx` (MODIFY) | page | request-response | Self (existing patterns extended) | exact |
| `src/app/layout.tsx` (MODIFY) | layout | N/A | Self | exact |
| `src/db/seed.ts` (MODIFY) | model | CRUD | Self | exact |
| `src/components/conversation/BottomBar.tsx` (MODIFY) | component | N/A | Self | exact |

---

## Pattern Assignments

### `src/app/planner/page.tsx` (page, request-response)

**Analog:** `src/app/page.tsx` (CardPage, lines 1-317) + `src/app/scrap/page.tsx` (ScrapPage, lines 1-15)

**Imports pattern** (from `src/app/page.tsx` lines 1-17):
```typescript
"use client";

import { useState, useEffect, useCallback } from "react";
import { PlannerView } from "@/components/planner/PlannerView";
import { PlannerErrorBoundary } from "@/components/planner/PlannerErrorBoundary";
```

**Page structure pattern** (from `src/app/scrap/page.tsx` lines 3-14):
```typescript
// Next.js App Router page — no default export wrapper, simple component
export default function PlannerPage() {
  return (
    <PlannerErrorBoundary>
      <PlannerView />
    </PlannerErrorBoundary>
  );
}
```

**Note:** This is a direct-access route (`/planner`). The primary demo path uses client-side view switching inside `CardPage`. This page renders the same `PlannerView` component but is also accessible directly.

---

### `src/app/api/planner/signals/route.ts` (controller/API route, request-response)

**Analog:** `src/app/api/inject-event/route.ts` (lines 1-32) + `src/app/api/card/generate/route.ts` (lines 1-31)

**Imports pattern** (from `src/app/api/inject-event/route.ts` lines 1-4):
```typescript
import { NextResponse } from "next/server";
import { getDB } from "@/db";
import type { PlannerAggregate } from "@/db/types";
```

**Core GET route pattern** (from `src/app/api/card/generate/route.ts` lines 8-31):
```typescript
export async function GET(): Promise<NextResponse> {
  try {
    const db = getDB();
    const aggregates = db.prepare(`
      SELECT * FROM planner_aggregates
      ORDER BY ward_id, domain
    `).all() as PlannerAggregate[];

    return NextResponse.json({
      aggregates,
      computedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[GET /api/planner/signals] Error:", error);
    return NextResponse.json(
      { error: "Failed to load planner signals" },
      { status: 500 }
    );
  }
}
```

**Error handling pattern** (from `src/app/api/inject-event/route.ts` lines 28-31):
```typescript
  } catch (error) {
    console.error("[POST /api/inject-event] Error:", error);
    return NextResponse.json({ error: "Event injection failed" }, { status: 500 });
  }
```

**Validation pattern** (from `src/app/api/inject-event/route.ts` lines 8, 18-24):
```typescript
// Validate request body fields exist and are valid
if (!event || !event.type || !event.domain || !event.description || event.priority === undefined) {
  return NextResponse.json({ error: "Missing required event fields" }, { status: 400 });
}
```

---

### `src/components/demo/TabBar.tsx` (component, event-driven)

**Analog:** `src/components/conversation/BottomBar.tsx` (lines 1-18)

**Imports and structure pattern** (from BottomBar L1-7):
```typescript
"use client";

export function TabBar({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  // Fixed bottom bar, 56px height, max-width constrained
}
```

**Fixed positioning pattern** (from BottomBar L7-17):
```typescript
<div className="fixed bottom-0 left-0 right-0 z-[var(--z-bottom-bar)]">
  <div className="mx-auto h-14 max-w-[640px] flex items-center px-4 bg-[var(--surface-raised)] border-t border-[var(--border)]">
    {/* content */}
  </div>
</div>
```

**CSS variable usage** — TabBar adds a new z-index layer. Add to `src/app/globals.css`:
```css
--z-tab-bar: 220;
```

---

### `src/components/demo/StormTrigger.tsx` (component, event-driven)

**Analog:** Settings button in `src/app/page.tsx` (lines 261-268) + API call pattern from `handleCardItemTap` (lines 99-149)

**Button placement pattern** (from CardPage L261-268):
```typescript
<button
  onClick={handleClick}
  className="absolute top-5 right-4 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--muted)] transition-colors"
  title="Simulate storm event"
  aria-label="Simulate storm event"
>
  <Zap className="size-4 text-[var(--ink-subtle)] hover:text-[var(--domain-transit)] transition-colors" />
</button>
```

**API call + toast + state update pattern** (from CardPage L99-149):
```typescript
const handleInject = async () => {
  try {
    const res = await fetch("/api/inject-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: {
          type: "storm",
          domain: "transit",
          description: "Flash flood warning — Route 22 Clark severely impacted",
          priority: 1,
        },
      }),
    });
    const data = await res.json();
    if (data.items) {
      toast("Storm event injected — card updated"); // shadcn sonner
      onItemsUpdate(data.items);
    }
  } catch (err) {
    toast("Storm injection failed — try again");
  }
};
```

**Toast import pattern** (existing `src/app/layout.tsx` L3, L36):
```typescript
import { toast } from "sonner"; // in component, use `toast("message")`
```

---

### `src/components/planner/PlannerView.tsx` (component, request-response)

**Analog:** `src/app/page.tsx` (CardPage L21-24, L43-65) — state management + data fetching patterns

**State management pattern** (from CardPage L19-24):
```typescript
"use client";

import { useState, useEffect, useCallback } from "react";

type ViewState = "loading" | "ready" | "error";

export function PlannerView() {
  const [viewState, setViewState] = useState<ViewState>("loading");
  const [signals, setSignals] = useState<PlannerSignals | null>(null);
```

**Data fetching pattern** (from CardPage L43-60):
```typescript
const fetchSignals = useCallback(async () => {
  try {
    const res = await fetch("/api/planner/signals");
    const data = await res.json();
    if (data.aggregates) {
      setSignals(data);
      setViewState("ready");
    } else {
      setViewState("error");
    }
  } catch (err) {
    setViewState("error");
  }
}, []);

useEffect(() => {
  fetchSignals();
}, [fetchSignals]);
```

**Conditional rendering pattern** (from CardPage L235-256):
```typescript
if (viewState === "loading") {
  return <div className="flex items-center justify-center h-full">Loading map...</div>;
}

if (viewState === "error") {
  return <div className="flex items-center justify-center h-full text-[var(--ink-muted)]">Unable to load city signals.</div>;
}

return (
  <div className="relative h-full w-full">
    <PlannerMap aggregates={signals.aggregates} anomalyCounts={signals.anomalyCounts} />
    <BottomDataStrip signals={signals} />
  </div>
);
```

---

### `src/components/planner/PlannerMap.tsx` (component, streaming/Leaflet)

**Analog:** NO EXACT CODEBASE ANALOG — Use RESEARCH.md Pattern 1 (lines 236-279)

**Key pattern: `useMap()` hook for imperative leaflet.heat integration** (from RESEARCH.md L237-279):
```typescript
"use client";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";
import { useEffect, useRef } from "react";

interface HeatmapOverlayProps {
  points: Array<[number, number, number]>; // [lat, lng, intensity]
  options?: {
    radius?: number;
    blur?: number;
    maxZoom?: number;
    gradient?: Record<number, string>;
  };
}

export function HeatmapOverlay({ points, options = {} }: HeatmapOverlayProps) {
  const map = useMap();
  const layerRef = useRef<ReturnType<typeof L.heatLayer> | null>(null);

  useEffect(() => {
    if (layerRef.current) {
      map.removeLayer(layerRef.current);
    }
    layerRef.current = L.heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 18,
      minOpacity: 0.15,
      max: 1.0,
      ...options,
    }).addTo(map);

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, points, options]);

  return null;
}
```

**SSR avoidance pattern** (from RESEARCH.md L383-386):
```typescript
import dynamic from "next/dynamic";

// In planner/page.tsx:
const PlannerView = dynamic(() => import("@/components/planner/PlannerView"), { ssr: false });
```

**CSS import note:**
```typescript
import "leaflet/dist/leaflet.css";
```

---

### `src/components/planner/BottomDataStrip.tsx` (component, request-response)

**Analog:** `src/components/daily/CardItem.tsx` (lines 4-10) — domain color/icon patterns; BottomBar (positioning)

**Domain colors pattern** (from CardItem.tsx L4-10):
```typescript
const domainColors: Record<string, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};
```

**Fixed bottom strip pattern** (from BottomBar L7-17 + RESEARCH.md):
```typescript
"use client";

export function BottomDataStrip({ signals }: { signals: PlannerSignals }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-30">
      <div className="mx-auto max-w-[640px] h-12 px-4 flex items-center justify-between bg-[var(--surface-raised)]/90 backdrop-blur border-t border-[var(--border)]">
        {/* Left: domain legend icons */}
        <div className="flex items-center gap-2">
          {Object.entries(domainColors).map(([domain, color]) => (
            <span key={domain} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          ))}
        </div>
        {/* Right: anomaly counters */}
        <span className="text-xs text-[var(--ink-muted)]">
          {/* e.g. "3 wards elevated | Transit trending" */}
        </span>
      </div>
    </div>
  );
}
```

---

### `src/components/planner/SignalRipple.tsx` (component, event-driven)

**Analog:** `src/components/conversation/AskSheet.tsx` (motion spring pattern L73-77)

**Motion animation pattern** (from AskSheet L73-77):
```typescript
<motion.div
  initial={{ y: "100%" }}
  animate={{ y: "0%" }}
  exit={{ y: "100%" }}
  transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
>
```

**Adapt for ripple circles:**
```typescript
import { motion, AnimatePresence } from "motion";

export function SignalRipple({ wards, onComplete }: { wards: Array<{ lat: number; lng: number; id: number }>; onComplete: () => void }) {
  return (
    <AnimatePresence onExitComplete={onComplete}>
      {wards.map((ward) => (
        <motion.div
          key={ward.id}
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 4, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 12, duration: 3 }}
          className="absolute rounded-full bg-[var(--domain-transit)]/20"
          style={{ left: 0, top: 0, width: 60, height: 60 }}
        />
      ))}
    </AnimatePresence>
  );
}
```

---

### `src/components/planner/WardPopup.tsx` (component, event-driven)

**Analog:** `src/components/daily/CardItem.tsx` (domain badge + insight box L96-106) + AskSheet domain badge (L83-90)

**Domain badge pattern** (from AskSheet L83-90):
```typescript
<span 
  className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold text-white"
  style={{ backgroundColor: domainColors[domain] || "var(--primary)" }}
>
  {domainLabels[domain]}
</span>
```

**Popup structure pattern:**
```typescript
import { domainColors, domainLabels } from "@/components/daily/CardItem"; // extract shared maps

export function WardPopup({ wardId, domainBreakdown, topAnomaly }: WardPopupProps) {
  return (
    <div className="p-3 min-w-[200px] bg-[var(--surface-raised)] rounded-xl shadow-lg">
      <p className="text-sm font-semibold text-[var(--foreground)]">Ward {wardId}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {Object.entries(domainBreakdown).map(([domain, count]) => (
          <span key={domain} className="inline-flex items-center rounded-full px-2 py-0.5 text-xs text-white"
            style={{ backgroundColor: domainColors[domain] }}>
            {domainLabels[domain]}: {count}
          </span>
        ))}
      </div>
      {topAnomaly && <p className="mt-2 text-xs text-[var(--ink-muted)]">{topAnomaly}</p>}
    </div>
  );
}
```

---

### `src/components/planner/PlannerErrorBoundary.tsx` (component, error boundary)

**Analog:** `src/components/daily/CardErrorBoundary.tsx` (lines 1-66) — EXACT MATCH

**Copy the entire pattern** — class-based React error boundary:

```typescript
"use client";

import React, { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class PlannerErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[PlannerErrorBoundary] Caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6 bg-[var(--surface)]">
          <h2 className="text-[1.25rem] font-bold text-[var(--foreground)]">
            City Pulse
          </h2>
          <p className="mt-2 text-[0.8125rem] text-[var(--ink-muted)]">
            Unable to load the city map. Please try refreshing.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

### `src/db/queries/planner.ts` (model/query, CRUD)

**Analog:** `src/db/queries/community.ts` (lines 1-36) — EXACT MATCH for query function pattern

**Imports and function signature pattern** (from community.ts L1-36):
```typescript
import type * as Database from 'better-sqlite3';
import type { PlannerAggregate } from '../types';

export function queryPlannerAggregates(
  db: Database.Database,
  since?: string
): PlannerAggregate[] {
  return db.prepare(`
    SELECT * FROM planner_aggregates
    WHERE computed_at >= COALESCE(?, computed_at)
    ORDER BY ward_id, domain
  `).all(since || '1970-01-01') as PlannerAggregate[];
}

export function queryWardAnomalies(
  db: Database.Database,
  since: string
): Array<{ ward_id: number; domain: string; count: number; max_severity: string }> {
  return db.prepare(`
    SELECT 
      o.ward_id,
      a.domain,
      COUNT(*) as count,
      MAX(a.severity) as max_severity
    FROM anomalies a
    JOIN (
      SELECT id, ward_id FROM transit_observations
      UNION ALL SELECT id, ward_id FROM environment_observations
      UNION ALL SELECT id, ward_id FROM healthcare_observations
      UNION ALL SELECT id, ward_id FROM community_observations
      UNION ALL SELECT id, ward_id FROM reports_observations
    ) o ON a.observation_id = o.id
    WHERE a.detected_at >= ?
    GROUP BY o.ward_id, a.domain
    ORDER BY o.ward_id
  `).all(since) as Array<{ ward_id: number; domain: string; count: number; max_severity: string }>;
}
```

---

### `src/db/data/chicago-wards.ts` (utility/data, N/A)

**Analog:** NO EXACT CODEBASE ANALOG — Static data file. Follow TypeScript module conventions.

```typescript
// 50 Chicago ward centroid coordinates
// Approximate centroids — sufficient for fuzzy heatmap (per D-06)
export interface WardLocation {
  ward_id: number;
  name: string;
  lat: number;
  lng: number;
}

export const CHICAGO_WARDS: WardLocation[] = [
  { ward_id: 1, name: "West Town / Wicker Park", lat: 41.9047, lng: -87.6784 },
  { ward_id: 2, name: "Near North / Gold Coast", lat: 41.9036, lng: -87.6339 },
  // ... 50 wards total
];

export function getWardLocation(wardId: number): WardLocation | undefined {
  return CHICAGO_WARDS.find(w => w.ward_id === wardId);
}
```

---

### Test Files

All test files follow existing test patterns from:

#### Component tests → `src/components/conversation/__tests__/ask-sheet.test.tsx` (lines 1-561)

**Header pattern** (from ask-sheet.test.tsx L1-22):
```typescript
/**
 * @vitest-environment jsdom
 *
 * Wave 0 — storm-trigger.test.tsx
 *
 * Component tests for StormTrigger:
 * - Renders storm injection button
 * - Button click triggers API call
 * - Toast confirmation on success
 * - API error shows error toast
 */
```

**Imports pattern** (from ask-sheet.test.tsx L24-71):
```typescript
import { describe, expect, test, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";

// Mock motion
vi.mock("motion", () => ({
  motion: { div: (props: any) => React.createElement("div", props, props.children) },
  AnimatePresence: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
}));

// Mock lucide-react
vi.mock("lucide-react", () => ({
  Zap: ({ className }: { className?: string }) =>
    React.createElement("span", { className }, "⚡"),
  Map: ({ className }: { className?: string }) =>
    React.createElement("span", { className }, "🗺"),
  ScrollText: ({ className }: { className?: string }) =>
    React.createElement("span", { className }, "📋"),
}));
```

#### API route / DB tests → `src/db/__tests__/queries.test.ts` (lines 1-184)

**DB test setup pattern** (from queries.test.ts L1-21):
```typescript
import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import { createSchema } from '../schema';
import { runSeed } from '../seed';

describe('Planner queries', () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(':memory:');
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    createSchema(db);
    runSeed(db);
  });

  afterAll(() => {
    db.close();
  });

  test('queryPlannerAggregates returns typed array', () => {
    const res = queryPlannerAggregates(db);
    expect(res.length).toBeGreaterThan(0);
    expect(typeof res[0].ward_id).toBe('number');
    expect(typeof res[0].avg_value).toBe('number');
  });
});
```

#### Seed tests → `src/db/__tests__/seed.test.ts` (lines 1-120)

**Same beforeAll/afterAll pattern** as queries.test.ts.

---

### `src/app/page.tsx` (MODIFY — adds tab bar + storm trigger + demo mode)

**Analog:** Self — extensions follow existing patterns within the file.

**Modification points:**

1. **Add demo mode detection** (L22-23 area, RESEARCH.md L466-478):
```typescript
import { useSearchParams } from "next/navigation";

function useDemoMode() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get("demo");
  return demoParam === "full" ? "full" : "fast";
}
```

2. **Add tab state** (near L19, RESEARCH.md L294-298):
```typescript
type Tab = "card" | "planner";
const [activeTab, setActiveTab] = useState<Tab>("card");
```

3. **Wrap card view in motion slide transition** (near L257+, from AskSheet L73-77):
```typescript
import { motion, AnimatePresence } from "motion";

// ...
<AnimatePresence mode="wait">
  <motion.div
    key={activeTab}
    initial={{ x: activeTab === "planner" ? "100%" : "-100%", opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    exit={{ x: activeTab === "planner" ? "-100%" : "100%", opacity: 0 }}
    transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
  >
    {activeTab === "card" ? (
      <CardErrorBoundary>
        {/* existing card content L259-278 */}
      </CardErrorBoundary>
    ) : (
      <PlannerView />
    )}
  </motion.div>
</AnimatePresence>

<TabBar active={activeTab} onChange={setActiveTab} />
```

4. **Add StormTrigger** near card header (L261 area):
```typescript
<StormTrigger onItemsUpdate={setItems} />
```

5. **BottomBar visibility condition** (L280-283):
```typescript
<BottomBar visible={pageState === "card" && activeTab === "card"} onOpen={handleFreeFormOpen} />
```

---

### `src/app/layout.tsx` (MODIFY — no changes needed)

**Analog:** Self. The TabBar and view switching stay within `CardPage` (client-side). Root layout L1-39 remains unchanged. The Toaster at L36 is already in place for storm injection toasts.

---

### `src/db/seed.ts` (MODIFY — extend to seed `planner_aggregates`)

**Analog:** Self — existing `runSeed()` pattern (lines 48-240). Add new section after the existing domain loops.

**Extension pattern** (after existing L236 transaction block):
```typescript
// Add inside the seedAll transaction, after the 7-day loop:
// 6. Planner aggregates — compute ward-level stats from seeded observations
const insertPlanner = db.prepare(`
  INSERT INTO planner_aggregates (ward_id, domain, metric_name, avg_value, sample_count, computed_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);

db.exec(`
  INSERT INTO planner_aggregates (ward_id, domain, metric_name, avg_value, sample_count, computed_at)
  SELECT
    ward_id, 'transit', 'avg_delay_minutes',
    AVG(delay_minutes), COUNT(*), datetime('now')
  FROM transit_observations
  GROUP BY ward_id
  UNION ALL
  SELECT ward_id, 'environment', 'avg_aqi',
    AVG(metric_value), COUNT(*), datetime('now')
  FROM environment_observations WHERE metric_type = 'AQI'
  GROUP BY ward_id
  UNION ALL
  SELECT ward_id, 'healthcare', 'avg_wait_minutes',
    AVG(wait_time_minutes), COUNT(*), datetime('now')
  FROM healthcare_observations
  GROUP BY ward_id
  UNION ALL
  SELECT ward_id, 'community', 'avg_participants',
    AVG(participant_count), COUNT(*), datetime('now')
  FROM community_observations
  GROUP BY ward_id
  UNION ALL
  SELECT ward_id, 'reports', 'avg_resolution_hours',
    AVG(resolution_hours), COUNT(*), datetime('now')
  FROM reports_observations
  GROUP BY ward_id
`);
```

---

### `src/components/conversation/BottomBar.tsx` (MODIFY — shift up for tab bar)

**Analog:** Self.

**Change** (line 7): Shift from `bottom-0` to `bottom-14` (56px) to accommodate TabBar:
```typescript
// Before:
<div className="fixed bottom-0 left-0 right-0 z-[var(--z-bottom-bar)]">
// After:
<div className="fixed bottom-14 left-0 right-0 z-[var(--z-bottom-bar)]">
```

---

## Shared Patterns

### Authentication
**Source:** N/A — No auth layer in this demo app (single-user SQLite).

### Error Handling
**Source:** `src/components/daily/CardErrorBoundary.tsx` (lines 16-65)
**Apply to:** PlannerView (via PlannerErrorBoundary), PlannerMap
```typescript
// Class-based error boundary pattern
static getDerivedStateFromError(): State { return { hasError: true }; }
componentDidCatch(error: Error) { console.error("[ComponentName] Caught error:", error); }
```

### API Error Handling
**Source:** `src/app/api/inject-event/route.ts` (lines 28-31), `src/app/api/card/generate/route.ts` (lines 27-30)
**Apply to:** GET /api/planner/signals
```typescript
} catch (error) {
  console.error("[METHOD /api/route] Error:", error);
  return NextResponse.json({ error: "Human-readable message" }, { status: 500 });
}
```

### Validation
**Source:** `src/app/api/inject-event/route.ts` (lines 6, 18-24)
**Apply to:** Any API route with user input
```typescript
const VALID_VALUES = new Set(["value1", "value2"]);
if (!input || !VALID_VALUES.has(input)) {
  return NextResponse.json({ error: "Invalid value" }, { status: 400 });
}
```

### Domain Colors & Labels
**Source:** `src/components/daily/CardItem.tsx` (lines 4-18)
**Apply to:** BottomDataStrip, WardPopup, SignalRipple — all components that display domain-specific coloring
```typescript
const domainColors: Record<Domain, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};
const domainLabels: Record<Domain, string> = {
  transit: "Transit", environment: "Environment",
  healthcare: "Healthcare", community: "Community", reports: "Report",
};
```

**Recommendation:** Extract `domainColors` and `domainLabels` into a shared `@/lib/domain-constants.ts` to avoid duplication across `CardItem.tsx`, `AskSheet.tsx`, `WardPopup.tsx`, and `BottomDataStrip.tsx`.

### Motion Spring Transitions
**Source:** `src/components/conversation/AskSheet.tsx` (lines 73-77)
**Apply to:** TabBar slide transitions, SignalRipple
```typescript
transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
```

### CSS Design Tokens
**Source:** `src/app/globals.css` (lines 44-93)
**Apply to:** All new components — use `var(--*)` instead of hardcoded colors
```css
/* Surface colors */
--surface: oklch(0.93 0.015 250);
--surface-raised: oklch(0.98 0.01 250);
--ink-muted: oklch(0.52 0.01 250);
--ink-subtle: oklch(0.68 0.005 250);

/* Domain colors (L74-78) */
--domain-transit: oklch(0.72 0.10 200);
--domain-environment: oklch(0.73 0.10 155);
--domain-healthcare: oklch(0.72 0.10 35);
--domain-community: oklch(0.72 0.10 300);
--domain-reports: oklch(0.72 0.10 270);

/* Z-index (L83-93) */
--z-bottom-bar: 210;
--z-sheet-backdrop: 250;
--z-sheet: 350;
/* ADD Phase 5: */
--z-tab-bar: 220;
```

### `cn()` Utility
**Source:** `src/lib/utils.ts` (lines 1-6)
**Apply to:** All components using conditional classNames
```typescript
import { cn } from "@/lib/utils";
// Usage: cn("base-class", condition && "conditional-class")
```

### Client-Side Data Fetching
**Source:** `src/app/page.tsx` (lines 43-60)
**Apply to:** PlannerView (fetching signals)
```typescript
const fetch = useCallback(async () => {
  try {
    const res = await fetch("/api/endpoint", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    const data = await res.json();
    if (data.items) { setData(data.items); setState("ready"); }
    else { setState("error"); }
  } catch (err) { setState("error"); }
}, []);
useEffect(() => { fetch(); }, [fetch]);
```

---

## No Analog Found

Files with no close match in the codebase (planner should use RESEARCH.md patterns instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/components/planner/PlannerMap.tsx` | component | streaming/Leaflet | No Leaflet maps exist in codebase yet. Use RESEARCH.md Pattern 1 (useMap hook + leaflet.heat). |
| `src/db/data/chicago-wards.ts` | utility/data | N/A | No static geographic data files exist. Follow TypeScript module conventions. |

---

## Metadata

**Analog search scope:** `src/**/*.{ts,tsx}`
**Files scanned:** 30+ source files across `src/app/`, `src/components/`, `src/db/`, `src/lib/`
**Pattern extraction date:** 2026-07-04
