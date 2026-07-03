# Architecture Research

**Domain:** AI-powered city decision intelligence / personal daily briefing
**Researched:** 2026-07-03
**Confidence:** HIGH

## System Overview

DailyCity follows the **Orchestrator-Worker** pattern (from Anthropic/Vercel AI SDK agentic workflows). A central Intelligence Engine orchestrates domain-specific analysis workers, fuses their output, detects anomalies, and generates both personalized daily cards and conversational Ask responses. The architecture is a single Next.js App Router monolith with four layers — no microservices, no external infra beyond the Gemini API.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              UI LAYER (React)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────────┐ │
│  │   Card View      │  │   Ask View      │  │   Planner View (Leaflet)   │ │
│  │ (Server Comp)    │  │ (Client Comp)   │  │ (Client Comp)              │ │
│  └────────┬────────┘  └────────┬────────┘  └──────────────┬──────────────┘ │
│           │                    │                           │                │
├───────────┴────────────────────┴───────────────────────────┴────────────────┤
│                           API LAYER (Route Handlers)                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  GET  /api/card          POST /api/ask            GET /api/planner   │   │
│  │  POST /api/card/refresh  POST /api/inject-event                      │   │
│  └──────────────────────────────────┬───────────────────────────────────┘   │
│                                     │                                       │
├─────────────────────────────────────┴───────────────────────────────────────┤
│                        INTELLIGENCE ENGINE (Server-only)                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐  ┌──────────────┐ │
│  │ Domain Fusion  │  │   Anomaly     │  │  Card         │  │  Ask Engine  │ │
│  │ (Parallel      │  │   Detector    │  │  Generator    │  │  (Routing +  │ │
│  │  Domain        │  │ (Time-series  │  │ (Personalized │  │   Agent Loop)│ │
│  │  Analyzers)    │  │  deviation)   │  │  structured   │  │              │ │
│  └───────┬────────┘  └───────┬───────┘  │  output)      │  └──────┬───────┘ │
│          │                   │           └───────┬───────┘         │         │
│          │                   │                   │                 │         │
│          └───────────────────┴───────────────────┴─────────────────┘         │
│                                     │                                       │
│                          ┌──────────┴──────────┐                            │
│                          │  Re-Ranking Module  │                            │
│                          │ (Event-triggered)   │                            │
│                          └─────────────────────┘                            │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA LAYER (SQLite)                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ seed_data    │  │ user_prefs   │  │ cards        │  │ conversations│    │
│  │ (5 domains   │  │ (neighborhd  │  │ (generated   │  │ (ask history │    │
│  │  × 7 days)   │  │  commute,    │  │  cards)      │  │  messages)   │    │
│  │              │  │  household)   │  │              │  │              │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      │
│  │ anomalies    │  │ planner      │  │ events       │                      │
│  │ (detected    │  │ (aggregated  │  │ (injected    │                      │
│  │  patterns)   │  │  signals)    │  │  events)     │                      │
│  └──────────────┘  └──────────────┘  └──────────────┘                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | Implementation | Pattern |
|-----------|----------------|----------------|---------|
| **Card View** | Renders the morning daily card; 3-5 decision-phrased items, each tappable | Next.js Server Component, streamed via Suspense | Server-side rendering with streaming |
| **Ask View** | Conversational Q&A interface; tap-to-ask from card items + freeform input | Client Component with `useChat` (AI SDK UI) | Chatbot pattern |
| **Planner View** | Aggregated community well-being: heatmap, anomaly clusters, trend chart | Client Component, Leaflet via shadcn-map | Data visualization |
| **Route Handlers** | `/api/card`, `/api/ask`, `/api/planner`, `/api/inject-event` | Next.js Route Handlers (App Router) | Thin API gateway |
| **Domain Fusion** | Runs 5 parallel domain analyzers (Transit, Environment, Healthcare, Community, Reports), merges results with user context | Server-only module, called by card and ask routes | Parallelization pattern (Anthropic §Parallelization) |
| **Anomaly Detector** | Time-series deviation detection across domains; identifies significant pattern shifts | SQL-based window queries on seed data + LLM verification | Hybrid: SQL pre-filter → LLM judgment |
| **Card Generator** | Takes fused domain data + anomalies + user prefs → generates 3-5 decision-phrased cards via structured output | `generateText` with `Output.object({ schema: DailyCard })` | Sequential chain: fuse → rank → generate |
| **Ask Engine** | Classifies user intent (routing), then runs tool-augmented agent loop for multi-hop cross-domain reasoning | `generateText` with domain tools + `stopWhen: isStepCount(5)` | Routing + Agent loop |
| **Re-Ranking Module** | On event injection (e.g. storm), re-evaluates card items, promotes/demotes based on new signal | Re-runs Card Generator subset pipeline | Event-driven trigger |
| **Seed Data (SQLite)** | 7 days × 5 domains of simulated city data with embedded anomaly patterns | better-sqlite3, deterministic seed script (ADR-0006) | Embedded database |
| **User Prefs** | Neighborhood, commute mode, household context (demo-only, no auth) | SQLite table, local persistence | Key-value store |

