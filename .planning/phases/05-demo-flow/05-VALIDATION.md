---
phase: 05
slug: demo-flow
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-04
---

# Phase 05 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + React Testing Library |
| **Config file** | `vitest.config.ts` (if exists) or Phase 5 creates |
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
| 05-W1-T1 | — | 1 | DMO-05 | — | N/A — UI navigation | unit/integration | `npx vitest run` | ❌ W0 | ⬜ pending |
| 05-W1-T2 | — | 1 | DMO-01, DMO-02 | — | N/A — demo UI | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 05-W1-T3 | — | 1 | DMO-02 | — | N/A — client state | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 05-W2-T1 | — | 2 | DMO-03 | — | N/A — map rendering | manual | — | — | ⬜ pending |
| 05-W2-T2 | — | 2 | DMO-03, DMO-04 | — | N/A — data display | unit | `npx vitest run` | ❌ W0 | ⬜ pending |
| 05-W2-T3 | — | 2 | DMO-04 | — | N/A — animation | manual | — | — | ⬜ pending |

---

## Wave 0 Requirements

- [ ] `vitest.config.ts` — or reuse existing project config
- [ ] `src/components/demo/__tests__/` — test directory for new components

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Heatmap renders on Leaflet map | DMO-03 | Leaflet + canvas rendering not testable in JSDOM | Open Planner View, verify heatmap overlay visible on OSM tiles |
| Signal spike ripple animation | DMO-04 | Motion One animation verification requires visual inspection | Trigger storm injection, verify ripple emanates from affected wards |
| Slide transition between views | DMO-05 | Motion One page transitions not testable in JSDOM | Tap "City Pulse" tab, verify slide animation plays |
| Full walkthrough without page reload | DMO-05 | End-to-end demo flow manual verification | Run through all 6 demo beats, verify no page reload |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
