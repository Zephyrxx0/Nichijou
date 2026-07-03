# Project Research Summary

**Project:** DailyCity — The Personal City Copilot
**Domain:** AI-powered city decision intelligence / personal daily briefing (hackathon demo)
**Researched:** 2026-07-03
**Confidence:** HIGH

## Executive Summary

DailyCity is an AI-powered personal city briefing app that fuses five municipal data domains (transit, environment, healthcare, community programs, and citizen reports) into a single, decision-phrased morning card. Unlike competitors that deliver data summaries ("bus #22 is late"), DailyCity delivers _decisions_ ("take the 8:15 instead of 8:00 — air quality is poor today too"). This cross-domain fusion and decision-phrasing is the product's core differentiator — no competitor connects city data across domains into actionable personal recommendations.

Experts in this space build products with a thin orchestrator-worker architecture: a central Intelligence Engine coordinates parallel domain analyzers, fuses their output, detects anomalies via statistical methods, and generates structured output through LLMs. The recommended approach for DailyCity is a Next.js 16 App Router monolith with the Vercel AI SDK v6 orchestrating Gemini 2.0 Flash, SQLite via better-sqlite3 for local persistence, and simple-statistics for lightweight anomaly detection. All data is simulated and deterministic (7-day seeded pipeline with embedded anomaly patterns), keeping the project within the $0 budget and zero-account privacy constraints.

The key risks are: (1) structured output validation failures mid-demo — mitigated by try/catch with retry and a pre-generated fallback card, (2) Gemini free tier rate limiting during rapid sequential demo flows — mitigated by card pre-generation, exponential backoff, and cached conversation responses, and (3) the LLM producing data summaries instead of decision-phrased actions — mitigated by aggressive prompt engineering with few-shot examples and mandatory self-evaluation. The architecture's Sequential Chain with Gate pattern provides reliability checkpoints throughout the pipeline, and the deterministic seed data ensures reproducible demos regardless of external conditions.

## Key Findings

### Recommended Stack

The project is built on a lightweight, local-first stack optimized for a $0-budget hackathon demo. Next.js 16 App Router provides Server Components and Route Handlers that keep all LLM calls server-side, avoiding API key exposure. The Vercel AI SDK v6 (not v7 — released 8 days before research, ecosystem still immature) provides provider-agnostic LLM orchestration with structured output, tool calling, and streaming support. SQLite via better-sqlite3 (ADR-0002) serves as the embedded database — no external infrastructure, no costs, no accounts. All data is simulated via a deterministic seed script (ADR-0006).

**Core technologies:**
- **Next.js 16 (App Router)**: Full-stack framework with Server Components, Route Handlers, and Suspense streaming — keeps LLM calls server-side, avoids API key exposure
- **Vercel AI SDK v6 + `@ai-sdk/google`**: Provider-agnostic LLM orchestration with `generateText`, `streamText`, `Output.object()`, and tool calling — thinner than LangChain, designed for Next.js
- **Gemini 2.0 Flash**: Free tier model (1,500 req/day) via Google provider — sufficient for a hackathon demo with batched domain analysis
- **better-sqlite3 12.x**: Fastest Node.js SQLite binding with synchronous API and WAL mode — 11x faster than async alternatives for single-server workloads
- **Zod 4**: Schema validation for AI SDK structured output and tool input schemas — v4 maintains v3 API surface, zero compatibility issues
- **simple-statistics 7.x**: Zero-dependency statistical functions (z-score, IQR, moving average) for anomaly detection — 10 lines vs. 800KB ML libraries
- **Motion One + animejs**: Lightweight animation library (3.5KB) plus complex timeline orchestration (ADR-0005) — covers card reveal transitions and demo sequence beats
- **shadcn/ui 4.x + Tailwind CSS v4**: Copy-paste component primitives — already installed, aligns with the Pixel OS-calm aesthetic

### Expected Features

The competitive landscape reveals a clear gap: no product fuses city data across domains or delivers decision-phrased outputs. Six competitors were analyzed (Particle News, Gemini Daily Brief, alfred_, Citymapper, SeeClickFix, and various AI briefing tools). DailyCity's advantage is the intersection of multi-domain fusion, decision-phrasing, anomaly detection, and zero-account privacy.