## Data Flow

### Flow 1: Daily Card Generation (morning refresh)

```
User opens app
    │
    ▼
GET /api/card?userId=demo-1
    │
    ▼
Intelligence Engine
    │
    ├─(1) Domain Fusion ────────────────────────┐
    │   Run 5 parallel domain queries            │
    │   (Transit│Env│Health│Community│Reports)    │
    │   Each returns latest anomalies + trends    │
    └────────────────────────────────────────────┘
    │
    ├─(2) Anomaly Detector ──────────────────────┐
    │   Window queries against seed_data          │
    │   Compare today vs. 7-day baseline          │
    │   LLM: "Is this deviation significant?"     │
    └────────────────────────────────────────────┘
    │
    ├─(3) Personalization ───────────────────────┐
    │   Load user prefs from SQLite               │
    │   Filter/weight by neighborhood, commute     │
    └────────────────────────────────────────────┘
    │
    ├─(4) Card Generator ────────────────────────┐
    │   generateText({                            │
    │     model: gemini("gemini-2.0-flash"),      │
    │     output: Output.object({ schema: DailyCard }), │
    │     prompt: "Generate 3-5 decision-phrased   │
    │              daily brief items..."           │
    │   })                                         │
    │   → Returns structured DailyCard             │
    └────────────────────────────────────────────┘
    │
    ├─(5) Store card in SQLite ───────────────────┐
    │   INSERT INTO cards (userId, items, ...)     │
    └────────────────────────────────────────────┘
    │
    ▼
Stream card JSON to client
    │
    ▼
Card View (Server Component) renders via Suspense
```

### Flow 2: Ask DailyCity (conversational Q&A)

```
User asks question (tap card item or type)
    │
    ▼
POST /api/ask  { question, cardContext?, history[] }
    │
    ▼
Ask Engine (Server-side)
    │
    ├─(1) Intent Classification (Routing) ────────┐
    │   generateText with Output.choice({          │
    │     options: ['transit', 'environment',      │
    │              'healthcare', 'community',      │
    │              'cross_domain', 'general']      │
    │   })                                          │
    │   → Routes to appropriate domain toolset     │
    └────────────────────────────────────────────┘
    │
    ├─(2) Agent Loop (multi-hop reasoning) ───────┐
    │   generateText({                             │
    │     tools: {                                 │
    │       queryTransit: tool({...}),              │
    │       queryEnvironment: tool({...}),          │
    │       queryHealthcare: tool({...}),           │
    │       queryCommunity: tool({...}),            │
    │       queryReports: tool({...}),              │
    │       queryAnomalies: tool({...}),            │
    │     },                                        │
    │     stopWhen: isStepCount(5),                 │
    │     system: "You are a city intelligence     │
    │              copilot. Reason across domains   │
    │              and explain your reasoning."     │
    │   })                                          │
    │   → Model calls tools as needed              │
    │   → Tools query SQLite for domain data       │
    │   → Model synthesizes multi-domain answer    │
    └────────────────────────────────────────────┘
    │
    ▼
Stream response to client via AI SDK UI
    │
    ▼
Ask View renders streaming text + tool call indicators
```

### Flow 3: Event Injection (demo storm trigger)

```
POST /api/inject-event  { eventType: "storm", severity: 4, location: {...} }
    │
    ▼
1. INSERT INTO events (type, severity, location, timestamp)
    │
    ▼
2. Intelligence Engine re-rank:
    ├─ Re-run Domain Fusion (affected domains: Environment, Transit)
    ├─ Re-run Anomaly Detector (now sees storm signal)
    ├─ Re-rank existing card items (promote storm-related, demote low-priority)
    └─ Re-generate card with updated context
    │
    ▼
3. Update planner_aggregates (storm affects community signal)
    │
    ▼
Return updated card + planner diff to client
```

