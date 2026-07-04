# Phase 5: Demo Flow - Context

**Gathered:** 2026-07-04
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers the demo orchestration layer — a bottom tab bar navigates between the Resident card view and a Planner View with a Leaflet heatmap, a storm injection trigger woven into the existing card UI re-ranks the card live, and the full self-guided walkthrough (morning card → tap-to-ask → free-form ask → storm injection → card re-rank → planner zoom-out) runs without page reload.
</domain>

<decisions>
## Implementation Decisions

### Demo Controls UI
- **D-01:** Demo controls are woven into the existing UI — a subtle storm injection trigger (small icon/text link) near the card header, and a bottom tab bar for Resident/Planner navigation. No separate floating panel.
- **D-02:** Storm injection trigger is subtle but accessible — a small icon or text link, functional without distracting from the card UI.
- **D-03:** On storm injection, a brief toast confirms the action ("Storm event injected — card updated"), then the card re-renders with the reprioritized items. Uses existing shadcn Toaster.
- **D-04:** Bottom tab bar with two tabs: "My Card" (Resident view) and "City Pulse" (Planner View). Both views are separate pages/routes navigated via the tab bar, which persists across both.

### Planner View Layout
- **D-05:** Map + bottom data strip layout — the Leaflet map fills most of the viewport, with a thin horizontal strip at the bottom.
- **D-06:** Heatmap layer on the map — fuzzy, organic intensity visualization using a heatmap overlay (e.g., Leaflet.heat or similar). No hard ward boundaries. Blends across wards for a "city feel" view.
- **D-07:** Bottom data strip shows domain color legend on the left and live anomaly counters/stat summary on the right. Compact horizontal strip. Example: `[legend icons] | 3 wards elevated | Transit trending | 2 anomalies today`.
- **D-08:** Full map interaction — zoom, pan, and tap/click on heatmap areas for a popup with ward-level detail (top anomaly, domain breakdown). The live audience can explore.

### Signal Visualization
- **D-09:** After storm injection, affected wards show a brief ripple animation (circle emanating from ward center, ~3s fade), then the heatmap settles at elevated intensity. Both the ripple and the lasting intensity change are visible.
- **D-10:** Planner data sources: pre-seeded `planner_aggregates` table for the baseline heatmap (computed from existing observation seed data), plus a live API route (`GET /api/planner/signals`) that queries anomaly data for post-injection updates. The Planner View renders baseline on mount, then polls/refreshes after storm injection.

### Walkthrough Flow
- **D-11:** Self-guided demo — the presenter clicks through each beat manually (tap card item, type question, click storm button, tap Planner tab). No automated sequence or scripted prompts.
- **D-12:** Slide transition between Resident and Planner views — the Planner View slides in from the right, Resident slides left (Motion One). Clean page transition feel.
- **D-13:** Configurable demo start via query param: `?demo=fast` starts pre-positioned (onboarding done, card pre-generated from seed profile) for short presentations; `?demo=full` starts from fresh app launch for the full user journey. Default is `fast` for demo.