**Must have (table stakes for hackathon demo):**
- **7-day Seed Data Pipeline** (P1) — Deterministic 5-domain data with embedded anomaly patterns. The foundation everything depends on. Must pass integration verification.
- **Multi-Domain Fusion Engine** (P1) — Joins transit/environment/healthcare/community/reports data. Parallel domain analyzers → fused context. The core IP.
- **Decision-Phrased Daily Card** (P1) — 3-5 items phrased as actionable decisions. Single scrollable card, pre-generated for instant load. The product's face.
- **Onboarding/Personalization** (P1) — Neighborhood, commute route, household type capture. Essential because all features depend on user context.
- **Tap-to-Ask Follow-Up** (P1) — Context-aware chat from card items with preloaded fused data. Proves the "ask when something doesn't fit" value.
- **Live Storm Injection Demo** (P1) — Synthetic event triggers card re-rank. The demo's climax beat. Must be triggered via UI button, not manual SQL.
- **Planner View / Community Well-Being** (P1) — Aggregated anonymized map view via Leaflet. The "zoom out" closing beat. Shows community signal patterns.

**Should have (if time permits or post-demo):**
- Card item history — "What did my card look like yesterday?"
- Personalization refinement — User feedback on card relevance tunes future cards

**Defer (v2+, post-validation):**
- Real API integrations (transit, environment, health APIs)
- Audio briefing (TTS)
- Multi-language support
- Real push notifications
- Multi-user accounts / household profiles
- Planner dashboard with drill-down tools

**Explicitly anti-patterns (never build):**
- Social/community feed, gamification, full news reader, multi-source news aggregation, voice/audio (v1), planner-side tooling, real streaming data infra

### Architecture Approach

DailyCity follows the **Orchestrator-Worker** pattern from Anthropic's building-effective-agents research. A central Intelligence Engine coordinates five parallel domain analyzer workers, fuses their output, detects anomalies via statistical methods, and generates structured daily cards. The architecture is a single Next.js App Router monolith with four layers (UI → API → Engine → Data) — no microservices, no external infrastructure beyond the Gemini API.

All LLM calls go through server-side Route Handlers → Intelligence Engine (never from client components). The Card Generation Pipeline uses a Sequential Chain with Gate pattern: each stage validates its output before proceeding, preventing cascading failures. The Ask Engine uses a Routing pattern (classify intent → select domain tools) followed by a capped agent loop (max 5 steps) for multi-hop cross-domain reasoning. SQLite with WAL mode handles concurrent reads during card generation, and pre-aggregation tables prevent expensive on-demand aggregation for the Planner View.

**Major components:**
1. **Data Layer (SQLite)** — Schema, deterministic seed script with anomaly patterns, typed query functions per domain, pre-aggregation tables for planner signals
2. **Intelligence Engine** — Domain Fusion (5 parallel analyzers), Anomaly Detector (SQL pre-filter → LLM verification), Card Generator (structured output), Ask Engine (routing + agent loop), Re-Ranking Module (event-driven)
3. **API Layer (Route Handlers)** — Thin gateway: `GET /api/card`, `POST /api/ask`, `GET /api/planner`, `POST /api/inject-event`. No business logic in routes.
4. **UI Layer (React)** — Card View (Server Component with Suspense), Ask View (Client Component with `useChat`), Planner View (Client Component with Leaflet), Onboarding Flow

### Critical Pitfalls

Based on extensive research across AI SDK documentation, Gemini free tier behavior, and hackathon demo patterns, these are the eight pitfalls most likely to derail the demo, ranked by impact × probability:

1. **Structured output validation failure (NoObjectGeneratedError)** — Gemini produces JSON that doesn't match the Zod schema. The AI SDK throws immediately with no retry. **Mitigation:** wrap all `Output.object()` calls in try/catch with retry logic, set explicit `maxTokens`, add field `.describe()` hints, and pre-generate a static fallback card that displays if live generation fails.

2. **Gemini free tier rate limiting (429)** — The demo flow triggers 4-6 LLM calls in quick succession, hitting the ~15 RPM free tier cap during peak hackathon hours. **Mitigation:** pre-generate the morning card once at demo start and cache it, pre-compute the storm re-rank response, add exponential backoff with jitter in API routes, and prepare pre-written answers for anticipated tap-to-ask questions.

3. **Card items are data summaries, not decisions** — The LLM defaults to descriptive mode ("Bus #22 is 12 minutes late") instead of imperative decision-phrasing ("Leave 15 minutes early — bus #22 is running behind"). **Mitigation:** aggressive system prompt constraints requiring imperative voice and action-first phrasing, few-shot examples showing bad→good transformations, and a `decisionPhrasingRule` self-evaluation field in the output schema.

