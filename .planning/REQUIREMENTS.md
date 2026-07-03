# Requirements: DailyCity

**Defined:** 2026-07-03
**Core Value:** A single morning card that fuses multi-domain city data into 3-5 personalized, decision-phrased items — making the user feel informed and taken care of in seconds.

## v1 Requirements

Requirements for hackathon demo. Each maps to roadmap phases.

### Data Foundation

- [x] **DATA-01**: SQLite database schema with tables for observations (5 domains), user preferences, cards, anomalies, and planner aggregates
- [x] **DATA-02**: Deterministic seed script inserts 7 days of simulated data across 5 domains (transit, environment, healthcare, community programs, citizen reports) with embedded anomaly patterns
- [x] **DATA-03**: Typed query functions per domain for the Intelligence Engine to consume
- [x] **DATA-04**: WAL journal mode and composite indexes configured for concurrent read/write performance
- [ ] **DATA-05**: Integration test verifies seed anomalies are detectable by the Engine's anomaly queries

### Intelligence Engine

- [x] **ENG-01**: Domain Fusion module runs 5 parallel domain analyzers (transit, environment, healthcare, community, reports) and produces fused context
- [x] **ENG-02**: Anomaly Detector identifies deviations from baseline using statistical methods (z-score, moving average) with LLM verification of significance
- [x] **ENG-03**: Card Generator produces 3-5 decision-phrased items from fused data using structured LLM output (generateObject)
- [x] **ENG-04**: Card items are phrased as actionable decisions ("Take the 8:15 instead of 8:00"), not data summaries ("Bus #22 is 12 minutes late")
- [x] **ENG-05**: At least 2 card items reflect real anomaly/pattern detection, not static lookup
- [x] **ENG-06**: Structured output failures (NoObjectGeneratedError) are caught with retry logic and a pre-generated static fallback card
- [x] **ENG-07**: Gemini rate limit handling with exponential backoff and pre-generation strategy
- [x] **ENG-08**: Re-Ranking Module accepts event injection and regenerates the card with reprioritized items

### Onboarding

- [ ] **ONB-01**: User can set neighborhood/commute route in minimal onboarding flow (3 screens, under 60 seconds)
- [ ] **ONB-02**: User can specify household context (e.g. traveling with kids, health need) and optional interests
- [ ] **ONB-03**: Onboarding preferences are persisted to local SQLite and consumed by card generation

### Daily Card

- [ ] **CRD-01**: User sees a single scrollable card with 3-5 personalized items on app open
- [ ] **CRD-02**: Each card item displays a data domain badge (transit, environment, etc.) and timestamp
- [ ] **CRD-03**: Card items animate in with staggered entrance (Motion One)
- [ ] **CRD-04**: Card loads from pre-generated cache — no LLM call on page load (under 3 seconds)
- [ ] **CRD-05**: Error boundary shows static fallback card if live generation fails

### Ask DailyCity

- [ ] **ASK-01**: User can tap any card item to open a context-aware chat with that item's fused data pre-loaded
- [ ] **ASK-02**: User can enter free-form questions from a single "ask anything" entry point beneath the card
- [ ] **ASK-03**: At least 2-3 demo-ready questions require multi-hop reasoning across 2+ domains
- [ ] **ASK-04**: Conversation engine uses routing pattern (intent classification → domain tool selection) with capped agent loop (max 5 steps)
- [ ] **ASK-05**: Answers are direct and confident — one reasoned sentence, not a list of links
- [ ] **ASK-06**: Tool calls validate parameters and return helpful errors the LLM can retry with

### Demo Flow