### the agent's Discretion
- Exact toast wording and duration
- Tab bar icons and styling (domain colors, Pixel OS aesthetic)
- Heatmap library choice (Leaflet.heat vs react-leaflet-heat vs custom implementation)
- Ripple animation exact timing and easing
- Planner aggregate seed query logic (SQL to compute ward-level aggregates from observation tables)
- `GET /api/planner/signals` response shape and caching strategy
- Slide transition exact timing and spring parameters (Motion One)
- Demo mode query param handling (state initialization, onboarding skip logic)
- Ward popup content structure and styling
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` — DMO-01 through DMO-05 (storm injection trigger, card re-rank, planner view, signal spike, full walkthrough)
- `.planning/ROADMAP.md` — Phase 5 success criteria (4 items), depends on Phase 4

### Architecture Decisions
- `docs/adr/0004-shadcn-map.md` — shadcn-map (Leaflet) for Planner View only, OpenStreetMap tiles (free, no API key), pulses as colored ward overlays
- `docs/adr/0005-animation-stack.md` — Motion One + Anime.js for animations (slide transitions, ripple effects)
- `docs/adr/0002-sqlite-storage.md` — SQLite via better-sqlite3, WAL mode, planner_aggregates table

### Domain Model
- `contexts/engine/CONTEXT.md` — Observation → Anomaly → Insight hierarchy, Pulse/Planner concepts, Domain definitions
- `contexts/daily-briefing/CONTEXT.md` — Daily Card structure, Card Item model, Profile attributes

### Data Layer (Phase 1 output)
- `src/db/types.ts` — `PlannerAggregate` (L97-105), `CardRecord` (with `trigger_event` column), `ObservationRow`, `AnomalyRecord`
- `src/db/schema.ts` — `planner_aggregates` table (L119-129) with `idx_planner_ward` index — exists but has no data and no query functions
- `src/db/index.ts` — `getDB()` singleton with WAL mode + auto-init
- `src/db/seed.ts` — Deterministic 7-day seed with anomaly patterns (AQI spike day 5, pharmacy wait creep, 22 Clark delay) — Phase 5 extends this to seed `planner_aggregates`
- `src/db/queries/anomalies.ts` — `detectAnomaliesZScore()`, `detectAnomaliesMovingAvg()` — anomaly data source for planner signals API

### Engine (Phase 2 output)
- `src/lib/engine/index.ts` — `runEngine()` entry point, already accepts `injectEvent` in `EngineOptions` for re-rank
- `src/lib/engine/re-rank.ts` — `reRankWithEvent()` — inserts inject event item at position 0, caps at 5 items. Already built and tested.
- `src/lib/engine/types.ts` — `InjectEvent` (type, domain, description, priority), `EngineOptions`, `RankedAnomaly`
- `src/lib/engine/cache.ts` — `getTodayCard()`, `persistCard()` — card caching layer
- `src/lib/engine/__tests__/engine.test.ts` — Integration tests for `runEngine` with `injectEvent` (includes "Flash flood on route 22" test case at L133)
- `src/lib/engine/__tests__/re-rank.test.ts` — Unit tests for `reRankWithEvent`
- `.planning/phases/02-intelligence-engine/02-CONTEXT.md` — Phase 2 decisions (cache-first, engine structure, error recovery, re-rank module)

### Onboarding & Card UI (Phase 3 output)
- `src/app/page.tsx` — CardPage with onboarding gate, DailyCard, PullToRefresh. Phase 5 adds: storm injection trigger, tab bar, demo mode handling.
- `src/components/daily/DailyCard.tsx` — Card container with greeting, date, card items list
- `src/components/daily/CardItem.tsx` — Card item with domain badge, confidence styling, `cursor-pointer`
- `src/components/daily/CardErrorBoundary.tsx` — Error boundary for card — Planner View should also have error handling
- `src/components/daily/types.ts` — `Domain`, `CardItemData`, `Confidence`, `DailyCardProps` types
- `.planning/phases/03-onboarding-daily-card/03-CONTEXT.md` — Phase 3 decisions (onboarding gate, card UI, pull-to-refresh)

### Conversation (Phase 4 output)
- `src/app/page.tsx` — Main page also hosts AskSheet, BottomBar — Phase 5 tab bar and storm trigger share this page
- `src/components/conversation/index.ts` — Barrel export: AskSheet, BottomBar, ChatBubble, ThinkingIndicator, QuestionInput, EmptyState
- `src/app/api/inject-event/route.ts` — `POST /api/inject-event` — already built. Phase 5 wires the UI button to this endpoint.
- `src/app/api/conversation/ask/route.ts` — `POST /api/conversation/ask` — part of the full demo walkthrough
- `.planning/phases/04-ask-dailycity/04-CONTEXT.md` — Phase 4 decisions (sheet UX, engine strategy, thread state)

### Infrastructure
- `src/app/layout.tsx` — Root layout with fonts, Toaster, global CSS. Bottom tab bar goes here or wraps pages.
- `src/app/globals.css` — Design tokens (domain colors L74-78), `card-enter` animation, `pulse-wave`, reduced-motion support

### Project Constraints
- `.planning/PROJECT.md` — $0 budget, hackathon timeline, Pixel OS-inspired design system, Gemini free tier (1500 req/day)
- `.planning/research/PITFALLS.md` — Live storm injection must be API-driven (not manual SQL), Gemini rate limiting risk
- `.planning/research/SUMMARY.md` — Key pitfall: "Live storm injection breaks demo chronology"
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `POST /api/inject-event` (`src/app/api/inject-event/route.ts`) — fully built and tested. Accepts `{ type, domain, description, priority }`, calls `runEngine({ injectEvent, forceRegenerate: true })`, returns updated card items. Phase 5 wires a UI button to this.
- `reRankWithEvent()` (`src/lib/engine/re-rank.ts`) — already inserts inject event at position 0, caps at 5 items. No changes needed.
- `runEngine()` (`src/lib/engine/index.ts:39`) — already accepts `injectEvent` in `EngineOptions`. Phase 5 injection flows through this unchanged.
- `detectAndRankAnomalies()` (`src/lib/engine/anomaly-detector.ts`) — produces `RankedAnomaly[]`. Planner signals API can call this or its underlying queries directly.
- `CardPage` (`src/app/page.tsx:16`) — manages page state (loading/onboarding/card/error). Phase 5 adds storm injection trigger and tab bar. Demo mode query param handling integrated here.
- `Toaster` (`src/app/layout.tsx`) — shadcn sonner toast. Phase 5 uses `toast()` for storm injection confirmation.
- `domainColors` map (`src/components/daily/CardItem.tsx:4-10`) — CSS variable map for all 5 domains. Reused in Planner View's bottom data strip legend.
- `getDB()` singleton (`src/db/index.ts:28`) — Planner aggregates seeding and signals API use this.
- `CardErrorBoundary` (`src/components/daily/CardErrorBoundary.tsx`) — pattern for error handling. Planner View should have similar protection.
- Package dependencies: `motion` (Motion One), `ai` (Vercel AI SDK), `sonner` (toast) already installed. Need to add: `@shadcn-map/map` + Leaflet heatmap library.

### Established Patterns
- `@/*` import alias — planner code uses `@/components/planner/`, `@/lib/`, `@/db/`
- Named exports only — no default exports convention from all prior phases
- TypeScript strict mode + ESM
- CSS custom properties for design tokens — `var(--domain-*)`, `var(--ink-*)`, `var(--surface-*)`
- `cn()` utility from `src/lib/utils.ts` — className merging throughout
- Next.js App Router — API routes at `src/app/api/*`, client components with `"use client"` directive
- Client-side data fetching: fetch API routes from `useEffect`, manage loading/error/data state
- API route pattern: `request.json()`, validation, error response with `NextResponse.json({ error })`, 200/400/500 status
- Motion One for animation — slide transitions, ripple effects use Motion One spring physics
- Component playground (`/scrap` page) with registry pattern — Phase 5 trial components (heatmap, signal spike) can be drafted here first

### Integration Points
- `POST /api/inject-event` — Phase 5 storm button calls this. Response contains updated card items — wire to `setItems()` for live card update.
- `POST /api/card/generate` — existing card generation route. Not directly used by Phase 5 but card page fetches this on mount.
- `POST /api/conversation/ask` — Phase 4 conversation route. Part of the full walkthrough (tap-to-ask, free-form ask beats).
- `src/app/page.tsx` — Main Resident page. Phase 5 adds storm injection trigger and integrates with tab bar.
- **NEW page route**: `src/app/planner/page.tsx` — Planner View with Leaflet heatmap. Navigated to via "City Pulse" tab.
- **NEW API route**: `GET /api/planner/signals` — serves planner aggregate data (baseline from seeded table, live from anomaly queries after injection).
- **NEW components**: PlannerMap (heatmap + interaction), SignalRipple (ripple animation), BottomDataStrip (legend + stats), StormTrigger (injection button), TabBar (bottom navigation).
- **Seed extension**: `src/db/seed.ts` needs to compute and populate `planner_aggregates` from existing observation data.
- **Map packages to install**: `@shadcn-map/map` (Leaflet wrapper per ADR-0004), plus a Leaflet heatmap plugin (e.g., `leaflet.heat` or `react-leaflet-heat`).
- **Navigation**: The bottom tab bar manages which page/view is visible. Page transitions via Motion One. Both views remain mounted or use Next.js parallel routes.
</code_context>

<specifics>
## Specific Ideas

- The bottom tab bar should feel like a natural part of the app — same Pixel OS calm aesthetic, using domain colors subtly. The "City Pulse" tab is the final demo beat, so it should feel like a reveal.
- The heatmap should feel organic, not like a traditional GIS tool. Soft color gradients, no hard ward boundaries. Think "weather radar" but for city well-being.
- The ripple animation on storm injection is the key visual beat connecting the individual Resident experience to the community-level Planner View — it should feel both dramatic and calm.
- The slide transition between views should be smooth and satisfying — Motion One's spring physics create a natural-feeling lateral movement, not a jarring jump.
- The demo flow should feel like a natural progression: the user starts with "my day," gets curious about the city, then zooms out to see the bigger picture. The UI should support this narrative without forcing it.
- Storm injection button placement should be intuitive — near the card header, perhaps alongside the date/greeting, subtle enough to not distract but easy to find during the demo.
- The `planner_aggregates` seeding should compute ward-level stats from existing observation data — averages, anomaly counts, domain breakdowns — so the baseline heatmap has real data to display.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.
</deferred>

---

*Phase: 5-Demo Flow*
*Context gathered: 2026-07-04*
