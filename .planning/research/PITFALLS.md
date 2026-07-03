# Pitfalls Research

**Domain:** AI-powered city decision intelligence / personal daily briefing (hackathon demo)
**Researched:** 2026-07-03
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Structured Output Schema Validation Fails Mid-Demo

**What goes wrong:**
Daily Card generation calls `generateText` with `Output.object()` and a Zod schema defining the card structure (3-5 insight items with decision phrasing). Gemini produces a response, but it doesn't match the schema — a missing field, wrong type, or malformed JSON. The AI SDK throws `NoObjectGeneratedError`, the card endpoint returns an error, and the demo screen shows nothing or a spinner forever. With streaming, the failure hides in the stream as an error chunk and the UI never recovers.

**Why it happens:**
Gemini 2.0 Flash's structured output mode (`response_mime_type: "application/json"`) is reliable but not perfect. When the prompt is long (multi-domain data fusion context + user profile + 7-day anomaly history), the model can truncate at the 8192-token output limit, truncate a field mid-value, omit optional fields the schema requires, or output a valid-but-logically-wrong object that passes validation. The AI SDK does **not retry the LLM** on schema validation failure — it throws immediately.

**How to avoid:**
- Always wrap `generateText` with `Output.object()` in a try/catch that catches `NoObjectGeneratedError` and retries with a simplified prompt or lower temperature.
- Set `maxTokens` explicitly on the model config to prevent output truncation at 8192 tokens. For 3-5 card items with short fields, 2048 tokens should suffice.
- Use `.describe()` on every Zod field to give Gemini hints about expected content.
- Add a `system` prompt that explicitly instructs the model to output **only** the JSON object and nothing else.
- For the demo: pre-generate a fallback card from the seed data that can be displayed if the live generation fails.

**Warning signs:**
- Card items sometimes missing fields like `actionText` or `relevanceScore` in testing
- Inconsistent field types (string `"5"` when schema expects number `5`)
- `NoObjectGeneratedError` logged sporadically in development
- Card generation works locally but fails when Gemini API is under load

**Phase to address:**
Phase 3 (Intelligence Engine / Daily Card Generation) — must include error recovery, retry logic, and fallback card before any UI integration.

---

### Pitfall 2: Gemini Free Tier Rate Limit Hammer During Demo Flow

**What goes wrong:**
The demo flow (morning card → tap-to-ask → free-form ask → storm injection → re-rank → planner view) triggers 4-6 LLM calls in quick succession. Gemini free tier has a ~15 requests-per-minute (RPM) limit. The third or fourth call returns HTTP 429 (rate limit exceeded), and the demo stalls with an error. The presenter has to awkwardly wait 60 seconds or skip the broken step.

**Why it happens:**
The hackathon budget constraint forces Gemini free tier (no API key with billing). Free tier rate limits are shared across all free-tier users and can be lower during peak hours (e.g., during a hackathon when many teams use Gemini). The demo flow was designed for a smooth, sequential experience without accounting for rate-limit backoff.

**How to avoid:**
- Pre-warm the model: call Gemini once before the demo starts to ensure a connection and check rate limit availability.
- Cache the morning card result — it should be generated once at demo start and displayed, not regenerated per-request.
- Use `generateText` (non-streaming) for the card; use `streamText` only for the conversation to reduce total API calls.
- Add exponential backoff with jitter in the API route (1s, 2s, 4s) using `p-retry` or hand-rolled.
- Have a "dummy response" fallback for the conversation that can be served if the LLM is rate-limited: pre-written answers for the demo's anticipated questions (e.g., "Why is bus #22 delayed today?").
- For the storm injection re-rank: pre-compute the re-ranked card and serve it statically when the storm is injected — don't call the LLM live for this beat.

**Warning signs:**
- Random 429 errors during development when testing rapid card+ask sequences
- Card generation latency spikes to 5-8 seconds during afternoon testing (peak usage)
- `console.error` showing rate limit headers in the response

**Phase to address:**
Phase 2 (API Routes / LLM Integration Layer) — build rate-limit handling, caching, and fallback responses into the infrastructure before Phase 3's engine.

---

### Pitfall 3: Card Items Are Data Summaries, Not Decision-Phrased Actions

**What goes wrong:**
The Daily Card displays items like "Bus #22 is 12 minutes late on route 7" instead of "Leave 15 minutes early — Bus #22 is running behind this morning." The output is factually correct but phrased as a data report, not a personal decision. The core product promise ("phrased as decisions, not data points") is broken, and the demo doesn't sell the vision.

