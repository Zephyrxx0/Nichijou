# Phase 5: Demo Flow - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-04
**Phase:** 05-demo-flow
**Areas discussed:** Demo Controls UI, Planner View Layout, Signal Visualization, Walkthrough Flow

---

## Demo Controls UI

| Option | Description | Selected |
|--------|-------------|----------|
| Floating demo panel | Collapsible panel with injection button, planner nav, and demo state indicators | |
| Woven into existing UI | Controls integrated into existing page — storm button near card header, Planner tab alongside settings gear | ✓ |
| Demo toolbar at top | Persistent thin toolbar across top of app with demo actions | |

**User's choice:** Woven into existing UI

| Option | Description | Selected |
|--------|-------------|----------|
| Clearly visible for audience | Visible "Simulate Storm" button near card header — designed for live presentation | |
| Subtle but accessible | Small icon or text link — functional but doesn't distract from card UI during normal use | ✓ |

**User's choice:** Subtle but accessible

| Option | Description | Selected |
|--------|-------------|----------|
| Card re-renders in place | Card items update inline, storm event slides in at top using existing animations | |
| Brief toast + card update | Subtle toast "Storm event injected — card updated" then card items re-render | ✓ |
| Card spine animation | Ripple/re-shuffle animation on card then reprioritized items appear | |

**User's choice:** Brief toast + card update

| Option | Description | Selected |
|--------|-------------|----------|
| Tab bar | Bottom tab bar with "My Card" and "City Pulse" tabs — persists across both views | ✓ |
| Single nav button | "City View" button near card header — one tap to Planner, one tap back | |
| Scroll-down reveal | Planner View below the DailyCard on the same page — scroll down to reveal | |

**User's choice:** Tab bar

---

## Planner View Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Full-screen map | Leaflet map fills entire viewport, ward overlays as only visual | |
| Map + data sidebar | Map ~70% width, sidebar with stats (top anomalies, domain breakdown, pulse intensity) | |
| Map + bottom data strip | Map fills most of screen with thin bottom strip showing summary stat line | ✓ |

**User's choice:** Map + bottom data strip

| Option | Description | Selected |
|--------|-------------|----------|
| Colored ward overlay polygons | Each ward as shaded polygon, color reflects pulse/anomaly level | |
| Circle markers with pulse radius | Circle markers at ward centers, radius scales with signal intensity | |
| Heatmap layer | Fuzzy, organic intensity map, no hard ward boundaries, blends across wards | ✓ |

**User's choice:** Heatmap layer

| Option | Description | Selected |
|--------|-------------|----------|
| Live stat summary | Line of key metrics — ward count, trending domain, anomaly count | |
| Domain legend + pulse | Domain color legend plus pulsing city-wide pulse indicator — visual, not numeric | |
| Both — legend on left, stats on right | Combined domain color legend with live anomaly counter on the other side | ✓ |

**User's choice:** Both — legend on left, stats on right

| Option | Description | Selected |
|--------|-------------|----------|
| Full interaction | Zoom, pan, tap/click on heatmap areas for ward-level detail popup | ✓ |
| View-only with auto-animation | Map auto-pans and zooms to highlight elevated signal areas | |
| Minimal — zoom/pan only | Allow zoom and pan for exploration, no click-to-detail popups | |

**User's choice:** Full interaction

---

## Signal Visualization

| Option | Description | Selected |
|--------|-------------|----------|
| Heatmap intensifies in affected wards | Heatmap re-renders with higher intensity in storm-affected wards over ~2s transition | |
| Pulse ripple animation | Ripple/circle animation emanates from affected ward center, fades over ~3s | |
| Both — ripple then settle | Brief ripple draws attention to affected wards, then heatmap settles at elevated intensity | ✓ |

**User's choice:** Both — ripple then settle

| Option | Description | Selected |
|--------|-------------|----------|
| Seed planner_aggregates from observations | Extend seed script to compute ward-level aggregates from observation data | |
| API route queries anomalies live | GET /api/planner/signals calls detectAndRankAnomalies() and returns live data | |
| Both — pre-seed baseline + live overlay | Seed aggregates for baseline heatmap, live API updates after storm injection | ✓ |

**User's choice:** Both — pre-seed baseline + live overlay

---

## Walkthrough Flow

| Option | Description | Selected |
|--------|-------------|----------|
| Self-guided | User clicks through each beat manually — natural, authentic demo feel | ✓ |
| Lightly scripted with cues | Subtle UI cues guide presenter through sequence | |
| Fully scripted auto-play | "Start Demo" button runs entire sequence automatically with timed transitions | |

**User's choice:** Self-guided

| Option | Description | Selected |
|--------|-------------|----------|
| Tab switch — instant | Tapping Planner tab instantly swaps view, no animation | |
| Slide transition | Planner View slides in from right, Resident slides left (Motion One) | ✓ |
| Zoom-out reveal | Map "zooms out" from card — scale/fade animation for thematic zoom-out | |

**User's choice:** Slide transition

| Option | Description | Selected |
|--------|-------------|----------|
| Pre-positioned | Default seed profile loaded, card pre-generated — starts at card view | |
| Fresh launch | Demo starts from scratch — onboarding, card generation — full user journey | |
| Both — configurable | `?demo=fast` (pre-positioned) or `?demo=full` (fresh launch) | ✓ |

**User's choice:** Both — configurable

---

## the agent's Discretion

- Exact toast wording and duration
- Tab bar icons and styling (domain colors, Pixel OS aesthetic)
- Heatmap library choice (Leaflet.heat vs react-leaflet-heat vs custom)
- Ripple animation exact timing and easing (Motion One)
- Planner aggregate seed query logic
- `GET /api/planner/signals` response shape and caching strategy
- Slide transition exact timing and spring parameters
- Demo mode query param handling
- Ward popup content structure and styling

## Deferred Ideas

None — discussion stayed within phase scope.
