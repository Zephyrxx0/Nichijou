# Phase 5: Demo Flow — Research

**Researched:** 2026-07-04
**Domain:** Demo orchestration — Leaflet heatmap, tab navigation, slide transitions, storm injection wiring
**Confidence:** MEDIUM

## Summary

Phase 5 delivers the demo orchestration layer connecting all prior phases into a seamless walkthrough. The primary technical challenges are: (1) integrating a Leaflet heatmap into a Next.js App Router client component via the shadcn-map wrapper, (2) implementing client-side tab navigation that preserves view state during slide transitions, (3) seeding the `planner_aggregates` table from existing observation data, and (4) wiring the storm injection UI trigger to the existing `POST /api/inject-event` endpoint with live card re-rendering.

The shadcn-map component (`@shadcn-map/map`) is a shadcn registry component (not an npm package) that wraps react-leaflet's `MapContainer`. Heatmap rendering uses `leaflet.heat` (v0.2.0, npm) via an imperative `useMap()` hook integration pattern. Slide transitions leverage the already-installed `motion` package (v12.42.2) with spring physics matching the existing AskSheet pattern. Tab navigation uses a React state-driven pattern rather than Next.js parallel routes — simpler for a fixed 2-tab layout where both views must remain mounted.

**Primary recommendation:** Use client-side React state for tab navigation with `motion.div` + `AnimatePresence` for slide transitions, `leaflet.heat` via `useMap()` hook for the heatmap overlay, and pre-seed `planner_aggregates` with SQL computed from existing observation tables. The Planner View should poll `GET /api/planner/signals` after storm injection to detect intensity deltas.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Demo controls woven into existing UI — storm trigger near card header, bottom tab bar ("My Card" / "City Pulse")
- **D-02:** Storm injection trigger is subtle but accessible — small icon or text link near card header
- **D-03:** Storm injection confirmation via shadcn Toaster (sonner)
- **D-04:** Bottom tab bar with "My Card" and "City Pulse" tabs, persists across both views
- **D-05:** Map + bottom data strip layout — Leaflet map fills viewport, thin horizontal strip at bottom
- **D-06:** Heatmap overlay — fuzzy, organic, no hard ward boundaries, blends across wards
- **D-07:** Bottom data strip shows domain legend (left) + anomaly counters (right)
- **D-08:** Full map interaction — zoom, pan, tap for ward popup
- **D-09:** Signal spike: brief ripple animation (~3s), then heatmap settles at elevated intensity
- **D-10:** Planner data: pre-seeded `planner_aggregates` baseline + live `GET /api/planner/signals` for post-injection
- **D-11:** Self-guided demo flow — manual clicks, no automated sequence
- **D-12:** Slide transition between views via Motion One (slide in from right/left, spring physics)
- **D-13:** `?demo=fast` (pre-seeded, skip onboarding) vs `?demo=full` (fresh journey). Default: `fast`

### the agent's Discretion
- Exact toast wording and duration
- Tab bar icons and styling (domain colors, Pixel OS aesthetic)
- Heatmap library choice: `leaflet.heat` (recommended — see Standard Stack)
- Ripple animation exact timing and easing
- Planner aggregate seed query logic
- `GET /api/planner/signals` response shape and caching
- Slide transition exact timing and spring parameters
- Demo mode query param handling (state initialization, onboarding skip logic)
- Ward popup content structure and styling

