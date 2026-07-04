---
phase: 04
slug: ask-dailycity
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-04
---

# Phase 04 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest ^4.1.9 |
| **Config file** | `vitest.config.ts` (existing) |
| **Quick run command** | `pnpm test` (vitest run) |
| **Full suite command** | `pnpm test` (vitest run) |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test` (vitest run — fast, ~2s for unit tests)
- **After every plan wave:** Run `pnpm test` (full suite including integration)
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | ASK-06 | — | N/A (tools, no security) | unit | `pnpm test -- tests/conversation/engine.test.ts` | ❌ W0 | ⬜ pending |
| 04-01-02 | 01 | 1 | ASK-03,04,06 | — | N/A (tools, no security) | unit | `pnpm test -- tests/conversation/tools.test.ts` | ❌ W0 | ⬜ pending |
| 04-01-03 | 01 | 1 | ASK-03,05,06 | — | Input validation (Zod) | integration | `pnpm test -- tests/conversation/api.test.ts` | ❌ W0 | ⬜ pending |
| 04-02-01 | 02 | 2 | ASK-01,02 | — | N/A (UI rendering) | integration | `pnpm test -- tests/conversation/ask-sheet.test.tsx` | ❌ W0 | ⬜ pending |
| 04-02-02 | 02 | 2 | ASK-01 | — | N/A (UI components) | integration | `pnpm test -- tests/conversation/ask-sheet.test.tsx` | ❌ W0 | ⬜ pending |
| 04-02-03 | 02 | 2 | ASK-02 | — | N/A (UI integration) | integration | `pnpm test -- tests/conversation/free-form.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `tests/conversation/engine.test.ts` — unit tests for `handleQuestion()`, `inferConfidence()`, `buildInstructions()`
- [x] `tests/conversation/tools.test.ts` — unit tests for tool `execute()` functions: success, validation error, empty results, ward mapping
- [x] `tests/conversation/api.test.ts` — integration test for `POST /api/conversation/ask`: valid question, missing question, fallback on engine failure
- [x] `tests/conversation/ask-sheet.test.tsx` — component test for AskSheet: renders, opens/closes, shows chat bubbles
- [x] `tests/conversation/fallback.test.ts` — unit tests for `getFallbackAnswer()`: returns domain-appropriate text, multi-domain fallback
- [x] `tests/conversation/prompts.test.ts` — unit tests for `buildInstructions()`: base prompt, card item pre-selection, free-form mode
- [x] `tests/conversation/multi-hop.test.ts` — integration tests with seed data: "Should I walk to the clinic or drive?" (healthcare + transit), "Is the park safe for kids?" (environment + community)
- [x] `tests/conversation/format.test.ts` — answer format assertions: no markdown, no hedging phrases, 1-3 sentences, entity traceability

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Sheet spring animation feel | ASK-01 | Subjective UX — requires human perception | Open sheet via card tap; verify spring animation connects item to header; timing should feel snappy (300 stiffness, 28 damping) |
| Thinking indicator legibility | ASK-04 | Subjective readability | Trigger multi-domain question; verify thinking indicator text updates as tools execute; pulse dot animation is visible |
| Fallback answer naturalness | ASK-05 | Tone quality — requires human judgment | Force tool failure or hit step cap; verify fallback answer reads naturally and doesn't break the conversation flow |
| Answer actionability (multi-hop) | ASK-03 | Complex reasoning quality | Ask "Should I walk to the clinic or drive?"; verify answer combines transit + healthcare data into a specific actionable recommendation |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