### Flow 4: Planner View (aggregated community signal)

```
GET /api/planner?bbox=...
    │
    ▼
1. Query aggregated cards across simulated users
   SELECT neighborhood, AVG(severity), domain, ...
   FROM cards
   WHERE date = today
   GROUP BY neighborhood, domain
    │
    ▼
2. Anonymize + aggregate into GeoJSON features
    │
    ▼
3. Return GeoJSON with:
   - Hot spots (high anomaly concentration)
   - Domain breakdown per neighborhood
   - Trend direction (improving/worsening/stable)
    │
    ▼
Planner View renders Leaflet map with heat layers
```

## Recommended Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Home → Card View (Server Component)
│   ├── layout.tsx                # Root layout with providers
│   ├── onboard/
│   │   └── page.tsx              # Onboarding flow
│   ├── ask/
│   │   └── page.tsx              # Ask view (Client Component)
│   ├── planner/
│   │   └── page.tsx              # Planner view (Client Component)
│   └── api/
│       ├── card/
│       │   └── route.ts          # GET/POST daily card
│       ├── ask/
│       │   └── route.ts          # POST ask query
│       ├── planner/
│       │   └── route.ts          # GET planner data
│       └── inject-event/
│           └── route.ts          # POST demo event injection
│
├── engine/                       # Intelligence Engine (server-only)
│   ├── index.ts                  # Engine entry point, orchestrates pipeline
│   ├── fusion.ts                 # Domain fusion: parallel domain analysis
│   ├── anomaly.ts                # Anomaly detection: SQL windows + LLM
│   ├── domains/                  # Per-domain analysis
│   │   ├── transit.ts
│   │   ├── environment.ts
│   │   ├── healthcare.ts
│   │   ├── community.ts
│   │   └── reports.ts
│   ├── card-generator.ts         # Card generation: prompt + structured output
│   ├── ask-engine.ts             # Ask: routing + agent loop
│   ├── rerank.ts                 # Event-driven re-ranking
│   ├── prompts/                  # LLM prompts (separated for iteration)
│   │   ├── card.ts               # Card generation system prompt
│   │   ├── ask.ts                # Ask engine system prompt
│   │   ├── anomaly.ts            # Anomaly verification prompt
│   │   └── routing.ts            # Intent classification prompt
│   └── tools/                    # AI SDK tool definitions
│       ├── index.ts              # Tool registry
│       └── domain-tools.ts       # Database-backed domain query tools
│
├── db/                           # Data layer
│   ├── index.ts                  # Database connection (better-sqlite3 singleton)
│   ├── schema.ts                 # Table definitions + migrations
│   ├── seed.ts                   # Deterministic 7-day seed script (ADR-0006)
│   ├── queries/                  # Typed query functions
│   │   ├── transit.ts
│   │   ├── environment.ts
│   │   ├── healthcare.ts
│   │   ├── community.ts
│   │   ├── reports.ts
│   │   ├── cards.ts
│   │   └── planner.ts
│   └── types.ts                  # Database row types
│
├── components/                   # React components
│   ├── card/                     # Daily card components
│   │   ├── DailyCard.tsx         # Card container
│   │   ├── CardItem.tsx          # Single card item (tappable)
│   │   └── CardSkeleton.tsx      # Streaming fallback
│   ├── ask/                      # Ask view components
│   │   ├── AskPanel.tsx          # Chat container
│   │   ├── MessageBubble.tsx     # Chat message
│   │   └── ToolCallIndicator.tsx # Shows when engine is reasoning
│   ├── planner/                  # Planner view components
│   │   ├── CommunityMap.tsx      # Leaflet map wrapper
│   │   ├── SignalHeatmap.tsx     # Aggregated signal layer
│   │   └── TrendPanel.tsx        # Trend direction sidebar
│   ├── onboard/                  # Onboarding components
│   │   └── OnboardFlow.tsx       # Multi-step preference capture
│   └── ui/                       # shadcn/ui primitives
│
├── lib/                          # Shared utilities
│   ├── gemini.ts                 # Gemini provider setup (AI SDK)
│   ├── types.ts                  # Shared TypeScript types
│   └── utils.ts                  # Helpers
│
└── middleware.ts                 # (None — no auth needed for demo)
```

### Structure Rationale

- **`src/engine/`** is server-only — never imported by client components. Contains all LLM call logic, tool definitions, and pipeline orchestration. Separated from route handlers so the engine is testable independently.
- **`src/engine/prompts/`** is isolated so prompt iteration (the highest-leverage tuning activity) doesn't touch pipeline logic.
- **`src/engine/tools/`** defines AI SDK `tool()` wrappers around database queries — the boundary between LLM reasoning and data access.
- **`src/db/`** owns all SQLite access. The engine and route handlers only import typed query functions, never raw SQL.
- **`src/app/api/`** route handlers are thin — they parse the request, call the engine, and return the response. No business logic in routes.
- **`src/components/`** follows Next.js conventions: feature folders (card/, ask/, planner/, onboard/) plus shadcn/ui primitives in ui/.

## Architectural Patterns

### Pattern 1: Orchestrator-Worker (Card Generation Pipeline)

**What:** A central Intelligence Engine breaks the card generation task into subtasks (domain analysis, anomaly detection, personalization, generation) and coordinates specialized workers.

**When to use:** Complex generation tasks where subtasks can be parallelized (domain analysis) but some steps must be sequential (fusion before generation).

**Trade-offs:** More LLM calls = higher latency + cost, but each call is simpler and more reliable. For a hackathon with Gemini's free tier (1500 req/day), use ~6-8 calls per card generation (5 parallel domain analyses + 1 anomaly + 1 generation).

**Implementation sketch:**
```typescript
// src/engine/index.ts
export async function generateDailyCard(userId: string): Promise<DailyCard> {
  // Phase 1: Parallel domain analysis (Workers)
  const [transit, environment, healthcare, community, reports] =
    await Promise.all([
      analyzeTransit(today, userId),
      analyzeEnvironment(today, userId),
      analyzeHealthcare(today, userId),
      analyzeCommunityPrograms(today, userId),
      analyzeCitizenReports(today, userId),
    ]);

  // Phase 2: Fusion + Anomaly (Orchestrator)
  const fusedContext = fuseDomainResults({ transit, environment, healthcare, community, reports });
  const anomalies = await detectAnomalies(fusedContext, userId);

  // Phase 3: Generate structured card (Orchestrator)
  const { output: card } = await generateText({
    model: gemini("gemini-2.0-flash"),
    output: Output.object({ schema: DailyCardSchema }),
    system: CARD_GENERATION_PROMPT,
    prompt: buildCardPrompt({ fusedContext, anomalies, userPrefs }),
  });

  // Persist
  await db.queries.cards.insert(userId, card);
  return card;
}
```

### Pattern 2: Routing (Ask Engine Intent Classification)

**What:** Before running the expensive multi-hop agent loop, classify the user's question to route to the appropriate domain toolset and system prompt.

**When to use:** When different question types need different tool access and reasoning strategies (transit questions need transit tools, cross-domain questions need all tools).

**Trade-offs:** Adds one LLM call to every Ask interaction, but prevents the agent from wandering through irrelevant tools. For cross-domain questions, route to the full toolset.

**Implementation sketch:**
```typescript
// src/engine/ask-engine.ts
export async function handleAsk(query: string, cardContext: CardContext) {
  // Step 1: Route
  const { output: route } = await generateText({
    model: gemini("gemini-2.0-flash"),
    output: Output.choice({
      options: ["transit", "environment", "healthcare", "community", "cross_domain", "general"],
    }),
    system: ASK_ROUTING_PROMPT,
    prompt: query,
  });

  // Step 2: Select tools based on route
  const activeTools = getToolsForDomain(route);

  // Step 3: Agent loop with domain-relevant tools
  const result = await generateText({
    model: gemini("gemini-2.0-flash"),
    tools: activeTools,
    stopWhen: isStepCount(5),
    system: ASK_SYSTEM_PROMPTS[route],
    messages: buildMessages(query, cardContext),
  });

  return result;
}
```

### Pattern 3: Sequential Chain with Gate (Card Generation Quality Control)

**What:** Each phase of the card generation pipeline has a programmatic gate that checks if the output is valid before proceeding. If the fusion produces empty results, abort early. If anomaly detection confidence is low, skip it. If the card doesn't have 3-5 items, retry.

**When to use:** Any multi-step generation pipeline where intermediate failures should be caught before wasting tokens on subsequent steps.

**Trade-offs:** Adds ~10% latency for gate checks but prevents cascading failures. Essential for reliability in a demo context.

```typescript
// Gate example: after fusion
if (!fusedContext || fusedContext.domainCount < 2) {
  // Not enough data — generate a fallback card
  return generateFallbackCard(userId);
}
// Gate after card generation
if (card.items.length < 3 || card.items.length > 5) {
  // Retry with stricter prompt
  return generateDailyCard(userId, { retry: true });
}
```

### Pattern 4: Event-Driven Re-Ranking

**What:** When a new event is injected (storm, incident), the Re-Ranking Module receives the event, identifies which card items are affected, and re-generates only the affected portion of the card.

**When to use:** Demo scenarios where real-time response to injected events must feel instant.

**Trade-offs:** Adds architectural complexity for a single demo beat. For the hackathon, a full card re-generation on event injection is simpler and costs ~1 extra LLM call.

```typescript
// src/engine/rerank.ts
export async function handleEventInjection(event: InjectedEvent, currentCard: DailyCard) {
  // Simplified for demo: full re-generation with event context
  const { output: updatedCard } = await generateText({
    model: gemini("gemini-2.0-flash"),
    output: Output.object({ schema: DailyCardSchema }),
    system: CARD_RERANK_PROMPT,
    prompt: buildRerankPrompt({ currentCard, event }),
  });
  return updatedCard;
}
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| **Hackathon demo** (this build) | Monolith is fine. SQLite on disk. Single Gemini 2.0 Flash model. All engine logic in process. No caching — generate fresh each time. |
| **100-1K users** (post-hackathon) | Add card caching (regenerate only when new data arrives, not per-request). Consider Turso/LiteFS for SQLite replication. Move domain analysis to background jobs. |
| **10K+ users** | Real data ingestion pipeline replaces seed data. Card generation becomes a cron + push notification system, not on-demand. Ask Engine needs caching layer for common questions. Consider model tiering (Haiku for routing, Flash for generation). |
| **1M+ users** | Real-time streaming data infra (Kafka/PubSub). Separate services for data ingestion, anomaly detection, card generation, and Ask. Multi-model: cheap model for simple queries, powerful model for cross-domain reasoning. |