### Deferred Ideas (OUT OF SCOPE)
- None

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DMO-01 | Storm injection via UI button calls POST /api/inject-event | Existing API route built (Phase 4); UI wiring via StormTrigger component with toast feedback |
| DMO-02 | Storm injection triggers Engine re-rank — card updates with reprioritized items | `reRankWithEvent()` already built (Phase 2); `runEngine()` accepts `injectEvent` option |
| DMO-03 | Planner View shows aggregated community signal on Leaflet heatmap | `leaflet.heat` + `useMap()` hook pattern; `planner_aggregates` table exists (empty); ward centroid lookup needed |
| DMO-04 | Planner View reacts to storm injection — signal spike visible | Polling `GET /api/planner/signals` after injection; ripple animation via CSS/anime.js; heatmap re-render with elevated intensity |
| DMO-05 | Full walkthrough without page reload | Client-side tab navigation (React state); both views mounted concurrently; slide transitions via `motion` |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Storm injection trigger (UI) | Browser/Client | API/Backend | Button click → fetch API → re-render card |
| Card re-rank after injection | API/Backend | — | `runEngine()` runs server-side via API route |
| Planner heatmap rendering | Browser/Client | API/Backend | Leaflet renders in browser; data from API |
| Planner aggregates seeding | Database/Storage | — | SQL computation, stored in SQLite (`planner_aggregates` table) |
| Ward signal API | API/Backend | Database/Storage | Next.js API route queries anomalies + aggregates |
| Ward signal polling | Browser/Client | — | Client `useEffect` interval or manual refresh |
| Slide transitions | Browser/Client | — | `motion` animation runs in browser |
| Tab navigation | Browser/Client | — | React `useState` + conditional rendering |
| Demo mode query params | Browser/Client | — | `useSearchParams()` detection, state initialization |
| Signal ripple animation | Browser/Client | — | CSS/canvas animation via `motion` or `animejs` |
| Toast notifications | Browser/Client | — | `sonner` toast (already in layout.tsx) |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `react-leaflet` | 5.0.0 | React wrapper for Leaflet map | [VERIFIED: npm registry] Official React bindings, 2.9M weekly downloads, peer of leaflet ^1.9.0 + react ^19.0.0 |
| `leaflet` | 1.9.4 | Lightweight open-source mapping | [VERIFIED: npm registry] 5.3M weekly, no API key needed, entire GIS community standard |
| `leaflet.heat` | 0.2.0 | Canvas-based heatmap layer for Leaflet | [VERIFIED: npm registry] 184K weekly, by Leaflet creator (mourner/github), simple `L.heatLayer()` API |
| `@types/leaflet.heat` | 0.2.5 | TypeScript declarations for leaflet.heat | [VERIFIED: npm registry] Required for typed heatmap integration |
| `motion` | 12.42.2 | Animation library (spring physics, imperative `animate`, declarative `motion.div`) | [VERIFIED: npm registry] Already installed; `AnimatePresence` + `spring` used in existing AskSheet |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@shadcn-map/map` | latest | shadcn-styled Leaflet wrapper (shadcn registry) | Map container, tile layer, zoom control, markers, popups. Installed via `pnpm dlx shadcn@latest add @shadcn-map/map` |
| `sonner` | 2.0.7 | Toast notifications | Already installed; storm injection confirmation toasts |
| `animejs` | 4.5.0 | Timed imperative animations | Already installed; ripple animation on Planner map (CSS-first alternative also viable) |
| `lucide-react` | 1.23.0 | Icons | Already installed; `Map`, `ScrollText`, `Zap` icons for tabs and storm trigger |
| `@types/leaflet` | 1.9.21 | Leaflet TypeScript types | Already likely a transitive dep; install explicitly for direct Leaflet API usage |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `react-leaflet` + `leaflet.heat` | `react-leaflet-heat` (npm wrapper) | `react-leaflet-heat` has low maintenance (last publish 2020, React 17 era); direct `leaflet.heat` via `useMap()` is more reliable and version-agnostic |
| `motion` spring slide | Next.js parallel routes (`@planner` slot) | Parallel routes add filesystem complexity for fixed 2-tab layout; client-state pattern keeps code co-located and preserves view state naturally |
| `@shadcn-map/map` tiles | Mapbox/Google Maps | Paid API keys required — violates $0 budget constraint; OSM tiles are free and sufficient for demo city-level view |
| `animejs` ripple | CSS `@keyframes` + `motion` | CSS keyframes are simpler but harder to position at ward centroids on a zooming map; `animejs` provides precise coordinate control. Both approaches viable at agent's discretion |

**Installation:**
```bash
# shadcn registry component (creates @/components/ui/map.tsx)
pnpm dlx shadcn@latest add @shadcn-map/map

# npm packages
pnpm add leaflet.heat react-leaflet @types/leaflet.heat

# Verify (leaflet already installed, motion already installed)
pnpm add @types/leaflet  # only if not already a transitive dep
```

**Version verification:** All packages confirmed on npm registry 2026-07-04. `react-leaflet` v5.0.0 requires `leaflet ^1.9.0` (project has 1.9.4) and `react ^19.0.0` (project has 19.2.4).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@shadcn-map/map` | shadcn registry (not npm) | N/A | N/A | github.com/tonghohin/shadcn-map | [SLOP on npm] | Approved — valid shadcn registry component, installs via `pnpm dlx shadcn@latest add` |
| `leaflet.heat` | npm | 11 yrs | 184K/wk | github.com/Leaflet/Leaflet.heat | [OK] | Approved |
| `leaflet` | npm | ~13 yrs | 5.3M/wk | github.com/Leaflet/Leaflet | [OK] | Approved |
| `react-leaflet` | npm | 1.5 yrs (v5) | 2.9M/wk | github.com/PaulLeCam/react-leaflet | [OK] | Approved |
| `@types/leaflet.heat` | npm | N/A | N/A | github.com/DefinitelyTyped/DefinitelyTyped | [OK] | Approved |
| `@types/leaflet` | npm | N/A | 4.2M/wk | github.com/DefinitelyTyped/DefinitelyTyped | [OK] | Approved |

