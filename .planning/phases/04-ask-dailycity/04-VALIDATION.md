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
| 04-01-01 | 01 | 1 | ASK-06 | — | N/A (tools, no security) | unit | `pnpm test -- src/lib/conversation/__tests__/engine.test.ts` | ✅ | ✅ green |
| 04-01-02 | 01 | 1 | ASK-03,04,06 | — | N/A (tools, no security) | unit | `pnpm test -- src/lib/conversation/__tests__/tools.test.ts` | ✅ | ✅ green |
| 04-01-03 | 01 | 1 | ASK-03,05,06 | — | Input validation (Zod) | integration | `pnpm test -- src/app/api/conversation/ask/__tests__/route.test.ts` | ✅ | ✅ green |
| 04-02-01 | 02 | 2 | ASK-01,02 | — | N/A (UI rendering) | integration | `pnpm test -- src/components/conversation/__tests__/ask-sheet.test.tsx` | ✅ | ✅ green |
| 04-02-02 | 02 | 2 | ASK-01 | — | N/A (UI components) | integration | `pnpm test -- src/components/conversation/__tests__/ask-sheet.test.tsx` | ✅ | ✅ green |
| 04-02-03 | 02 | 2 | ASK-02 | — | N/A (UI integration) | integration | `pnpm test -- src/components/conversation/__tests__/ask-sheet.test.tsx` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `src/lib/conversation/__tests__/engine.test.ts` — 9 tests: `handleQuestion()` with mock ai, `inferConfidence()` via handleQuestion (high/medium/low), fallback on error
- [x] `src/lib/conversation/__tests__/tools.test.ts` — 34 tests: ward mapping, resolveWardId/resolveWardName, all 6 tool execute() functions with seeded DB
- [x] `src/app/api/conversation/ask/__tests__/route.test.ts` — 12 tests: valid question, missing question, 500 char limit, invalid role, cardItemContext, 500 on exception
- [x] `src/components/conversation/__tests__/ask-sheet.test.tsx` — 35 tests: AskSheet open/close/domain-badge, BottomBar, EmptyState, QuestionInput, ThinkingIndicator, ChatBubble (user/assistant/fallback/thinking)
- [x] `src/lib/conversation/__tests__/fallback.test.ts` — 8 tests: domain-appropriate text, multi-domain fallback, answer shape validation
- [x] `src/lib/conversation/__tests__/prompts.test.ts` — 14 tests: base prompt, card item pre-selection, free-form mode, keyword constraints
- [x] `src/lib/conversation/__tests__/multi-hop.test.ts` — 12 tests: healthcare + transit cross-domain, environment + community cross-domain, all 6 tools succeed
- [x] `src/lib/conversation/__tests__/format.test.ts` — 18 tests: no markdown, no hedging phrases, 1-3 sentences, entity traceability, schema validation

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

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** verified — 142 tests across 8 files, all green (2026-07-04)