### Scaling Priorities

1. **First bottleneck:** Gemini API rate limit (1500 req/day on free tier). Mitigation: batch domain analysis into single calls, cache cards, use SQL for anomaly pre-filtering to reduce LLM calls.
2. **Second bottleneck:** Card generation latency (~3-5s for 6-8 LLM calls). Mitigation: pre-generate cards on a schedule, stream partial results to UI, use smaller model for routing/anomaly verification.
3. **Not a concern for demo:** Database scale (SQLite handles millions of rows easily for a demo), concurrent users (single-user demo), real-time streaming (simulated data).

## Anti-Patterns

### Anti-Pattern 1: Putting LLM Calls in Client Components

**What people do:** Call Gemini directly from `useEffect` in a React component with the API key exposed.

**Why it's wrong:** Exposes API key to browser; loses structured output validation; can't use server-side tools; no request deduplication.

**Do this instead:** All LLM calls go through Next.js Route Handlers → Intelligence Engine (server-only). Client components call routes and receive validated structured data.

### Anti-Pattern 2: One Giant Prompt for Everything

**What people do:** Stuff all domain context, anomaly data, user preferences, and generation instructions into a single massive prompt.

**Why it's wrong:** LLMs lose focus with too much context; hard to debug which part failed; can't validate intermediate outputs; burns tokens on irrelevant context.