**Packages removed due to [SLOP] verdict:** None — `@shadcn-map/map` flagged SLOP on npm but valid as shadcn registry component.
**Packages flagged as suspicious [SUS]:** None.

## Architecture Patterns

### System Architecture Diagram

```
┌──────────────────────────────────────────────────────────┐
│                     Browser / Client                      │
│                                                          │
│  ┌──────────────┐  [tab switch]  ┌──────────────────┐   │
│  │  Resident View│◄──────────────►│  Planner View     │   │
│  │  (CardPage)   │  motion slide  │  (PlannerView)    │   │
│  │               │                │                   │   │
│  │ ┌───────────┐ │               │ ┌───────────────┐ │   │
│  │ │StormTrigger│─┤─POST inject──►│ │  PlannerMap   │ │   │
│  │ │  (button)  │ │               │ │ (react-leaflet│ │   │
│  │ └───────────┘ │               │ │  + leaflet.   │ │   │
│  │               │               │ │  heat)        │ │   │
│  │ ┌───────────┐ │               │ └───────┬───────┘ │   │
│  │ │ DailyCard  │◄──items───────│         │          │   │
│  │ │ (re-render)│ │               │  ┌──────▼───────┐ │   │
│  │ └───────────┘ │               │  │BottomDataStrip│ │   │
│  │               │               │  │(legend+stats) │ │   │
│  └───────┬───────┘               │  └──────────────┘ │   │
│          │                       └────────┬─────────┘   │
│  ┌───────▼──────────────────────────────────────────┐   │
│  │              TabBar (fixed bottom, 56px)          │   │
│  │         [My Card] [City Pulse]                    │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────┬───────────────────────────────────┘
                       │ fetch()                      ▲ poll
                       ▼                              │
┌──────────────────────────────────────────────────────────┐
│                  API / Backend (Next.js)                  │
│                                                          │
│  POST /api/inject-event   GET /api/planner/signals       │
│  ├─ runEngine({injectEvent})  ├─ query planner_aggregates│
│  ├─ reRankWithEvent()         ├─ query anomalies (live)  │
│  └─ return updated items      └─ return ward signals     │
│                                                          │
│  POST /api/card/generate    POST /api/conversation/ask   │
│  (existing, unchanged)      (existing, unchanged)        │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│              Database / Storage (SQLite)                  │
│                                                          │
│  planner_aggregates     observations_* (5 tables)        │
│  ├─ ward_id            ├─ transit_observations           │
│  ├─ domain             ├─ environment_observations       │
│  ├─ avg_value          ├─ healthcare_observations        │
│  ├─ sample_count       ├─ community_observations         │
│  └─ computed_at        └─ reports_observations           │
│                                                          │
│  cards                  anomalies                        │
│  └─ items_json          └─ detected anomaly records      │
└──────────────────────────────────────────────────────────┘
```

### Recommended Project Structure
```
src/
├── app/
│   ├── page.tsx                    # CardPage — adds storm trigger + demo mode + tab bar
│   ├── layout.tsx                  # Root layout (Toaster, TabBar goes here or in page)
│   ├── planner/
│   │   └── page.tsx                # Planner View page (for direct URL access)
│   ├── api/
│   │   ├── inject-event/route.ts   # Existing, unchanged
│   │   └── planner/
│   │       └── signals/route.ts    # NEW: GET /api/planner/signals
│   └── scrap/
│       └── page.tsx                # Component playground for trial map/heatmap
├── components/
│   ├── demo/
│   │   ├── TabBar.tsx              # Bottom two-tab navigation
│   │   └── StormTrigger.tsx        # Injection button in card header
│   ├── planner/
│   │   ├── PlannerView.tsx         # Container: PlannerMap + BottomDataStrip
│   │   ├── PlannerMap.tsx          # Leaflet map + heatmap overlay
│   │   ├── BottomDataStrip.tsx     # Legend + anomaly counters
│   │   ├── SignalRipple.tsx        # Ripple animation overlay
│   │   ├── WardPopup.tsx           # Tap-to-inspect ward detail
│   │   └── PlannerErrorBoundary.tsx # Error boundary (modeled on CardErrorBoundary)
│   ├── daily/                      # Existing — unchanged
│   ├── conversation/               # Existing — unchanged
│   └── ui/
│       └── map.tsx                 # shadcn-map component (from pnpm dlx shadcn add)
├── db/
│   ├── seed.ts                     # Existing — extend to seed planner_aggregates
│   ├── queries/
│   │   └── planner.ts              # NEW: queryPlannerAggregates(), queryWardAnomalies()
│   └── data/
│       └── chicago-wards.ts        # NEW: Ward centroid lat/lng lookup (50 wards)
└── lib/
    ├── engine/                     # Existing — unchanged
    └── utils.ts                    # Existing — cn() utility
```