4. **Streaming partial output crashes UI** — `streamText` with `Output.object()` feeds incomplete JSON to the frontend, causing React render crashes on undefined fields. **Mitigation:** use non-streaming `generateText` for the one-shot card (animation via Motion One stagger produces a more polished effect), or guard every card item render with null checks and skeleton fallbacks.

5. **Seed anomalies don't trigger detection** — Threshold mismatches, timezone errors, or windowing bugs cause zero anomalies to be detected, collapsing the demo's narrative arc. **Mitigation:** write an integration test that verifies the seed produces detectable anomalies using the same Engine queries, share threshold constants between seed and Engine, and use UTC timestamps everywhere.

6. **Live storm injection breaks demo chronology** — SQLite has no change notification. The card is stale after injection because nothing triggers a re-fetch. **Mitigation:** make the storm injection a UI button that calls `POST /api/inject-event` → Engine re-rank → returns updated card. Never rely on manual SQL INSERTs for the demo flow.

7. **SQLite write contention** — better-sqlite3 is synchronous; concurrent reads wait on writes, causing demo hangs. **Mitigation:** enable WAL journal mode and set `busy_timeout=5000` from DB init, add composite indexes on `observations(observed_at, domain_id)`, and sequence operations so card generation completes before storm injection.

8. **Conversation tool calls return wrong context** — Gemini infers tool parameters incorrectly, queries wrong data, or enters a tool-calling loop. **Mitigation:** pre-compute `conversationContext` payloads per card item during generation, inject them as immediate tool results rather than making the LLM query from scratch, use `stopWhen: isStepCount(5)` to cap loops, and validate all tool parameters at the function body level.

## Implications for Roadmap

Based on component dependencies, feature prerequisites, and pitfall prevention timing, the recommended phase structure is:

### Phase 1: Data Foundation (Seed Pipeline + Database)
**Rationale:** Everything depends on data. The seed pipeline creates the demo world; without it, no domain analysis, no anomaly detection, no card generation. Pitfall 5 (seed anomalies not detected) and Pitfall 7 (SQLite write contention) must be resolved here. The architecture build order confirms this is the prerequisite for all subsequent phases.

**Delivers:** SQLite schema (7 tables: seed_data, user_prefs, cards, conversations, anomalies, planner_aggregates, events), deterministic 7-day seed script across 5 domains with embedded anomaly patterns, typed query functions per domain, WAL mode + indexes configured, integration test verifying seed anomalies are detectable.

**Addresses features:** 7-day Seed Data Pipeline (P1).
**Avoids pitfalls:** P5 (Seed anomalies not detected), P7 (SQLite write contention).
**Research flag:** Well-documented patterns (better-sqlite3 setup, SQLite schema design). Skip research-phase.

### Phase 2: Intelligence Engine (Core AI Pipeline)
**Rationale:** The core IP. Domain fusion, anomaly detection, and card generation form the engine that powers everything the user sees. Pitfall 1 (structured output failure), Pitfall 2 (rate limiting), Pitfall 3 (data-dump phrasing), and Pitfall 4 (streaming partial output) must all be addressed at the engine level before UI integration. The architecture's Orchestrator-Worker and Sequential Chain with Gate patterns are implemented here.

**Delivers:** Domain Fusion module (5 parallel domain analyzer workers), Anomaly Detector (SQL window queries + LLM verification), Card Generator with structured output (`Output.object({ schema: DailyCard })`), shared prompt registry for card/anomaly/routing prompts, error recovery with retry and fallback card, rate-limit handling with exponential backoff, decision-phrasing prompt engineering validated with 20+ test runs.

**Addresses features:** Multi-Domain Fusion Engine (P1), Decision-Phrased Daily Card (P1).
**Avoids pitfalls:** P1 (NoObjectGeneratedError), P2 (rate limiting), P3 (data-dump phrasing), P4 (streaming partial output).
**Research flag:** Needs `/gsd-plan-phase --research-phase 2` for AI integration specifics. Complex prompt engineering, structured output reliability, and cross-domain reasoning patterns warrant deeper research.

### Phase 3: API Layer + Daily Card UI
**Rationale:** With the Engine producing validated cards, the API routes and UI bring them to the user. Onboarding must be built here because card generation depends on user preferences. Error boundaries and fallback rendering are critical for demo reliability.

**Delivers:** `GET/POST /api/card` route handler, Card View Server Component with Suspense streaming, CardSkeleton fallback, error boundary for render failures, Onboarding flow (3 screens, <60 seconds), personalization preferences persisted to SQLite, card rendering with Motion One stagger animations.