**Do this instead:** Break into the Orchestrator-Worker pipeline: separate domain analysis (parallel), anomaly detection, and card generation. Each step has a focused prompt. Validate between steps.

### Anti-Pattern 3: Raw SQL in Engine Code

**What people do:** Write SQL queries inline in the Intelligence Engine modules.

**Why it's wrong:** Mixes data access with business logic; no type safety; hard to test engine without a database.

**Do this instead:** All SQL lives in `src/db/queries/`. Engine imports typed query functions. This boundary means the engine can be tested with mock data.

### Anti-Pattern 4: Ignoring Structured Output Validation

**What people do:** Use `generateText` without `output` schema for card generation, then manually parse JSON from the response.

**Why it's wrong:** LLMs frequently produce malformed JSON or omit required fields. Manual parsing is fragile and adds code.

**Do this instead:** Use `Output.object({ schema: ZodSchema })` on all card and structured data generation. The AI SDK validates against the schema and retries automatically on failure. Failures become typed `AI_NoObjectGeneratedError` exceptions rather than silent JSON.parse crashes.

### Anti-Pattern 5: Chat UI Calling LLM Directly

**What people do:** Use the AI SDK's `useChat` hook pointed directly at the Gemini API from the browser.

**Why it's wrong:** Can't use server-side tools (database queries); no message persistence; no multi-hop agent loop control; exposes model details to client.