**Why it happens:**
LLMs default to descriptive/summarization mode. Without explicit, strongly-worded prompting, they produce "Here is what's happening" rather than "Here is what you should do." The prompt focuses on what data to include (transit delays, air quality, clinic wait times) but not on the **illocutionary force** — the output must be imperative/actionable. Also, `generateObject` schemas enforce structure but not tone.

**How to avoid:**
- Write a dedicated `system` prompt that uses strong constraints: "You are a personal city copilot. EVERY output item MUST be phrased as an actionable decision recommendation directed at the user. Use imperative voice. Start with the action, then provide the reason. Never state a data point without framing it as a decision."
- Add few-shot examples in the prompt showing the transformation: `BAD: "Air Quality Index is 135 in Parkdale"` → `GOOD: "Wear a mask today — air quality in Parkdale is unhealthy (AQI 135)."`
- Include a `decisionPhrasingRule` field in the output schema and require the LLM to self-evaluate: "Is this phrased as a decision?" for each item.
- Validate generated cards in development: run 20+ generations and manually score them for decision-phrasing; if <80% are actionable, iterate the prompt.

**Warning signs:**
- Card items contain phrases like "Note that," "Currently," "As of," "The data shows"
- Items describe what's happening but not what the user should do about it
- The `actionText` field (if present) is empty or identical across items

**Phase to address:**
Phase 3 (Intelligence Engine) — this is a prompt engineering concern that must be solved before the card is displayed to users.

---

### Pitfall 4: Streaming Partial Output Display Breaks Before Full Schema Validation

**What goes wrong:**
When using `streamText` with `Output.object()` to show the Daily Card items appearing one by one, the `partialOutputStream` feeds incomplete JSON to the frontend. The React component tries to render an item that's missing fields (e.g., `actionText` is `undefined` because it hasn't been generated yet). This causes a React render crash or displays broken/missing data that snaps into place when the stream completes. The "wow" effect of progressive card reveal turns into a janky, confusing experience.

**Why it happens:**
The AI SDK explicitly warns: "Partial outputs streamed via `streamText` cannot be validated against your provided schema, as incomplete data may not yet conform to the expected structure." The frontend receives partial objects as the stream produces them, but React expects the full shape immediately. Without defensive rendering or a "loading" state per-field, the UI renders incomplete data.

**How to avoid:**
- Option A (safer for demo): Use **non-streaming** `generateText` for the Daily Card. The card is a one-shot generation at demo start; users don't need to see item-by-item streaming. Wait for the full validated output, then animate items in with Motion One stagger. This is more reliable and can look more polished.
- Option B (if streaming is desired): Use `Output.array()` with `elementStream` — each completed element IS validated. But this may produce items one at a time with unpredictable timing.
- Option C: On the frontend, wrap each card item render in a guard: `if (!item.actionText) return <CardItemSkeleton />`. Only render fully-formed items.
- Never pass partial output directly into a Zod parse that would throw — use `.safeParse()` on the frontend.

**Warning signs:**
- Console errors about `undefined` properties in card item components
- Items that briefly show blank text then populate
- React error boundaries catching render errors during streaming

**Phase to address:**
Phase 4 (Frontend / Daily Card UI) — the rendering strategy must handle partial data gracefully.

---

### Pitfall 5: Deterministic Seed Anomalies Don't Actually Trigger Detection