**Addresses features:** Decision-Phrased Daily Card (P1, UI portion), Onboarding/Personalization (P1).
**Uses:** Next.js Server Components, Suspense, Motion One, shadcn/ui components.
**Implements:** Card View, Route Handler architecture pattern.
**Research flag:** Standard Next.js patterns. Skip research-phase.

### Phase 4: Ask DailyCity (Conversational Q&A)
**Rationale:** Tap-to-ask is the interactive differentiator. Depends on the card being rendered (Phase 3) to provide card item context. Pitfall 8 (tool calls return wrong context) is the primary concern — tool definition quality and parameter validation determine conversation quality. The architecture's Routing + Agent Loop pattern is implemented here.

**Delivers:** Ask Engine (intent classification + domain routing + capped agent loop), AI SDK tool definitions for 5 domain query tools, pre-computed `conversationContext` payloads per card item, `POST /api/ask` route handler, Ask View with streaming chat UI (`useChat`), ToolCallIndicator component, tap-to-ask from card items, free-form text input, prompt injection guardrail.

**Addresses features:** Tap-to-Ask Follow-Up (P1).
**Uses:** Vercel AI SDK `generateText` with tools, `isStepCount(5)`, `useChat` from `@ai-sdk/react`.
**Implements:** Ask Engine, Routing pattern, Agent Loop pattern.
**Research flag:** Needs `/gsd-plan-phase --research-phase 4` for AI integration specifics. Tool definition, agent loop tuning, and multi-hop reasoning patterns need deeper research.

### Phase 5: Demo Flow (Storm Injection + Planner View)
**Rationale:** The finale. The storm injection demonstrates real-time adaptivity; the Planner View demonstrates the community-scale vision. Both depend on everything built so far. Pitfall 6 (live injection breaks chronology) is the primary integration risk. The Planner View's pre-aggregation strategy (Phase 1 tables) pays off here.

**Delivers:** Storm injection UI button → `POST /api/inject-event` → Engine re-rank → updated card, re-ranking prompt with event context, Planner View (Leaflet map via shadcn-map, dynamically imported with `ssr: false`), aggregated community signal as GeoJSON, anomaly clusters and trend direction display, full demo walkthrough script verifying injection → card update → planner update without page reload.

**Addresses features:** Live Storm Injection Demo (P1), Planner View / Community Well-Being (P1).
**Uses:** shadcn-map, Leaflet, pre-aggregated planner_aggregates table.
**Implements:** Event-Driven Re-Ranking pattern, Planner View.
**Research flag:** Standard Leaflet/shadcn-map integration. Skip research-phase.

### Phase Ordering Rationale

This order follows the strict dependency graph from the architecture's build order: Data → Engine → Card UI → Ask → Demo Integration. Each phase produces a complete, testable increment. Phases 1-2 are infrastructure and core logic (no UI), Phase 3 adds the primary user-facing product, Phase 4 adds interactive depth, Phase 5 adds the demo narrative. This grouping avoids the "build everything at once and nothing works" trap — each phase can be verified independently before moving to the next.

Pitfall prevention is distributed correctly: Phase 1 handles data-level pitfalls (anomaly detection, contention), Phase 2 handles LLM-level pitfalls (structured output, rate limits, phrasing quality), Phase 3 handles UI-level pitfalls (partial output rendering), Phase 4 handles conversation pitfalls (tool context), and Phase 5 handles integration pitfalls (demo chronology).

### Research Flags

Phases likely needing deeper research during planning (`/gsd-plan-phase --research-phase <N>`):
- **Phase 2 (Intelligence Engine):** Complex AI integration. Prompt engineering for decision-phrasing, structured output reliability across varied seed states, cross-domain reasoning patterns, anomaly detection threshold tuning. Needs dedicated AI-SPEC.md.
- **Phase 4 (Ask DailyCity):** AI integration with tool calling. Tool definition quality, agent loop tuning, parameter passing reliability, multi-hop reasoning patterns, prompt injection guardrails. Needs dedicated AI-SPEC.md.

