---
phase: 05
slug: demo-flow
status: partial
nyquist_compliant: false
wave_0_complete: true
created: 2026-07-04
updated: 2026-07-04
---

# Phase 05 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + React Testing Library |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-T1 | 01 | 1 | DMO-03 | — | N/A — data integrity | unit | `npx vitest run src/db/data/__tests__/chicago-wards.test.ts` | ✅ | ✅ green (6/6) |
| 05-01-T2 | 01 | 1 | DMO-03 | — | N/A — data seeding | unit | `npx vitest run src/db/queries/__tests__/planner.test.ts` | ✅ | ⚠️ partial (5/10 green, escalated 5 queryWardAnomalies tests) |
| 05-01-T3 | 01 | 1 | DMO-03 | — | N/A — API endpoint | unit | `npx vitest run src/app/api/planner/signals/__tests__/route.test.ts` | ✅ | ✅ green (6/6) |
| 05-02-T1 | 02 | 2 | DMO-03 | — | N/A — map rendering | manual | — | — | ⬜ manual-only |
| 05-02-T2 | 02 | 2 | DMO-03, DMO-04 | — | N/A — data display + animation | unit | `npx vitest run src/components/planner/__tests__/BottomDataStrip.test.tsx` | ✅ | ✅ green (8/8) |
| 05-02-T3 | 02 | 2 | DMO-04 | — | N/A — animation | manual | — | — | ⬜ manual-only |
| 05-03-T1 | 03 | 3 | DMO-01 | — | N/A — demo UI | unit | `npx vitest run src/components/demo/__tests__/StormTrigger.test.tsx` | ✅ | ✅ green (10/10) |
| 05-03-T2 | 03 | 3 | DMO-05 | — | N/A — navigation | unit | `npx vitest run src/components/demo/__tests__/TabBar.test.tsx` | ✅ | ✅ green (10/10) |
| 05-03-T3 | 03 | 3 | DMO-01, DMO-02, DMO-05 | — | N/A — integration | manual | — | — | ⬜ manual-only |

*Status: ✅ green · ⚠️ partial · ⬜ pending · ❌ red · 🔷 manual-only*

---

## Wave 0 Requirements

- [x] `vitest.config.ts` — existing project config used
- [x] `src/components/demo/__tests__/` — test directory created
- [x] `src/components/planner/__tests__/` — test directory created
- [x] `src/db/data/__tests__/` — test directory created
- [x] `src/db/queries/__tests__/` — test directory created
- [x] `src/app/api/planner/signals/__tests__/` — test directory created

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PlannerMap heatmap renders on Leaflet | DMO-03 | Leaflet + canvas rendering not testable in JSDOM | Open Planner View, verify heatmap overlay visible on OSM tiles |
| SignalRipple animation after injection | DMO-04 | Motion One animation verification requires visual inspection | Trigger storm injection, verify ripple emanates from affected wards |
| WardPopup on tap interaction | DMO-03 | Leaflet popup requires real map context | Tap heatmap area, verify popup shows ward details |
| PlannerView full composition | DMO-03, DMO-04 | Composes map + animation + data strip | Open /planner, verify all sub-components render correctly |
| Slide transition between views | DMO-05 | Motion One AnimatePresence not testable in JSDOM | Tap "City Pulse" tab, verify slide animation plays |
| Full walkthrough without page reload | DMO-05 | End-to-end demo flow manual verification | Run through all 6 demo beats, verify no page reload |

### Escalated — Implementation Bug

| Gap | Requirement | Reason | Fix Required |
|-----|-------------|--------|-------------|
| `queryWardAnomalies(db, since)` — 5 tests fail | DMO-03, DMO-04 | SQL subquery references `observation_id` but all 5 observation tables use `id` as primary key. Error: `SqliteError: no such column: observation_id` at `src/db/queries/planner.ts:13` | Change `SELECT observation_id, ward_id FROM transit_observations` → `SELECT id AS observation_id, ward_id FROM transit_observations` in all 5 UNION ALL branches |

---

## Validation Audit 2026-07-04

| Metric | Count |
|--------|-------|
| Gaps found | 13 |
| Resolved (automated) | 6 |
| Manual-only (accepted) | 6 |
| Escalated (impl bug) | 1 |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending — 1 escalated implementation bug (queryWardAnomalies) must be fixed for full compliance