**Do this instead:** `useChat` points at `/api/ask` route handler. The handler runs the Ask Engine (routing + agent loop with database tools). The client only sees the streaming text response.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Gemini 2.0 Flash | AI SDK provider (`@ai-sdk/google`) | Free tier: 1500 req/day. Use `generateText` + `Output.object()` for structured output, `tool()` for domain data access |
| OpenStreetMap (Leaflet) | `shadcn-map` component + free tile server | Planner View only. No API key needed. Use `react-leaflet` for React integration |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| UI ↔ API | HTTP (fetch in Server Components, `useChat` in Client Components) | All cross-boundary data is typed and validated |
| API ↔ Engine | Direct function calls (same process) | Route handlers import engine functions. No need for IPC in a monolith. |
| Engine ↔ Database | Typed query functions (`src/db/queries/`) | Synchronous (better-sqlite3 is sync). No connection pooling needed. |
| Engine ↔ LLM | AI SDK `generateText`/`streamText` | Provider-agnostic. Switch models by changing one import. |
| Domain Analysis ↔ Database | Per-domain typed queries | Each domain has its own query file. Parallel analysis means parallel reads (SQLite supports concurrent reads). |

## Build Order Implications

Based on component dependencies, the recommended build order is:

| Order | Component | Depends On | Rationale |
|-------|-----------|------------|-----------|
| 1 | **Data Layer** (schema, seed, queries) | Nothing | Foundation. Everything reads from it. Seed script creates the demo world. |
| 2 | **Domain Analysis** (fusion, 5 domain analyzers) | Data Layer | Core pipeline stage. Can be built and tested independently. |
| 3 | **Anomaly Detector** | Data Layer, Domain Analysis | Needs domain data to compare against baseline. SQL logic + LLM verification. |
| 4 | **Card Generator** | Domain Analysis, Anomaly Detector | The product's core feature. Structured output with Zod schema. |
| 5 | **Card View UI** | Card Generator, Route Handler | Renders the card. Server Component with Suspense streaming. |
| 6 | **Ask Engine** | Domain Analysis, Card Generator | Needs tools that query the same domain data. Agent loop with routing. |
| 7 | **Ask View UI** | Ask Engine, Route Handler | Streaming chat UI with `useChat`. Tap-to-ask from card items. |
| 8 | **Onboarding** | Card Generator | Captures preferences that Card Generator consumes. |
| 9 | **Event Injection + Re-Ranking** | Card Generator | Demo beat. Injects event, re-runs card generation. |
| 10 | **Planner View** | Card Generator, aggregated data | Last: aggregates cards across users, renders map. Proof-of-scale beat. |

## Sources

- **Anthropic — Building Effective Agents** (Dec 2024): Definitive guide on agentic patterns. Established the Orchestrator-Worker, Routing, Parallelization, and Evaluator-Optimizer patterns used throughout this architecture. Confidence: HIGH.
- **Vercel AI SDK v7 Documentation** — Agents > Workflow Patterns: Reference implementations of the Anthropic patterns in AI SDK code. Confidence: HIGH.
- **Vercel AI SDK Core** — `generateText`, `streamText`, `Output.object()`, tool calling, agent loops: Core API surface for all LLM interactions. Confidence: HIGH.
- **Google Generative AI SDK (JS)** — Structured output, function calling, multi-turn conversation: Gemini-specific SDK patterns, used through the AI SDK provider layer. Confidence: HIGH.
- **Next.js App Router Documentation** — Server Components, Route Handlers, Suspense streaming, data fetching patterns: Framework architecture for the application shell. Confidence: HIGH.
- **DailyCity PROJECT.md** (2026-07-03): Project constraints, ADRs, tech stack decisions. Authoritative source for what's in/out of scope. Confidence: HIGH.

---
*Architecture research for: DailyCity — AI-powered city decision intelligence / personal daily briefing*
*Researched: 2026-07-03*
*Confidence: HIGH — patterns are well-established; implementation specifics tailored to hackathon constraints*