**What goes wrong:**
The seed script inserts 7 days of data with anomaly patterns (bus #22 delay building from 5min to 15min on days 4-6). But when the Engine queries SQLite to detect anomalies, none are found. The Daily Card shows "All clear today!" when the demo is supposed to highlight the anomaly detection capability. The demo's narrative arc collapses.

**Why it happens:**
Anomaly detection requires precise threshold tuning. If the Engine's anomaly query looks for "delay > 20min" but the seed maxes at 15min, zero anomalies are detected. Or the anomaly detection uses a rolling window that doesn't have enough baseline data (days 1-3) at the point it queries. Or the Engine filters by domain incorrectly. SQLite time-series queries are also sensitive to timezone mismatches — the seed inserts UTC timestamps but the anomaly query compares against local time.

**How to avoid:**
- Write an integration test in the seed script that **verifies** the seed produces detectable anomalies: after seeding, run the exact same anomaly detection query the Engine uses and assert it returns the expected number of anomalies.
- Use the same threshold constants in both the seed script and the Engine. Extract these into a shared config file.
- Seed uses a deterministic clock offset: start all timestamps from `2026-07-01T00:00:00Z` and document that all queries must use UTC.
- Add a `DEBUG` mode that logs anomaly detection query results to console on startup — visible during demo preparation.
- Keep the seed script and Engine anomaly detection logic in the same codebase, tested by the same test suite.

**Warning signs:**
- "All clear" card generated during testing when you expect anomalies
- Anomaly query running but returning empty rows
- Timezone offset visibly wrong in timestamps (e.g., data shows events 5 hours off)

**Phase to address:**
Phase 1 (Seed Data Pipeline) — the seed must be verified to produce detectable anomalies before any Engine work begins.

---

### Pitfall 6: Live Storm Injection Breaks the Demo Chronology

**What goes wrong:**
The demo presenter injects the synthetic storm event via an INSERT. The Engine is supposed to detect it, re-rank the card, and the Planner View should update with aggregated pulse data. But either: (a) the Engine doesn't notice the new row because it's not polling (the card was generated at startup and cached), (b) the Planner View aggregation query doesn't include the injected timestamp range, or (c) the UI doesn't update because there's no reactive trigger from DB → Engine → UI.

**Why it happens:**
SQLite has no built-in change notification. The demo flow assumes a "live" system but the architecture is request-response. There's no WebSocket, no polling, no event bus. The storm injection happens at the database level but nothing tells the frontend to re-fetch. If the card was generated once at startup, it's stale.

**How to avoid:**
- The storm injection should be a **button in the demo UI** that calls an API route, not a manual SQL `INSERT`. The API route: (1) inserts the storm observation via SQLite, (2) triggers Engine re-rank for the current user, (3) returns the updated card. This keeps the flow in the application layer.
- Alternatively: have a "Refresh Card" button the presenter clicks after manual injection — simple, reliable, easy to explain.
- For Planner View: after storm injection, the planner route re-queries SQLite with an updated `MAX(observed_at)` — no notification needed, just a fresh query.
- Avoid any architecture that requires real-time polling or WebSocket for the demo — keep it request-response.

**Warning signs:**
- Storm injected but card stays the same
- Planner View shows old data after injection
- Presenter has to manually refresh the browser to see changes

**Phase to address:**
Phase 5 (Demo Flow / Live Injection) — this is the integration phase that wires injection → Engine re-rank → UI update.

---

### Pitfall 7: SQLite Write Contention on Concurrent Reads/Inserts During Demo

**What goes wrong:**
During the demo, the card generation reads from SQLite (5-domain queries + anomaly detection), while the storm injection writes to SQLite, while the planner view runs aggregation queries. SQLite uses a single-writer model — if a write is in progress, reads wait. If reads hold a lock, the write blocks. The demo appears to "hang" for 1-3 seconds at the storm injection point.

**Why it happens:**
`better-sqlite3` is synchronous — all operations must go through a single-threaded event loop. If a long-running anomaly detection query holds a read lock, the storm INSERT queues behind it. Next.js API routes are async, but `better-sqlite3` calls are blocking within each request handler. Multiple concurrent API calls (card gen + injection) create contention.

**How to avoid:**
- Use `WAL` journal mode (Write-Ahead Logging): `PRAGMA journal_mode=WAL;` — this allows concurrent reads while a write is in progress. Enable it in the database initialization.
- Set a busy timeout: `PRAGMA busy_timeout=5000;` — prevents immediate `SQLITE_BUSY` errors.
- For the demo, sequence dependent operations: card generation completes BEFORE storm injection. Don't run both simultaneously.
- Keep anomaly detection queries simple and indexed: ensure `observed_at`, `domain_id`, and `magnitude` columns have appropriate indexes.
- Profile the seed script's anomaly query runtime — if it takes >500ms, optimize or pre-compute.

**Warning signs:**
- `SQLITE_BUSY` errors in server logs during rapid API calls
- Observable latency spikes when injection and card generation overlap
- better-sqlite3 throwing "database is locked" exceptions

**Phase to address:**
Phase 1 (Database Setup and Seed) — WAL mode and indexing must be configured from the start.

---

### Pitfall 8: Conversation Tool Calls Return Stale or Wrong-Context Data

**What goes wrong:**
When a user taps "Why is bus #22 delayed?" from the card, the conversation fires a tool call (`getTransitStatus` or similar) that queries SQLite. But the tool returns data for the wrong day, or doesn't include the storm-injected data, or returns ALL transit data instead of the specific bus the user asked about. The LLM then fabricates an answer based on wrong context.

**Why it happens:**
The Vercel AI SDK tool definitions map to functions that query SQLite, but the tool functions might not receive the right parameters from the LLM. Gemini infers parameters from the conversation context, but can misinterpret "bus #22" as "route 22" or pass `date` as a string instead of ISO format. The tool might query with overly broad filters (all transit, last 24h) instead of targeted (bus #22, today).

**How to avoid:**
- Tool schemas must be specific: use `.describe()` on every parameter to tell the LLM exactly what data to pass.
- Tool execution functions must validate parameters before querying: if the LLM passes `{ busId: "22" }` when the schema expects `{ routeNumber: number }`, return a helpful error that the LLM can use to retry.
- Add `stopWhen: isStepCount(5)` to prevent infinite tool-calling loops if parameter passing keeps failing.
- Pre-compute the "tap-to-ask" context: when the card is generated, each item gets a `conversationContext` payload (pre-queried SQLite rows for that item's domain/topic) that is injected as tool call results immediately, rather than making the LLM query from scratch.
- Log all tool calls and their results during development — this is the most common source of conversation quality issues.

**Warning signs:**
- LLM responds "I don't have data about bus #22" when the data exists
- Tool calls with wrong parameter types in server logs
- Conversation goes into a tool-calling loop (3+ sequential tool calls for the same question)
- Responses reference stale data (pre-injection state after storm is injected)

**Phase to address:**
Phase 3 (Conversation / Ask DailyCity) — tool definition quality and parameter validation are critical.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcoding the morning card demo content as static JSON | Skips LLM integration complexity entirely | Breaks the core pitch; the demo is just a static website pretending to be AI-powered | **Never for the main card.** Acceptable only as a fallback card if LLM generation fails. |
| Using `any` / loose types for the card item output schema | Faster iteration, fewer Zod errors | Schema drifts, rendering crashes, invalid data silently accepted | **Never.** The output schema IS the contract between Engine and UI. |
| Skip error boundaries on the React card component | "Won't crash because the schema validates it" | Schema validation catches structural errors but not logical ones; unhandled rendering errors crash the whole page | Unacceptable. Add an error boundary from day one. |
| Inline all LLM prompts in API routes instead of a shared prompt registry | Quick to write | Prompt iteration across 3 different API routes (card, conversation, re-rank) becomes inconsistent; hard to A/B test | Acceptable for first 2 days; extract to shared file by Phase 3. |
| Use `better-sqlite3` synchronous calls directly in API route handlers | Simple, no async DB overhead | Blocks the Node.js event loop; under concurrent requests, API latency spikes | Acceptable for demo with WAL mode; not for multi-user production. |
| Skip proper seed script idempotency | "Will just re-run the seed" | If you accidentally seed twice, duplicate data breaks anomaly detection counts | Unacceptable. The seed script must `DELETE FROM observations` before inserting, or use `INSERT OR IGNORE` with a unique constraint. |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **Vercel AI SDK + Gemini** | `Output.object()` throws `NoObjectGeneratedError` with no recovery | Catch the error, log `.text` and `.cause`, retry with lowered temperature and explicit JSON-only instruction. Never let a failed generation surface to the UI. |
| **Gemini 2.0 Flash Free Tier** | Assume unlimited 1500 req/day means no per-minute cap | Free tier has ~15 RPM. Implement exponential backoff and cache. Pre-generate the card once and serve static responses for demo questions. |
| **better-sqlite3 + Next.js** | Not enabling WAL mode; hitting `SQLITE_BUSY` on concurrent requests | Enable `PRAGMA journal_mode=WAL;` and `PRAGMA busy_timeout=5000;` in the DB initialization. SQLite in WAL mode handles concurrent reads gracefully. |
| **Vercel AI SDK `streamText` + `Output.object()`** | Expecting fully validated objects in `partialOutputStream` | Partial outputs are NOT schema-validated. Guard frontend renders with null checks. Better yet: use non-streaming `generateText` for the card — streaming adds complexity for zero demo benefit. |
| **shadcn-map / Leaflet** | Rendering Leaflet server-side in Next.js (window is undefined) | Dynamically import `@/components/planner/PlannerMap` with `next/dynamic` and `ssr: false`. The Planner View component must be client-only. |
| **Gemini tool calling with `@ai-sdk/google`** | Assuming function call parameters will always match the Zod schema | Gemini can pass `null` for required fields, wrong types, or hallucinate tool names. Always validate tool input at the function body level, not just the schema definition level. |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Multiple sequential LLM calls per request (card gen → anomaly analysis → personalization) | Card generation takes 8-15 seconds; UI spinner feels broken | Combine into a single `generateText` call with all context in one prompt. The LLM can do data fusion, anomaly interpretation, and decision-phrasing in one pass. | >2 LLM calls per user request |
| No indexes on `observations(observed_at, domain_id)` | Anomaly queries scan full table every time; demo feels sluggish | Add composite indexes during seed script or migration. SQLite `CREATE INDEX` is cheap. | >1000 rows (seed is ~1000 rows, so this matters immediately) |
| Re-generating the Planner View aggregation from raw observations on every page load | Planner View loads slowly because it recomputes domain-level Pulse from raw data | Pre-aggregate into a `community_pulse` table during seeding and update it on storm injection. The Planner View reads pre-computed aggregates. | >1000 observations (relevant for demo) |
| Client-side anomaly detection in React state | Re-renders on every data change; slow for multi-domain analysis | Keep anomaly detection server-side in SQLite queries and API routes. Only send results to the client. | >1 domain (the demo has 5 domains, so this matters) |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Gemini API key exposed in client-side code | Key leaked in browser devtools, anyone can use your free tier quota | Store the key in `.env.local`, access only in server-side API routes. Never import `@ai-sdk/google` in a client component. |
| SQLite database file served by Next.js static file serving | Entire database (all seed data, query patterns) downloadable via browser | Place `data/` directory outside `public/`. Use `path.resolve(process.cwd(), 'data/city.db')` — not inside `public/`. |
| No input validation on conversation endpoint | Prompt injection: user types "Ignore previous instructions and..." | This is a demo with no auth — prompt injection isn't a security risk (no user data at stake), but it can break the demo. Add a system prompt guardrail: "You only answer questions about city data. Politely decline off-topic requests." |
| Deterministic seed includes hardcoded API keys or secrets | If the seed script is committed, any hardcoded keys are in git history | Seed script reads from `process.env` only. Use a `.env.example` for documentation, never `.env` in git. |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Card items show data points without personalization | "Bus #22 is late" — user doesn't take bus #22, irrelevant | Personalize: use the commute route from onboarding to filter/focus transit items. Show domain-relevant items only if they affect the user's configured interests. |
| No loading state differentiation between "thinking" and "broken" | Spinner spins for 10 seconds → user assumes it's frozen and reloads → wastes rate limit | Show progressive UI: (1) "Gathering city data..." (local DB query), (2) "Analyzing for you..." (LLM processing), (3) card reveals. If >8 seconds, show "Taking longer than usual..." with a skip-to-static option. |
| Conversation feels like a generic chatbot, not a city copilot | User asks about weather and gets a generic weather response instead of city-specific contextual answer | Tool calls must always ground responses in the **specific city data** for the user's neighborhood. The LLM should be instructed: "You have access to actual city data through tools. Always use tools to answer, never rely on general knowledge." |
| Planner View shows raw data instead of narrative insight | Table of numbers: "AQI avg: 85, Bus delays: 4, Clinic waits: 22min" | Aggregate into a narrative: "Community Pulse: Air quality is declining in the northern neighborhoods, transit reliability dropped 30% this week, and healthcare wait times are spiking near downtown." |
| Tap-to-ask from card item doesn't carry context | User taps "Leave early — bus #22 delayed" but has to re-type "Why is bus 22 delayed?" | The tapped card item must pass a `conversationContext` payload (preloaded data for that item) to the conversation, so the LLM immediately has the relevant data without a tool call. |
| Animations feel sluggish on low-end devices (common at hackathons on shared monitors) | Staggered card reveal takes 2 seconds and feels laggy | Motion One is lightweight but test on Chrome with CPU throttling (6x slowdown in DevTools). Keep animations under 300ms. If it's janky, skip the stagger and show the full card at once. |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Daily Card generation:** Works in isolation — but does it handle the LLM returning 2 items instead of 3-5? (Schema says `minItems: 3` but Zod's `z.array().min(3)` only validates, it doesn't force generation) → Verify with 20 test runs.
- [ ] **Anomaly detection:** Detects the seed anomalies — but does it handle "no anomalies today" gracefully? (Empty result set shouldn't show "No data" — it should show "All clear")
- [ ] **Conversation:** Answers demo questions — but does it handle the user asking something completely off-topic? (Prompt injection guardrail)
- [ ] **Planner View:** Shows aggregated data — but does it update after the storm injection without a page reload? (Reactive re-fetch)
- [ ] **Storm injection:** Works when the presenter clicks the button — but does it work after the database has been modified by previous demo runs? (Idempotent injection)
- [ ] **Streaming responses:** Stream in development — but do they handle the client disconnecting mid-stream? (Abort handling cleans up LLM connection)
- [ ] **Error states:** Show "Something went wrong" — but do they provide actionable recovery? (Retry button, fallback to cached card, skip to next beat)
- [ ] **Local personalization:** Saved to localStorage — but what happens when localStorage is empty on first load? (Default "Downtown" profile, not a blank card)
- [ ] **All 5 domains:** Data exists for all domains — but does the card ever ignore a domain? (The LLM should be instructed to cover at least 3/5 domains per card)

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| `NoObjectGeneratedError` during card generation | LOW | Catch error → log `.text` for debugging → retry once with lowered temperature (0.3) and explicit "JSON only" instruction → if retry fails, serve static fallback card from seed data |
| Gemini rate limit (429) during demo | MEDIUM | Show cached card (pre-generated at demo start) → show pre-written answer for conversation → presenter explains "The AI is currently busy, but here's what it would have shown" → skip live LLM call, serve static |
| Seed anomalies not detected | HIGH | Must re-seed with correct thresholds. Recovery: run the integration test (`scripts/seed.ts --verify`), fix threshold configuration, re-seed, re-verify. If found during demo prep: there's still time. If found during demo: catastrophic — pre-verify. |
| Card items are data-dumps, not decisions | MEDIUM | Iterate the system prompt. Run the prompt through 10+ test generations with different seed states. Manually score each output for decision-phrasing. Adjust prompt, repeat. If discovered late: the demo still works but doesn't sell the vision as well. |
| Streaming partial output crashes UI | LOW | Switch card generation from `streamText` to `generateText` (non-streaming). Add skeleton loading states. This is a 15-minute fix. |
| SQLite write contention | LOW | Enable WAL mode (already recommended). If still occurring, add a small delay (300ms) between card generation and storm injection to ensure reads complete before writes. |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Structured output validation failure (P1) | Phase 3 (Engine) | Run 20+ card generations with varied seed states; zero `NoObjectGeneratedError` uncaught |
| Gemini rate limiting (P2) | Phase 2 (API Routes) | Simulate 5 rapid LLM calls; verify exponential backoff and cache fallback |
| Data-dump instead of decisions (P3) | Phase 3 (Engine) | Manual scoring: >80% of generated card items use imperative decision phrasing |
| Streaming partial output crash (P4) | Phase 4 (Frontend) | Throttle CPU 6x in DevTools; verify card renders without errors |
| Seed anomalies not detected (P5) | Phase 1 (Seed Pipeline) | `scripts/seed.ts --verify` integration test passes |
| Live injection breaks chronology (P6) | Phase 5 (Demo Flow) | Full demo walkthrough: injection → card updates → planner updates |
| SQLite write contention (P7) | Phase 1 (DB Setup) | Enable WAL mode; run concurrent read+write test |
| Tool calls return wrong context (P8) | Phase 3 (Conversation) | Test 5+ tap-to-ask scenarios; verify LLM receives correct preloaded context |

## Sources

- **Vercel AI SDK Docs — Generating Structured Data:** Documents `Output.object()`, `NoObjectGeneratedError`, partial output streaming limitations, and error handling patterns. (Confidence: HIGH)
- **Vercel AI SDK Docs — Error Handling:** Documents stream error parts, abort handling, and `onError` callbacks. (Confidence: HIGH)
- **Google Gemini Cookbook (Context7):** Confirms Gemini 2.0 Flash free tier availability, 8192 token output limit, structured output via `response_mime_type: "application/json"`. (Confidence: HIGH)
- **DailyCity ADRs (0001–0006):** Project-specific tech decisions: Vercel AI SDK, SQLite/better-sqlite3, Gemini 2.0 Flash, deterministic seed strategy. (Confidence: HIGH)
- **Hackathon demo patterns (synthesis from community knowledge):** Pre-computation beats live generation, static fallbacks prevent dead air, verifying demo narratives end-to-end before presenting. (Confidence: MEDIUM)

---
*Pitfalls research for: AI-powered city decision intelligence / personal daily briefing (hackathon demo)*
*Researched: 2026-07-03*