### Pattern 1: Heatmap Integration via useMap() Hook
**What:** `leaflet.heat` uses an imperative `L.heatLayer()` API, not a React component. To integrate with react-leaflet, use the `useMap()` hook inside a child component of `<Map>` to access the Leaflet map instance, then call `L.heatLayer()` in a `useEffect`.

**When to use:** Whenever a Leaflet plugin exposes an imperative API (heatmaps, clustering, custom overlays).

**Example:**
```typescript
// Source: react-leaflet useMap() docs + leaflet.heat README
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

### Pattern 2: Client-Side Tab Navigation with Slide Transitions
**What:** Instead of Next.js parallel routes, use a React `useState<"card" | "planner">` to control which view is visible. Both views remain mounted; only the visible one is displayed. Slide transitions use `motion.div` with `AnimatePresence`.

**When to use:** Fixed 2-tab layouts where both views must preserve state (map position, card items).

**Example:**
```typescript
// Source: motion docs (AnimatePresence + spring transition)
"use client";
import { motion, AnimatePresence } from "motion";
import { useState } from "react";

type Tab = "card" | "planner";

export function DemoShell() {
  const [activeTab, setActiveTab] = useState<Tab>("card");
  const slideDirection = activeTab === "planner" ? -1 : 1;

  return (
    <div className="relative overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ x: slideDirection * 100 + "%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -slideDirection * 100 + "%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
        >
          {activeTab === "card" ? <ResidentView /> : <PlannerView />}
        </motion.div>
      </AnimatePresence>

      <TabBar active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
```

### Pattern 3: Planner Aggregates Seeding (SQL)
**What:** Compute ward-level aggregates from the existing 5 observation tables and insert into `planner_aggregates`. Run as part of `runSeed()`.

**When to use:** Phase 5 extends the seed script to populate planner data.

**Example:**
```sql
-- Source: existing schema.ts (planner_aggregates table, L119-129)
-- Pattern: compute per-ward, per-domain averages from observation tables
INSERT INTO planner_aggregates (ward_id, domain, metric_name, avg_value, sample_count, computed_at)
SELECT
  ward_id,
  'transit' AS domain,
  'avg_delay_minutes' AS metric_name,
  AVG(delay_minutes) AS avg_value,
  COUNT(*) AS sample_count,
  datetime('now') AS computed_at
FROM transit_observations
GROUP BY ward_id
UNION ALL
SELECT ward_id, 'environment', 'avg_aqi', AVG(metric_value),
       COUNT(*), datetime('now')
FROM environment_observations WHERE metric_type = 'AQI'
GROUP BY ward_id
UNION ALL
-- ... repeat for healthcare, community, reports domains
```

### Pattern 4: Tab Bar Layout Adjustment
**What:** The existing BottomBar (`bottom-0`, z-210) must shift up by 56px to accommodate the new TabBar below it. The TabBar sits at `bottom-0` with z-210; the BottomBar moves to `bottom-14` (56px).

**When to use:** Adding a persistent bottom element below an existing fixed element.

### Anti-Patterns to Avoid
- **Next.js parallel routes for 2 tabs:** Adds `@planner` and `@card` slot folders with layout nesting. Over-complicated for a fixed 2-tab layout where state preservation is simpler with conditional rendering + `AnimatePresence`.
- **Custom Canvas heatmap:** Building a heatmap from scratch with Canvas 2D API is error-prone (zoom transforms, coordinate projection, blending). `leaflet.heat` handles all of this.
- **CSS-only slide transition:** `transform: translateX` alone won't animate exits properly without `AnimatePresence` lifecycle management. Use `motion` for coordinated enter/exit animations.
- **Polling without cleanup:** `setInterval` in `useEffect` must return a cleanup function. Missing cleanup causes memory leaks and stale state updates after tab switch.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Map tile rendering with zoom/pan | Custom Canvas map renderer | `react-leaflet` + `leaflet` | Handles tile loading, projection, zoom levels, mobile touch — thousands of edge cases |
| Heatmap gradient blending | Custom WebGL/Canvas blending | `leaflet.heat` | Handles additive blending, zoom scaling, pixel-perfect gradient interpolation, grid clustering for performance |
| Slide transition lifecycle | CSS-only transitions + display:none | `motion` (AnimatePresence + spring) | Manages enter/exit animation lifecycle correctly; CSS alone can't coordinate exit animations with React unmount |
| Toast notifications | Custom toast component | `sonner` (already installed) | Handles stacking, auto-dismiss, accessibility, reduced motion |
| Tab keyboard navigation | Custom keydown handlers | Native ARIA roles + `role="tablist"` | `aria-selected`, arrow key navigation, focus management — accessibility standard pattern |
| Ward polygon rendering on map | GeoJSON ward boundaries | Heatmap only (fuzzy, no boundaries) | Per D-06: "No hard ward boundaries" — heatmap achieves the organic "weather radar" aesthetic |

**Key insight:** The hardest parts to get right in this phase are (1) Leaflet heatmap integration with React's lifecycle and (2) coordinated slide transitions with state preservation. Both have well-tested library solutions — don't rebuild them.

## Common Pitfalls

### Pitfall 1: leaflet.heat Plugin Loading Order
**What goes wrong:** `L.heatLayer is not a function` — the `leaflet.heat` plugin extends the global `L` object, but if imported incorrectly with ESM, the extension may not apply before `useMap()` tries to use it.
**Why it happens:** `leaflet.heat` is a side-effect import that mutates `L`. ESM tree-shaking or import ordering can skip the side-effect.
**How to avoid:** Import as `import "leaflet.heat"` (side-effect import) before any code that calls `L.heatLayer()`. Do not use named imports from `leaflet.heat`. Test with a build (`pnpm build`) to confirm the plugin is bundled.
**Warning signs:** Runtime error in console: "L.heatLayer is not a function" or "heatLayer is undefined."

### Pitfall 2: React Leaflet SSR Hydration Mismatch
**What goes wrong:** Leaflet requires `window` (browser-only). In Next.js App Router, server-side rendering will crash if Leaflet code runs on the server.
**Why it happens:** `MapContainer` (or shadcn-map's `Map`) creates DOM-dependent objects. Server-side rendering has no DOM.
**How to avoid:** Use `"use client"` directive on all components that import from `react-leaflet` or `@/components/ui/map`. Use dynamic import with `ssr: false` for the PlannerView container:
```typescript
const PlannerView = dynamic(() => import("@/components/planner/PlannerView"), { ssr: false });
```
**Warning signs:** Build errors referencing `window` or `document`, or runtime hydration mismatch warnings.

### Pitfall 3: OSM Tile Server Rate Limiting
**What goes wrong:** During demo, if the map is panned/zoomed aggressively, OpenStreetMap's tile server may return 429 (rate limited) or slow tiles. The demo grinds to a halt.
**Why it happens:** OSM tiles are free but operated by volunteers. Heavy tile fetches can trigger rate limiting.
**How to avoid:** Use CartoDB Positron tiles (shadcn-map's default light tiles) which have better CDN distribution. Set `maxZoom: 18` on the map to prevent excessive tile fetches at extreme zoom. Pre-warm tiles by initializing the map at the demo's default view.
**Warning signs:** Blank map tiles, console network errors to `tile.openstreetmap.org`.

### Pitfall 4: Motion AnimatePresence and State Preservation
**What goes wrong:** When using `AnimatePresence mode="wait"`, the exiting component unmounts before the entering component mounts. Map position, card scroll position, and conversation state are lost.
**Why it happens:** `mode="wait"` unmounts the old component before mounting the new one, so React state in the old component is destroyed.
**How to avoid:** Use `AnimatePresence` without `mode="wait"`, or manage shared state at a parent level. For the map especially, consider keeping both views mounted and using CSS `visibility`/`z-index` instead of conditional rendering. Alternative: use `mode="popLayout"` or keep state in a parent context.
**Warning signs:** Map resets to default center on tab switch; conversation messages disappear during transition.

### Pitfall 5: Ward Centroid Data Gap
**What goes wrong:** The heatmap needs ward centroid coordinates (lat/lng for each of 50 Chicago wards). This data doesn't exist in the project yet.
**Why it happens:** Observation tables store `ward_id` but no geographic coordinates. The Planner Map needs coordinates to plot heatmap points.
**How to avoid:** Create a static lookup table (`src/db/data/chicago-wards.ts`) with 50 entries mapping `ward_id` → `{ lat, lng, name }`. Source from Chicago open data portal or approximate from known ward boundaries. This is a data dependency that blocks PlannerMap rendering.
**Warning signs:** Heatmap renders nothing because `points` array has zero entries with valid lat/lng.

## Code Examples

### Planner Signals API Route
```typescript
// Source: Existing API route pattern (src/app/api/inject-event/route.ts)
// Patterns: request.json() → validation → query DB → NextResponse.json
import { NextResponse } from "next/server";
import { getDB } from "@/db";
import type { PlannerAggregate } from "@/db/types";

export async function GET(): Promise<NextResponse> {
  try {
    const db = getDB();
    const aggregates = db.prepare(`
      SELECT * FROM planner_aggregates
      ORDER BY ward_id, domain
    `).all() as PlannerAggregate[];

    // Compute live anomaly counts per ward
    const anomalyCounts = db.prepare(`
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
      WHERE a.detected_at >= date('now', '-7 days')
      GROUP BY o.ward_id, a.domain
    `).all();

    return NextResponse.json({
      aggregates,
      anomalyCounts,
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

### Demo Mode Query Param Handling
```typescript
// Source: Next.js docs (useSearchParams) + existing CardPage pattern
// Pattern: check param on mount → conditional state initialization
"use client";
import { useSearchParams } from "next/navigation";

function useDemoMode() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get("demo");
  // Default to "fast" for demo presentations
  return demoParam === "full" ? "full" : "fast";
}

// In CardPage:
const demoMode = useDemoMode();
const [pageState, setPageState] = useState<PageState>(
  demoMode === "fast" ? "card" : "loading" // skip onboarding in fast mode
);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| GSAP + Barba.js for page transitions | Motion (motiondivision/motion) v12 for all animations | ADR-0005 (Phase 3) | Already in project; spring physics, smaller bundle, native React integration |
| Mapbox GL JS for maps | Leaflet via react-leaflet + OSM tiles | ADR-0004 (Phase 3) | Free (no API key), open-source, lighter bundle |
| Next.js parallel routes for multi-view | Client-side state with conditional rendering | This phase | Simpler for fixed 2-tab layout; preserves in-memory state without route complexity |

**Deprecated/outdated:**
- `react-leaflet-heat` npm wrapper: last published 2020, React 17 era. Use direct `leaflet.heat` via `useMap()` instead.
- `leaflet` CSS import via `<link>` tag: Use npm import + `import "leaflet/dist/leaflet.css"` for bundler compatibility.

## Runtime State Inventory

> **Phase 5 is a greenfield UI phase (new components, new API route, DB seeding extension) — not a rename/refactor phase. Runtime State Inventory is NOT applicable.**

No existing runtime state carries the old values that need migration. The `planner_aggregates` table exists but is empty (no data to migrate). The seed script extends cleanly.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Chicago has exactly 50 wards | Architecture Patterns | If ward count differs, heatmap will map incorrectly. The schema already enforces `ward_id BETWEEN 1 AND 50` — this is locked by schema design. |
| A2 | `@shadcn-map/map` installs cleanly via `pnpm dlx shadcn@latest add` and creates `@/components/ui/map.tsx` | Standard Stack | If the shadcn registry component is unavailable or incompatible with shadcn v4.12.0, fall back to direct `react-leaflet` `<MapContainer>` without the shadcn wrapper. The `react-leaflet` API is identical underneath. |
| A3 | CartoDB Positron tiles remain available and free | Pitfalls | Fall back to `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` (standard OSM tiles). Attribution still required. |
| A4 | `motion` v12.42.2 exports `animate` and `spring` from the `"motion"` package (not separate `"motion/mini"`) | Architecture Patterns | The project already imports `{ motion, AnimatePresence } from "motion"`. If `animate` is in a different export path, use `import { animate, spring } from "motion"` — same package. |
| A5 | `animejs` v4.5.0 API is stable for ripple animation | Standard Stack | If API changed, use CSS `@keyframes` + `motion` as fallback for the ripple animation. Agent's discretion on exact implementation. |
| A6 | `leaflet.heat` works with `leaflet` v1.9.4 and `react-leaflet` v5.0.0 | Common Pitfalls | If incompatible, use `leaflet.heat@0.2.0` (latest) which was built for Leaflet 1.x. React-leaflet v5 uses Leaflet 1.x — should be compatible. |
| A7 | Ward centroid coordinates can be approximated (don't need exact boundary polygons) | Common Pitfalls | Per D-06, no hard ward boundaries — centroids are sufficient. If exact data is unavailable, approximate from Chicago ward maps. |

## Open Questions

1. **Ward centroid data source**
   - What we know: Need 50 ward centroid coordinates. Schema validates `ward_id BETWEEN 1 AND 50`.
   - What's unclear: Exact lat/lng for each ward. Chicago Data Portal has ward boundary GeoJSON that can be processed.
   - Recommendation: Create a static TS lookup with approximate centroids for Chicago's 50 wards. Exact precision not required (heatmap is fuzzy). Agent's discretion on sourcing.

2. **TabBar vs BottomBar z-index stacking**
   - What we know: BottomBar is at `bottom-0` with `z-[var(--z-bottom-bar)]` (210). TabBar should sit below it at the true bottom.
   - What's unclear: Should BottomBar shift up by 56px, or should TabBar be above BottomBar (less conventional)?
   - Recommendation: TabBar at true `bottom-0` (z-210), BottomBar shifted to `bottom-14` (above TabBar). This follows iOS/Android convention where tab bar is the lowest element.

3. **PlannerView navigation approach: separate page vs in-page view switching**
   - What we know: D-04 says "Both views are separate pages/routes navigated via the tab bar." But full walkthrough (DMO-05) requires no page reload.
   - What's unclear: Should `/planner` be a separate Next.js route, or purely client-side view switching?
   - Recommendation: Implement as client-side view switching in `CardPage` (both views rendered, visibility toggled) for the seamless no-reload demo. Optionally also create `/planner` as a direct-access route that renders the same `PlannerView` component — but the primary demo path uses in-page switching.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime | ✓ | v26.3.0 | — |
| pnpm | Package manager | ✓ | 11.7.0 | — |
| Next.js | Framework | ✓ | v16.2.10 | — |
| shadcn CLI | `@shadcn-map/map` install | ✓ | 4.12.0 | Direct `react-leaflet` as fallback |
| SQLite (better-sqlite3) | DB queries, seeding | ✓ | 12.11.1 | — |
| `motion` | Slide transitions | ✓ | 12.42.2 (already installed) | — |
| `animejs` | Ripple animation | ✓ | 4.5.0 (already installed) | CSS keyframes fallback |
| `sonner` | Toasts | ✓ | 2.0.7 (already installed) | — |
| OpenStreetMap tiles | Map rendering | ✓ | Free, no API key | CartoDB Positron (shadcn-map default) |
| Docker | (none required) | ✗ | — | Not needed |

**Missing dependencies with fallback:**
- Docker: Not required. Local SQLite + Next.js dev server suffice.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest v4.1.9 + @testing-library/react v16.3.2 |
| Config file | `vitest.config.ts` (project root, already configured) |
| Quick run command | `pnpm test` (vitest run) |
| Full suite command | `pnpm test` (vitest run) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DMO-01 | Storm injection button calls POST /api/inject-event and updates card | integration | `pnpm test -- -t "storm"` | ❌ Wave 0 |
| DMO-02 | Card items re-rank after injection (inject event at position 0) | unit | `pnpm test -- -t "reRank"` | ✅ `re-rank.test.ts` |
| DMO-03 | Planner heatmap renders with ward data | integration | `pnpm test -- -t "planner"` | ❌ Wave 0 |
| DMO-04 | Planner detects anomaly intensity change after injection | integration | `pnpm test -- -t "signal"` | ❌ Wave 0 |
| DMO-05 | Full walkthrough: 6 beats without page reload | e2e / manual | Manual demo run | ❌ Manual |

### Sampling Rate
- **Per task commit:** `pnpm test` (vitest run, existing suite + new phase tests)
- **Per wave merge:** `pnpm test` (full suite)
- **Phase gate:** Full suite green + manual walkthrough (DMO-05)

### Wave 0 Gaps
- [ ] `src/components/demo/__tests__/StormTrigger.test.tsx` — covers DMO-01 (button render, click → API call, toast)
- [ ] `src/components/demo/__tests__/TabBar.test.tsx` — covers tab navigation, ARIA roles, keyboard
- [ ] `src/components/planner/__tests__/PlannerMap.test.tsx` — covers map render, heatmap data, ward popup
- [ ] `src/components/planner/__tests__/PlannerView.test.tsx` — covers full PlannerView mount, error states
- [ ] `src/app/__tests__/planner-signals.test.ts` — covers GET /api/planner/signals response shape
- [ ] `src/db/__tests__/planner-seed.test.ts` — covers planner_aggregates seeding integrity
- [ ] Framework: Vitest already installed and configured — no new setup needed

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth layer in demo app |
| V3 Session Management | No | No sessions in demo app |
| V4 Access Control | No | Single-user SQLite, no multi-tenant access control |
| V5 Input Validation | Yes | `POST /api/inject-event` already validates domain against `VALID_DOMAINS`. New `GET /api/planner/signals` has no user input. Demo query param (`?demo=fast|full`) — validate against allowed set. |
| V6 Cryptography | No | No cryptographic operations in this phase |

### Known Threat Patterns for Next.js + Leaflet

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| XSS via injection payload rendering | Tampering | `InjectEvent.description` is rendered in card UI — ensure React's default escaping is not bypassed (no `dangerouslySetInnerHTML`). API route validates domain against set. |
| Open redirect via demo param | Spoofing | `?demo` param only accepts `"fast"` or `"full"` — reject all other values, default to `"fast"`. |
| Leaflet popup XSS | Tampering | `L.popup().setContent()` can accept HTML. Use `setContent(text)` (escapes) or sanitize if HTML is needed for domain badges. |
| Unvalidated `?demo` parameter reading | Information Disclosure | Using `useSearchParams()` directly — safe as long as the value is only compared against known strings and not used in server-side redirects or HTML insertion. |

## Sources

### Primary (HIGH confidence)
- [VERIFIED: npm registry] `react-leaflet` v5.0.0, `leaflet` v1.9.4, `leaflet.heat` v0.2.0, `@types/leaflet.heat` v0.2.5 — all confirmed on npm with version, peer dependencies, and download stats
- [VERIFIED: npm registry] `motion` v12.42.2 — already installed, confirmed by `package.json`
- [VERIFIED: npm registry] `sonner` v2.0.7, `animejs` v4.5.0, `lucide-react` v1.23.0 — already installed

### Secondary (MEDIUM confidence)
- [CITED: context7/tonghohin/shadcn-map] — shadcn-map component API (Map, MapTileLayer, MapZoomControl, MapMarker, MapPopup)
- [CITED: context7/leaflet/leaflet.heat] — L.heatLayer() API reference, gradient configuration, options
- [CITED: context7/vercel/next.js] — parallel routes, useSearchParams, preserving UI state
- [CITED: context7/websites/motion_dev] — animate() with spring physics, AnimatePresence, transition API

### Tertiary (LOW confidence)
- [WebFetch: npmjs.com/package/leaflet.heat] — package metadata, version history, TypeScript declarations

### Codebase Sources (authoritative for existing patterns)
- `src/app/page.tsx` — CardPage structure (page states, fetchCard, conversation handlers)
- `src/app/layout.tsx` — Root layout with Toaster, fonts
- `src/app/api/inject-event/route.ts` — Existing inject-event API (domain validation, engine call, error response)
- `src/lib/engine/index.ts` — runEngine() with injectEvent option, re-rank flow
- `src/lib/engine/re-rank.ts` — reRankWithEvent() implementation
- `src/db/schema.ts` — planner_aggregates table definition, indexes
- `src/db/types.ts` — PlannerAggregate, CardRecord, AnomalyRecord types
- `src/db/seed.ts` — Existing seed pattern (mulberry32, transactions, prepared statements)
- `src/components/conversation/BottomBar.tsx` — Fixed bottom bar pattern (z-index, max-width)
- `src/components/conversation/AskSheet.tsx` — motion AnimatePresence + spring transition (stiffness 300, damping 28, mass 0.8)
- `src/db/queries/anomalies.ts` — Z-score and moving average anomaly detection queries
- `src/lib/engine/anomaly-detector.ts` — detectAndRankAnomalies() (live anomaly data source for planner signals)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages verified on npm registry with version, peer deps, and download stats
- Architecture: MEDIUM — patterns confirmed via Context7 and codebase analysis; ward centroid data and exact shadcn-map integration need trial verification
- Pitfalls: MEDIUM — identified from known Leaflet + React integration challenges and OSM limitations

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (30 days — stable packages, no breaking changes expected)