Phases with standard patterns (skip `/gsd-plan-phase --research-phase`):
- **Phase 1 (Data Foundation):** Well-documented SQLite setup, seed script patterns, schema design. Standard.
- **Phase 3 (API + Card UI):** Standard Next.js Route Handlers, Server Components, Suspense, Motion One. Established patterns.
- **Phase 5 (Demo Flow):** Integration of already-built components. Standard Leaflet/shadcn-map setup. Pre-aggregation is simple SQL.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All technologies verified against official docs (Context7), npm latest versions, and ADR decisions. Version compatibility matrix validated. AI SDK v6 explicitly chosen over v7 for stability. |
| Features | HIGH | Competitor analysis covers 6 products with primary sources (BBC study, Gemini product page, alfred_ review). Feature dependency graph validated against architecture build order. P1 features align with the hackathon demo's narrative arc. |
| Architecture | HIGH | Patterns sourced from Anthropic's building-effective-agents (Dec 2024) and Vercel AI SDK docs. Build order validated against component dependencies. Data flows diagrammed for all four scenarios. Anti-patterns identified from real-world LLM integration experience. |
| Pitfalls | HIGH | Eight critical pitfalls identified with specific prevention strategies, warning signs, recovery procedures, and phase mapping. Sources include AI SDK error handling docs, Gemini free tier behavior docs, and hackathon demo community knowledge. Each pitfall has a verified mitigation strategy. |

**Overall confidence:** HIGH

All three research domains have high-quality, verifiable primary sources. The stack has been validated against installed dependencies (`package.json`), ADR decisions, and latest npm versions. Features have been benchmarked against real competitors with publicly verifiable sources. Architecture patterns are industry-standard (Anthropic, Vercel). Pitfalls are specific and actionable with concrete prevention strategies.

### Gaps to Address

- **Prompt engineering for decision-phrasing:** The exact prompt strategy to achieve consistent decision-phrased output cannot be fully validated without iterative testing. Resolution: Phase 2 planning should include a prompt engineering spike with 20+ test generations against varied seed states.
- **Gemini free tier rate limit behavior during hackathon:** Rate limits may be lower during peak usage (many teams using Gemini simultaneously). Resolution: Phase 2 should implement aggressive caching and pre-computation as if the effective rate limit is 10 RPM, not 15.
- **shadcn-map component specifics:** The exact API surface and Leaflet integration pattern depends on the installed shadcn-map version. Resolution: Phase 5 should verify shadcn-map API against installed version before implementing Planner View.
- **Motion One stagger animation behavior on throttled CPUs:** Hackathon projectors often run on underpowered machines. Resolution: Phase 3 should test animations with Chrome DevTools 6x CPU throttling and provide a reduced-motion fallback.
- **Seed data narrative consistency:** The seed must tell a coherent story (gradually worsening air quality, bus delay progression, weekend clinic closures) that supports the demo's narrative arc. Resolution: Phase 1 seed script should include a narrative test that verifies the seed data supports all demo beats.

## Sources

### Primary (HIGH confidence)
- `/vercel/ai` (Context7) — AI SDK core API: generateText, streamText, tool calling, structured output, error handling, agent loops
- `/websites/googleapis_github_io_js-genai` (Context7) — Gemini 2.0 Flash model ID, function calling, free tier details, structured output
- `/wiselibs/better-sqlite3` (Context7) — API reference: prepare, run, get, all, WAL pragma, performance characteristics
- `/shadcn-ui/ui` (Context7) — CLI init, component installation, Next.js integration
- `/colinhacks/zod` (Context7) — v4 migration, import patterns, schema API
- Anthropic — "Building Effective Agents" (Dec 2024) — Orchestrator-Worker, Routing, Parallelization patterns
- Next.js App Router Documentation — Server Components, Route Handlers, Suspense streaming
- DailyCity `PROJECT.md` (2026-07-03) — Project constraints, ADRs (0001-0006), out-of-scope decisions
- DailyCity `package.json` — Currently installed dependencies baseline

### Secondary (MEDIUM confidence)
- BBC Study on AI News Summarization Accuracy (Feb 2025) — 51% of AI summaries have significant issues; 19% introduce factual errors
- Gemini Daily Brief Product Page — Competitor feature analysis
- alfred_ "7 Best AI Daily Briefing Tools in 2026" — Competitor comparison, "briefing-to-action gap" concept
- Dropbox Dash "4 Mistakes to Avoid When Summarizing with AI" (Oct 2025) — AI summarization pitfalls
- GovStack "AI as a Copilot in Municipal Services" — Patterns for AI in government citizen engagement
- Hackathon demo patterns (community synthesis) — Pre-computation beats live generation, static fallbacks prevent dead air

### Tertiary (LOW confidence, needs validation)
- Aireapps "Use Cases for AI Assistance in City Management" (May 2025) — Broad survey, not implementation-specific. Used for domain context only.
- Mark Mishaev "How I Built an AI-Powered Daily Brief" (Oct 2025) — Personal experience, one data point. Useful for pitfalls but not authoritative.

---

*Research completed: 2026-07-03*
*Ready for roadmap: yes*
