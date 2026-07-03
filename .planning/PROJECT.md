# DailyCity — The Personal City Copilot

## What This Is

DailyCity is an AI-powered decision intelligence app that gives residents a personalized daily briefing about what matters in their city — transit, environment, healthcare, community programs — phrased as decisions, not data points. A single morning card replaces checking five different sources. When something doesn't fit the card, the user asks, and the same intelligence engine reasons across domains to answer. Anonymized and aggregated, that same daily signal becomes a live, ground-truth view of community well-being for planners.

**One sentence:** DailyCity is the one app a normal person opens every morning to know what matters today in their city — and asks, when something doesn't fit the card.

## Core Value

A single morning card that fuses multi-domain city data into 3-5 personalized, decision-phrased items — making the user feel informed and taken care of in seconds, without hunting across five different sources.

## Requirements

### Validated

(None yet — this is a hackathon demo build, ship to validate)

### Active

- [ ] Daily Card generation with 3-5 personalized, decision-phrased items from fused multi-domain data
- [ ] Ask DailyCity: tap-to-ask from card items and free-form entry with multi-hop cross-domain reasoning
- [ ] Intelligence Engine: multi-domain data fusion, anomaly/pattern detection, short-horizon prediction
- [ ] Onboarding: minimal personalization (neighborhood/commute, household context)
- [ ] Community Well-Being / Planner View: aggregated anonymized signal across simulated users
- [ ] Seed data pipeline: 7 days of pre-seeded simulated city data with embedded anomaly patterns
- [ ] Live demo injection: synthetic event (storm) triggers Engine re-rank and Planner View reaction
- [ ] Demo flow: morning card → tap-to-ask → free-form ask → storm injection → planner zoom-out

### Out of Scope

- Full account systems, authentication, multi-device sync — demo-only persistence
- Real notification infrastructure (push/SMS) — simulate in-app
- Multi-language support
- True real-time streaming data infra — simulated/replayed data is expected
- Disaster/emergency response features — would dilute daily-driver identity
- Deep planner-side tooling (filters, drill-downs, exports) — proof-of-scale beat only
- Social/community feed features (comments, sharing, following)
- GSAP and Barba.js — replaced by Motion One + Anime.js per ADR-0005

## Context

- **Hackathon project** targeting a demo that proves the concept end-to-end
- **Existing codebase** is a Next.js App Router project with shadcn/ui components
- **Tech stack decided via ADRs:** Vercel AI SDK (0001), SQLite/better-sqlite3 (0002), Gemini 2.0 Flash LLM (0003), shadcn-map/Leaflet for Planner View only (0004), Motion One + Anime.js for animation (0005), deterministic seed script for 7-day simulated data (0006)
- **Design system:** Google Pixel OS-inspired — soft, calm, rounded, pastel palette, humanist typography, gentle motion
- **No authentication, no accounts** — personalization persisted locally for demo
- **5 data domains:** Transit, Environment, Healthcare Access, Community Programs, Citizen/Service Reports

## Constraints

- **Tech stack:** Next.js App Router, Vercel AI SDK, Gemini 2.0 Flash (free tier), SQLite (better-sqlite3), shadcn/ui, shadcn-map (Leaflet), Motion One, Anime.js
- **Budget:** $0 — all infrastructure must use free tiers (Gemini free tier: 1500 req/day, OpenStreetMap tiles)
- **Timeline:** Hackathon build — working demo required, not production system
- **Data:** Simulated/replayed data only — no live API integrations, no real user data
- **Performance:** Must run locally — no external database servers, no cloud dependencies beyond LLM API
- **Design:** Pixel OS-inspired calm aesthetic — pastel palette, rounded corners, soft shadows, gentle animations

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Vercel AI SDK over LangChain | Thin wrapper, provider-agnostic, streaming + structured output + tool use without abstraction debt | — Pending |
| SQLite (better-sqlite3) over in-memory or Postgres | Real time-series anomaly detection on seeded data, survives restarts, no server infra | — Pending |
| Gemini 2.0 Flash as primary LLM | Free tier (1500 req/day), sufficient tool-calling/structured-output for demo needs | — Pending |
| shadcn-map (Leaflet) for Planner View only | Free, open-source, no API key — maps appear only in the closing planner beat | — Pending |
| Motion One + Anime.js over GSAP + Barba.js | Motion One covers GSAP role with smaller bundle; Next.js App Router handles view transitions natively | — Pending |
| Deterministic 7-day seed with anomaly patterns | Multi-day anomalies need real data to detect; seed ensures reproducible demo every run | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-03 after initialization*
