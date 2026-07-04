# Roadmap: DailyCity

## Overview

DailyCity delivers a hackathon-ready demo that takes the user from a 60-second onboarding through a decision-phrased morning card, conversational follow-up, and a live storm injection event — culminating in a community-scale planner zoom-out. Five vertical phases build on each other: Data → Intelligence Engine → Card + Onboarding → Ask → Demo Integration. Each phase produces a complete, testable increment that can be verified before moving to the next.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3, 4, 5): Planned milestone work
- Decimal phases (e.g., 2.1): Urgent insertions (marked INSERTED)

- [ ] **Phase 1: Data Foundation** — SQLite schema, 7-day seed pipeline with anomaly patterns, typed queries, WAL/indexes, anomaly verification test
- [x] **Phase 2: Intelligence Engine** — Domain fusion, anomaly detection, card generation with decision-phrasing, error recovery, rate limiting, re-ranking module (completed 2026-07-03)
- [x] **Phase 3: Onboarding + Daily Card** — 3-screen onboarding flow, personalization persistence, animated card UI with domain badges, pre-generated cache, error boundaries (completed 2026-07-03)
- [ ] **Phase 4: Ask DailyCity** — Tap-to-ask from card items, free-form Q&A, multi-hop cross-domain reasoning, capped agent loop, confident answer generation
- [ ] **Phase 5: Demo Flow** — Storm injection trigger, card re-rank, Planner View with Leaflet map, signal spike visualization, full walkthrough without page reload

## Phase Details

### Phase 1: Data Foundation

**Goal**: The simulated city data pipeline is complete and verifiable — anomalies embedded in seed data are reliably detectable by the same queries the engine will use.
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04, DATA-05
**Success Criteria** (what must be TRUE):

  1. Running the seed script populates 7 days of simulated data across all 5 domains (transit, environment, healthcare, community programs, citizen reports) with embedded anomaly patterns
  2. Typed query functions return correctly filtered, domain-scoped data for each of the 5 domains
  3. An integration test confirms that seed anomalies are detectable using the same statistical queries (z-score, moving average) the Intelligence Engine will use
  4. The database operates under WAL journal mode with composite indexes — concurrent read/write operations complete without blocking or timeout

**Plans**: 2/3 plans executed
Plans:

- [x] 01-01-PLAN.md — Dependencies, project configuration, database types, and full DDL schema (9 tables, 15 composite indexes)
- [x] 01-02-PLAN.md — Deterministic 7-day seed with 3 anomaly patterns, getDB() singleton with auto-init, 18 typed query functions across 5 domains + 2 anomaly detectors
- [ ] 01-03-PLAN.md — Integration tests: anomaly detectability verification (DATA-05), query function correctness, WAL journal mode validation

### Phase 2: Intelligence Engine

**Goal**: The engine fuses multi-domain data, detects real anomalies, and produces 3-5 decision-phrased card items — with reliable error recovery and rate-limit handling.
**Depends on**: Phase 1
**Requirements**: ENG-01, ENG-02, ENG-03, ENG-04, ENG-05, ENG-06, ENG-07, ENG-08
**Success Criteria** (what must be TRUE):

  1. Domain Fusion runs 5 parallel domain analyzers and produces a fused context object spanning transit, environment, healthcare, community programs, and citizen reports
  2. At least 2 card items in each generation reflect statistically detected anomalies, not static lookups or pre-written content
  3. Card items are phrased as actionable decisions ("Take the 8:15 bus — air quality is poor today") rather than data summaries ("Bus #22 is 12 minutes late")
  4. Engine handles failures gracefully: retries on structured output validation errors with exponential backoff, falls back to a pre-generated static card on persistent failure — never crashes silently
  5. Re-Ranking Module accepts a synthetic event payload and produces a reprioritized card with items reflecting the new event context

**Plans**: 3/3 plans complete
**Research phase**: complete
Plans:

- [x] 02-01-PLAN.md — Install AI SDK deps, create engine types, Zod schemas, provider, prompt, fallback, retry, and cache modules
- [x] 02-02-PLAN.md — Build engine pipeline: query-context, anomaly-detector, card-generator, re-rank, and runEngine entry point
- [x] 02-03-PLAN.md — API routes (card/generate, inject-event) and full integration test suite

### Phase 3: Onboarding + Daily Card