- [ ] **DMO-01**: Storm injection triggered via UI button (not manual SQL) calls POST /api/inject-event
- [ ] **DMO-02**: Storm injection triggers Engine re-rank — card updates with reprioritized items reflecting the new event
- [ ] **DMO-03**: Planner View shows aggregated anonymized community signal on a Leaflet map (wards with pulse intensity)
- [ ] **DMO-04**: Planner View reacts to storm injection — signal spike visible in affected wards
- [ ] **DMO-05**: Full demo walkthrough: morning card → tap-to-ask → free-form ask → storm injection → card re-rank → planner zoom-out, without page reload

## v2 Requirements

Deferred to post-demo. Tracked but not in current roadmap.

### Post-Demo Enhancements

- **PD-01**: Multi-day card history — "What did my card look like yesterday?"
- **PD-02**: Personalization refinement — user feedback on card relevance tunes future cards
- **PD-03**: Morning card visibly adapts based on what the user asked yesterday

### Future (v2+)

- **FT-01**: Real API integrations (transit, environment, health APIs)
- **FT-02**: Audio briefing (TTS)
- **FT-03**: Multi-language support
- **FT-04**: Real push notification infrastructure
- **FT-05**: Multi-user accounts / household profiles
- **FT-06**: Planner dashboard with drill-down tools
- **FT-07**: Citizen contribution / reporting channel

## Out of Scope

| Feature | Reason |
|---------|--------|
| Full account systems, authentication, multi-device sync | Demo-only persistence — no server infrastructure |
| Real notification infrastructure (push/SMS) | Simulate in-app instead; adds infrastructure complexity |
| Multi-language support | English only for demo; i18n is a scope killer |
| True real-time streaming data infra | Simulated/replayed data only — $0 budget constraint |
| Disaster/emergency response features | Dilutes daily-driver identity in favor of rare events |
| Deep planner-side tooling (filters, drill-downs, exports) | Planner View is proof-of-scale beat, not a second product |
| Social/community feed (comments, sharing, following) | Dilutes decision-intelligence identity; moderation complexity |
| GSAP and Barba.js animation libraries | Replaced by Motion One + Anime.js per ADR-0005 |
| Gamification (streaks, badges) | Creates anxiety, not calm — conflicts with design philosophy |
| Full news article reader / deep-dive content | Defeats purpose of briefing (brevity) |
| Voice/audio briefing (TTS) at v1 | Not essential for proving core concept |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 1 | Complete |
| DATA-03 | Phase 1 | Complete |
| DATA-04 | Phase 1 | Complete |
| DATA-05 | Phase 1 | Pending |
| ENG-01 | Phase 2 | Complete |
| ENG-02 | Phase 2 | Complete |
| ENG-03 | Phase 2 | Complete |
| ENG-04 | Phase 2 | Complete |
| ENG-05 | Phase 2 | Complete |
| ENG-06 | Phase 2 | Complete |
| ENG-07 | Phase 2 | Complete |
| ENG-08 | Phase 2 | Complete |
| ONB-01 | Phase 3 | Pending |
| ONB-02 | Phase 3 | Pending |
| ONB-03 | Phase 3 | Pending |
| CRD-01 | Phase 3 | Pending |
| CRD-02 | Phase 3 | Pending |
| CRD-03 | Phase 3 | Pending |
| CRD-04 | Phase 3 | Pending |
| CRD-05 | Phase 3 | Pending |
| ASK-01 | Phase 4 | Pending |
| ASK-02 | Phase 4 | Pending |
| ASK-03 | Phase 4 | Pending |
| ASK-04 | Phase 4 | Pending |
| ASK-05 | Phase 4 | Pending |
| ASK-06 | Phase 4 | Pending |
| DMO-01 | Phase 5 | Pending |
| DMO-02 | Phase 5 | Pending |
| DMO-03 | Phase 5 | Pending |
| DMO-04 | Phase 5 | Pending |
| DMO-05 | Phase 5 | Pending |

**Coverage:**

- v1 requirements: 31 total
- Mapped to phases: 31
- Unmapped: 0

---
*Requirements defined: 2026-07-03*
*Last updated: 2026-07-03 after initial definition*