**Goal**: Users complete a 3-screen onboarding in under 60 seconds, then see an animated daily card loaded from cache with domain badges, staggered entrance animations, and error resilience.
**Depends on**: Phase 2
**Requirements**: ONB-01, ONB-02, ONB-03, CRD-01, CRD-02, CRD-03, CRD-04, CRD-05
**Success Criteria** (what must be TRUE):

  1. User completes onboarding (neighborhood, commute route, household context) in under 60 seconds across 3 screens
  2. On app open, a pre-generated card with 3-5 personalized items renders within 3 seconds — no LLM call on page load
  3. Each card item displays a data domain badge (e.g. transit, environment) and animated entrance via Motion One stagger
  4. If live card generation fails, an error boundary displays a static fallback card instead of crashing the page
  5. Onboarding preferences are persisted to SQLite and visibly influence card content on the next card load

**Plans**: 3/3 plans complete
**UI hint**: yesPlans:
**Wave 1**

- [x] 03-01-PLAN.md — API route for preferences persistence (ONB-03), CardErrorBoundary (CRD-05), shadcn sonner/input/checkbox + Toaster
- [x] 03-02-PLAN.md — Onboarding wizard UI: WizardProgress, WardPicker, HouseholdSignals, DomainInterests, OnboardingWizard container (ONB-01, ONB-02), PullToRefresh wrapper

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 03-03-PLAN.md — CardPage integration: onboarding gate, card display with error boundary + pull-to-refresh, preferences gear (CRD-01 through CRD-04)

### Phase 4: Ask DailyCity

**Goal**: Users can tap any card item or type a free-form question to get direct, confident answers — with multi-hop reasoning across domains and reliable tool-calling.
**Depends on**: Phase 3
**Requirements**: ASK-01, ASK-02, ASK-03, ASK-04, ASK-05, ASK-06
**Success Criteria** (what must be TRUE):

  1. Tapping a card item opens a context-aware chat with that item's fused domain data pre-loaded — the user sees a reply within seconds
  2. Free-form questions from the "ask anything" entry point return a direct, confident answer — one reasoned sentence, never a list of links or sources
  3. At least 2-3 demo-ready questions require multi-hop reasoning across 2+ domains (e.g. "Should I walk to the clinic or drive?") and produce correct, cross-domain answers
  4. Tool calls validate parameters and return helpful errors the LLM can retry with — the conversation never enters an infinite loop (agent steps capped at 5)

**Plans**: 2 plans (3 waves)
**Research phase**: yes
**UI hint**: yes
Plans:

- [ ] 04-01-PLAN.md — Schema (conversation_threads), ward mapping, fallback answers, system prompts, 6 domain tools, conversation engine (handleQuestion), POST /api/conversation/ask
- [ ] 04-02-PLAN.md — AskSheet with Motion animation, BottomBar, ChatBubble, ThinkingIndicator, QuestionInput, EmptyState, CardPage integration

### Phase 5: Demo Flow

**Goal**: The full demo walkthrough runs end-to-end — morning card through storm injection to planner zoom-out — without page reload, proving the concept live.
**Depends on**: Phase 4
**Requirements**: DMO-01, DMO-02, DMO-03, DMO-04, DMO-05
**Success Criteria** (what must be TRUE):

  1. Clicking the storm injection UI button calls POST /api/inject-event and triggers a card re-rank — items visibly reprioritize to reflect the new event (e.g. "Avoid the flooded underpass on your commute")
  2. The Planner View renders an interactive Leaflet map showing aggregated anonymized community signal across wards with pulse intensity indicators
  3. After storm injection, the Planner View shows a visible signal spike in the affected wards — pulse intensity changes within 2 seconds
  4. The full demo walkthrough runs without page reload: morning card → tap-to-ask → free-form ask → storm injection → card re-rank → planner zoom-out

**Plans**: 3 plans
**UI hint**: yesPlans:
**Wave 1**

- [ ] 05-01-PLAN.md — Foundation: map dependencies, ward centroids, planner_aggregates seeding, planner queries, GET /api/planner/signals, CSS tokens (DMO-03 data layer)

**Wave 2** *(blocked on Wave 1 completion)*

- [ ] 05-02-PLAN.md — Planner View: PlannerErrorBoundary, PlannerMap with leaflet.heat, WardPopup, BottomDataStrip, SignalRipple, PlannerView container, /planner page (DMO-03, DMO-04)

**Wave 3** *(blocked on Wave 2 completion)*

- [ ] 05-03-PLAN.md — Demo Integration: TabBar, StormTrigger, CardPage modifications (demo mode, slide transitions, tab navigation), BottomBar adjustment (DMO-01, DMO-02, DMO-05)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Data Foundation | 2/3 | In Progress|  |
| 2. Intelligence Engine | 3/3 | Complete   | 2026-07-03 |
| 3. Onboarding + Daily Card | 3/3 | Complete   | 2026-07-03 |
| 4. Ask DailyCity | 0/- | Not started | - |
| 5. Demo Flow | 0/3 | Planned | - |
