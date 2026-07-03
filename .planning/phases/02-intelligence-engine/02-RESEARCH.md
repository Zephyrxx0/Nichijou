# Phase 02: Intelligence Engine - Research

**Researched:** 2026-07-04
**Domain:** AI-powered multi-domain data fusion, statistical anomaly detection, structured LLM output, rate-limit resilience
**Confidence:** HIGH

## Summary

The Intelligence Engine is a single-pipeline function (`runEngine()`) that queries Phase 1's SQLite data layer across 5 domains, runs statistical anomaly detection (z-score + moving average), fuses results into a compact context object, sends it to Gemini 2.0 Flash via Vercel AI SDK v7's `generateText` + `Output.object()` for structured card generation, and persists 3–5 decision-phrased card items to the `cards` table. The engine implements a cache-first model: generate once, serve from cache, re-generate only on first daily load, storm injection, or explicit user request. Error recovery includes 3-retry exponential backoff with a static fallback card, and a custom fetch wrapper that reads `retry-after` headers on 429 rate-limit responses from Gemini's free tier (15 RPM / 1500 req/day).

**Primary recommendation:** Target AI SDK v7 (`ai@^7.0.14`) with `generateText` + `Output.object()` (not the deprecated `generateObject`). Use `@ai-sdk/google@^4.0.8` with a custom `fetch` wrapper for 429 handling. Pin `temperature: 0` for deterministic structured output from Gemini Flash. Build the Zod schema to match `CardItemData` from `src/components/daily/types.ts` with `.describe()` hints. The `experimental_repairText` callback handles JSON parse failures without burning an LLM retry.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Single pipeline function `runEngine()` — one cohesive flow through engine stages.
- **D-02:** Engine code at `src/lib/engine/` — alongside existing `src/lib/utils.ts`.
- **D-03:** Direct function calls from Next.js API routes — no HTTP service layer. `POST /api/card/generate` calls `runEngine()` directly.
- **D-04:** Cache-first generation model. Engine generates once, writes to `cards` table. Re-generates on: first load of the day, storm injection, explicit user ask.
- **D-05:** Use structured output (Zod schema) for card shape: `{ items: [{ domain, icon, title, summary, insight, confidence, time }] }`.
- **D-06:** Actionable decision tone — items phrased as commands. Direct, personal.
- **D-07:** Context to Gemini: fused anomaly results + domain summaries + user profile. No raw observation rows.
- **D-08:** System prompt includes few-shot examples (2-3 per domain). Reference: `demoItems` in `HourlyData.ts`.
- **D-09:** Single fused LLM call — query all 5 domains, detect anomalies, fuse into one prompt, send to Gemini.
- **D-10:** Only send anomaly-bearing domains to Gemini. Fill remaining slots with Steady-State Insights. Anomalies occupy slots 1-N; steady-state fills N+1 to 3-5.
- **D-11:** Anomalies always rank first regardless of user preferences.
- **D-12:** Always produce exactly 3-5 card items. Cap at 5 (highest z-score first).
- **D-13:** 3 retries with exponential backoff (1s, 2s, 4s). On all retries exhausted, serve hardcoded static fallback card.
- **D-14:** On 429 rate limit: read `retry-after` header (default 60s if absent), wait, retry with exponential backoff.
- **D-15:** On `NoObjectGeneratedError` or Zod validation failure: retry up to 2 times with relaxed constraints. If all validation retries fail, fall back to static card.
- **D-16:** Static fallback card: hardcoded 3-5 generic items with proper domain badges.

### the agent's Discretion
- Exact Zod schema shape and field names (derived from existing `CardItemData` interface)
- System prompt wording and few-shot example content
- Re-ranking module implementation (weight adjustment vs. full re-run)
- Specific exponential backoff intervals within the 1s/2s/4s framework
- Relaxed schema loosening strategy for validation retries

### Deferred Ideas (OUT OF SCOPE)
None.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ENG-01 | Domain Fusion: 5 parallel domain analyzers produce fused context | Single `runEngine()` pipeline queries all 5 domains via Phase 1 typed query functions; anomaly detection via `detectAnomaliesZScore()`/`detectAnomaliesMovingAvg()`; fused into compact context object for LLM |
| ENG-02 | Anomaly Detector: statistical methods (z-score, moving avg) with LLM verification | Phase 1's `detectAnomaliesZScore()` (threshold 2.0) and `detectAnomaliesMovingAvg()` directly consumed; engine passes z-scores and deviations to Gemini in context; Gemini only receives anomaly-bearing domains per D-10 |
| ENG-03 | Card Generator: 3-5 decision-phrased items via structured LLM output | `generateText()` + `Output.object()` with Zod schema matching `CardItemData`; `temperature: 0` for deterministic output; `maxOutputTokens: 2048` |
| ENG-04 | Items phrased as actionable decisions, not data summaries | System prompt engineered with few-shot examples from `demoItems`; `.describe()` on schema fields guides tone; "Take the 8:15 instead of 8:00" not "Bus #22 is 12 minutes late" |
| ENG-05 | At least 2 items reflect real anomaly/pattern detection | Seeded anomalies (bus delay, AQI spike, pharmacy creep) are z-score/moving-avg detectable; engine prioritizes anomaly-driven items over steady-state fill |
| ENG-06 | Structured output failures caught with retry + static fallback | `NoObjectGeneratedError.isInstance()` catch; `experimental_repairText` for JSON parse failures; 3-retry with fallback to hardcoded card |
| ENG-07 | Gemini rate limit handling with exponential backoff | Custom `fetch` wrapper in `createGoogle()` intercepts 429, reads `retry-after`, applies backoff; `maxRetries: 3` at SDK level |
| ENG-08 | Re-Ranking Module: event injection regenerates card | `POST /api/inject-event` accepts event context; re-rank via weight adjustment (not full re-run) for efficiency; event-injected items prioritized in card output |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Domain data querying | API / Backend | Database / Storage | Engine runs server-side, calls `getDB()` directly, queries `src/db/queries/*.ts` |
| Statistical anomaly detection | API / Backend | — | Pure computation in `runEngine()`, calls existing `detectAnomaliesZScore()`/`detectAnomaliesMovingAvg()` |
| LLM card generation | API / Backend | — | `generateText()` call to Gemini via `@ai-sdk/google`; runs server-side in Next.js API route |
| Card caching/persistence | Database / Storage | API / Backend | `cards` table in SQLite; engine writes, frontend reads via API route |
| Rate limit handling | API / Backend | — | Custom `fetch` wrapper in provider config; exponential backoff in retry logic |
| Re-ranking (event injection) | API / Backend | — | `POST /api/inject-event` triggers re-rank; weight adjustment module runs in engine |
| Static fallback card | Frontend Server (SSR) | API / Backend | Hardcoded fallback served by `POST /api/card/generate` when all retries exhausted; rendered identically to real card |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `ai` | ^7.0.14 | Vercel AI SDK — `generateText`, `Output.object()`, `NoObjectGeneratedError` | Official Vercel SDK. Provider-agnostic structured output. v7 is current stable (2026-07-02). Replaces deprecated `generateObject()`. |
| `@ai-sdk/google` | ^4.0.8 | Google Gemini provider for AI SDK | Official Vercel provider for Google Generative AI. Supports `gemini-2.0-flash`. Zero-config: reads `GOOGLE_GENERATIVE_AI_API_KEY` from env. Custom `fetch` option for 429 handling. |
| `zod` | ^4.4.3 | TypeScript-first schema validation | Already the project standard (used in ADRs). `z.infer<>` for type extraction from schemas. `.describe()` for LLM field hints. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `better-sqlite3` | ^12.11.1 | SQLite driver (already installed) | Read/write `cards` table for cache. Already in project from Phase 1. |
| `vitest` | ^4.1.9 | Test framework (already installed) | Engine unit/integration tests. Already configured with `@/*` alias. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `generateText` + `Output.object()` (v7) | `generateObject()` (v5/v6 legacy) | `generateObject()` is deprecated/removed in v7. Migration required for future updates. |
| `@ai-sdk/google` | `@google/generative-ai` (native SDK) | Native SDK requires manual JSON parsing and no structured output retry. AI SDK provides `NoObjectGeneratedError`, `experimental_repairText`, and provider-agnostic interface. |
| `zod` v4 | `zod` v3 | v4 has better performance and smaller bundle. v3 still works but v4 is current. v4 API is backward-compatible with v3 for `z.object()`, `z.string()`, `z.enum()`, etc. |

**Installation:**
```bash
pnpm add ai@^7.0.14 @ai-sdk/google@^4.0.8 zod@^4.4.3
```

**Version verification:**
- `npm view ai version` → `7.0.14` (published 2026-07-02) [VERIFIED: npm registry]
- `npm view @ai-sdk/google version` → `4.0.8` (published 2026-07-02) [VERIFIED: npm registry]
- `npm view zod version` → `4.4.3` (published 2026-05-04) [VERIFIED: npm registry]

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `ai` | npm | ~1.5 yrs | 15.4M/wk | `github.com/vercel/ai` | [SUS] | Flagged — latest version published 2 days ago (too-new heuristic). However: official Vercel repo, 15M+ weekly downloads, widely used. Flag is a false positive from freshness check. Proceed. |
| `@ai-sdk/google` | npm | ~1.5 yrs | 5.4M/wk | `github.com/vercel/ai` | [SUS] | Flagged — same too-new heuristic as `ai`. Same repo, same publisher. Proceed. |
| `zod` | npm | ~6 yrs | 213M/wk | `github.com/colinhacks/zod` | [OK] | Approved — mature, widely used, well-maintained |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `ai`, `@ai-sdk/google` — flagged by seam's "too-new" heuristic (latest versions published 2026-07-02, 2 days ago). Both are from the official Vercel GitHub organization with millions of weekly downloads. The planner should note this but **no human checkpoint required** — these are the packages specified by ADR-0001 and ADR-0003. The ADR decisions override the freshness concern.

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        API ROUTE LAYER                           │
│                                                                   │
│  POST /api/card/generate    POST /api/inject-event                │
│         │                          │                              │
└─────────┼──────────────────────────┼──────────────────────────────┘
          │                          │
          ▼                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     runEngine() — src/lib/engine/                 │
│                                                                   │
│  ┌──────────────┐   ┌───────────────┐   ┌──────────────────┐    │
│  │ 1. Domain     │   │ 2. Anomaly    │   │ 3. Context        │    │
│  │    Query      │──▶│    Detection  │──▶│    Assembly       │    │
│  │              │   │               │   │                  │    │
│  │ 5 domains ×  │   │ z-score (2σ)  │   │ anomalies[] +     │    │
│  │ typed query  │   │ moving avg    │   │ summaries +       │    │
│  │ functions    │   │ (3-day window)│   │ user profile      │    │
│  └──────────────┘   └───────────────┘   └────────┬─────────┘    │
│                                                    │              │
│                          ┌─────────────────────────┘              │
│                          ▼                                        │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │ 4. LLM Card Generation                                    │    │
│  │                                                           │    │
│  │  generateText({                                           │    │
│  │    model: google('gemini-2.0-flash'),                     │    │
│  │    output: Output.object({ schema: cardItemsSchema }),     │    │
│  │    system: FEW_SHOT_PROMPT,                               │    │
│  │    prompt: contextJSON,                                   │    │
│  │    temperature: 0,                                        │    │
│  │    maxRetries: 3,                                         │    │
│  │    maxOutputTokens: 2048,                                 │    │
│  │  })                                                       │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                          │                                        │
│  ┌──────────────────────┴───────────────────────────────────┐    │
│  │ 5. Error Recovery Layer                                   │    │
│  │                                                           │    │
│  │  ┌─ NoObjectGeneratedError? ──▶ experimental_repairText   │    │
│  │  │     (repair JSON, retry parse without new LLM call)    │    │
│  │  ├─ 429 rate limit? ──▶ read retry-after, wait, retry     │    │
│  │  ├─ Retry 1 (1s) → Retry 2 (2s) → Retry 3 (4s)          │    │
│  │  └─ All exhausted? ──▶ STATIC_FALLBACK_CARD               │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                          │                                        │
│  ┌──────────────────────┴───────────────────────────────────┐    │
│  │ 6. Post-Processing                                        │    │
│  │                                                           │    │
│  │  ┌─ Sort: anomalies first, then by confidence             │    │
│  │  ├─ Cap: max 5 items                                      │    │
│  │  ├─ Fill: add steady-state items to reach 3 minimum       │    │
│  │  └─ Persist: INSERT INTO cards (items_json, ...)          │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                          │                                        │
│  ┌──────────────────────┴───────────────────────────────────┐    │
│  │ 7. Re-Ranking (on event injection)                        │    │
│  │                                                           │    │
│  │  ┌─ Event weight adjustment (no full re-run)              │    │
│  │  ├─ Injected items get priority boost                     │    │
│  │  └─ Re-sort, re-persist to cards table                    │    │
│  └──────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA LAYER (Phase 1)                           │
│                                                                   │
│  getDB() → dailycity.db (WAL mode)                               │
│  ├─ *_observations tables (5 domains)                            │
│  ├─ user_preferences (single row)                                │
│  ├─ cards (engine writes, frontend reads)                        │
│  └─ anomalies (engine writes detected anomalies)                  │
└─────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICE                               │
│                                                                   │
│  Google Gemini API (generativelanguage.googleapis.com)            │
│  ├─ gemini-2.0-flash                                            │
│  ├─ Free tier: 15 RPM, 1500 req/day                             │
│  └─ Custom fetch wrapper: intercept 429, read retry-after        │
└─────────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure
```
src/lib/engine/
├── index.ts                 # runEngine() entry point
├── query-context.ts          # Domain query aggregation → fused context
├── anomaly-detector.ts       # Calls detectAnomaliesZScore/MovingAvg, ranks results
├── card-generator.ts         # generateText + Output.object() call
├── schema.ts                 # Zod schema for card items + context types
├── prompt.ts                 # System prompt + few-shot examples
├── fallback.ts               # STATIC_FALLBACK_CARD constant
├── retry.ts                  # Exponential backoff + retry-after handler
├── cache.ts                  # SQLite read/write for cards table
├── re-rank.ts                # Event injection → weight adjustment → re-sort
├── provider.ts               # createGoogle() with custom fetch for 429 handling
├── types.ts                  # Engine-specific types
└── __tests__/
    ├── engine.test.ts        # runEngine() integration test
    ├── anomaly-detector.test.ts  # Unit: anomaly ranking
    ├── card-generator.test.ts    # Unit: LLM output validation
    ├── retry.test.ts         # Unit: backoff + fallback
    └── schema.test.ts        # Unit: Zod schema validation
```

### Pattern 1: Structured Output with `generateText` + `Output.object()` (AI SDK v7)

**What:** AI SDK v7 replaces `generateObject()` with `generateText()` + `Output.object()`. The `output` property wraps a Zod schema and the SDK handles JSON parsing, validation, and retry.

**When to use:** Every LLM call that produces structured card data.

**Example:**
```typescript
// Source: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data [CITED]
import { generateText, Output, NoObjectGeneratedError } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

const cardItemsSchema = z.object({
  items: z.array(z.object({
    domain: z.enum(['transit', 'environment', 'healthcare', 'community', 'reports']),
    icon: z.string().describe('Single emoji representing the domain'),
    title: z.string().describe('Decision-phrased headline, e.g. "Take the 8:15 instead of 8:00"'),
    summary: z.string().describe('One-line supporting detail'),
    insight: z.string().describe('2-3 sentence explanation with reasoning'),
    confidence: z.enum(['high', 'medium', 'low']),
    time: z.string().describe('ISO 8601 timestamp of the underlying observation'),
  })),
});

const { output } = await generateText({
  model: google('gemini-2.0-flash'),
  output: Output.object({
    schema: cardItemsSchema,
    name: 'DailyCard',
    description: 'A set of 3-5 decision-phrased card items for a city resident\'s morning briefing',
  }),
  system: FEW_SHOT_SYSTEM_PROMPT,
  prompt: contextJSON,
  temperature: 0,
  maxRetries: 3,
  maxOutputTokens: 2048,
});
```

### Pattern 2: Custom Fetch for 429 Rate Limit Handling

**What:** The `createGoogle()` factory accepts a custom `fetch` option. Wrap the global `fetch` to intercept 429 responses from Gemini, read the `retry-after` header, and apply a delay before forwarding the response to the SDK's retry logic.

**When to use:** All Gemini API calls — configured once in the provider instance.

**Example:**
```typescript
// Source: https://ai-sdk.dev/providers/ai-sdk-providers/google [CITED] — custom fetch pattern
import { createGoogle } from '@ai-sdk/google';

function createRateLimitedFetch(): typeof fetch {
  return async (input, init) => {
    const response = await fetch(input, init);

    if (response.status === 429) {
      const retryAfter = response.headers.get('retry-after');
      const waitSeconds = retryAfter ? parseInt(retryAfter, 10) : 60;
      console.warn(`[Engine] Gemini rate limited. Waiting ${waitSeconds}s per retry-after header.`);
      
      // Throw so the SDK's maxRetries can handle the retry with backoff.
      // The SDK will call fetch again after its backoff delay.
      throw new Error(`RATE_LIMITED:${waitSeconds}`);
    }

    return response;
  };
}

export const googleProvider = createGoogle({
  fetch: createRateLimitedFetch(),
  // apiKey defaults to GOOGLE_GENERATIVE_AI_API_KEY env var
});
```

**Why throw instead of waiting inline:** The AI SDK's `maxRetries` already implements backoff. Our custom fetch throws on 429, the SDK counts it as a failed attempt, waits its backoff interval, then retries (calling our fetch again). This avoids double-backoff and keeps retry counting in one place.

### Pattern 3: Cache-First Card Generation

**What:** Before calling the LLM, check the `cards` table for today's card. If exists and not triggered for regeneration, return it directly. On triggers (first load of day, storm injection, explicit ask), regenerate and overwrite.

**When to use:** `runEngine()` entry point — first decision in the pipeline.

**Example:**
```typescript
// Source: Existing Phase 1 patterns — cards table via CardRecord [VERIFIED: codebase]
import { getDB } from '@/db';
import type { CardRecord } from '@/db/types';

function getTodayCard(): CardRecord | null {
  const db = getDB();
  const today = new Date().toISOString().slice(0, 10);
  return db.prepare(`
    SELECT * FROM cards 
    WHERE date(generated_at) = ? AND is_fallback = 0
    ORDER BY generated_at DESC LIMIT 1
  `).get(today) as CardRecord | null;
}

function persistCard(items: CardItemData[], isFallback: boolean = false): void {
  const db = getDB();
  db.prepare(`
    INSERT INTO cards (generated_at, items_json, is_fallback)
    VALUES (?, ?, ?)
  `).run(new Date().toISOString(), JSON.stringify(items), isFallback ? 1 : 0);
}
```

### Pattern 4: `experimental_repairText` for Schema Validation Recovery

**What:** When Gemini returns structurally valid JSON that fails Zod validation (e.g., wrong enum value, missing optional field), `experimental_repairText` can fix the text without burning an LLM retry. This is D-15's "relax + retry on validation failure" — but implemented at the parse level, not by re-calling the LLM.

**When to use:** In `card-generator.ts` as part of the `generateText` call.

**Example:**
```typescript
// Source: https://github.com/vercel/ai/blob/main/ai/packages/ai/src/generate-object/generate-object.test.ts [CITED]
import { TypeValidationError, JSONParseError } from 'ai';
import type { RepairTextFunction } from 'ai';

const repairText: RepairTextFunction = async ({ text, error }) => {
  if (JSONParseError.isInstance(error)) {
    // Try to fix truncated JSON by closing braces
    const braceCount = (text.match(/{/g) || []).length;
    const closeCount = (text.match(/}/g) || []).length;
    if (braceCount > closeCount) {
      return text + '}'.repeat(braceCount - closeCount);
    }
    return null; // Can't repair, let it throw NoObjectGeneratedError
  }
  
  if (TypeValidationError.isInstance(error)) {
    // Relaxed repair: coerce invalid enums to first valid value
    // e.g., replace "high-confidence" with "high" in confidence field
    let repaired = text
      .replace(/"confidence":\s*"high-confidence"/g, '"confidence":"high"')
      .replace(/"confidence":\s*"medium-confidence"/g, '"confidence":"medium"')
      .replace(/"domain":\s*"Transit"/g, '"domain":"transit"')
      .replace(/"domain":\s*"Environment"/g, '"domain":"environment"');
    return repaired !== text ? repaired : null;
  }
  
  return null;
};
```

### Anti-Patterns to Avoid
- **Blocking the API route while LLM generates:** Never call `runEngine()` synchronously in `POST /api/card/generate`. Use cache-first: return cached card in <50ms, trigger background regeneration if needed. The frontend reads from cache per D-04.
- **Sending raw observation data to Gemini:** D-07 explicitly forbids this. Send only aggregated context (z-scores, deviations, avgs, counts). Raw rows inflate tokens and confuse the model.
- **Calling Gemini on every page load:** D-04 mandates cache-first. CRD-04 requires <3 second page load. The API route reads cache, not live engine.
- **Silent fallback:** D-16 requires the static fallback card to have proper domain badges and timestamps — visually indistinguishable from a real card. Never show "Error generating card" to the user.
- **Using deprecated `generateObject()`:** AI SDK v7 has migrated to `generateText()` + `Output.object()`. The old API may still work but is not documented for v7 and may be removed.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| JSON parsing + schema validation for LLM output | Custom JSON.parse + Zod validation with manual retry | AI SDK's `Output.object()` — built-in parsing, validation, and `NoObjectGeneratedError` with `experimental_repairText` | Edge cases: truncated JSON, model hallucination in field names, schema mismatch. SDK handles all of these with repairText fallback. |
| HTTP retry logic with exponential backoff | Custom retry loop with setTimeout | AI SDK's `maxRetries` + custom `fetch` wrapper for 429 detection | Edge cases: jitter, max attempts, distinguishing transient vs permanent failures. SDK's built-in retry is battle-tested. |
| Rate limit header parsing | Manual `response.headers.get('retry-after')` + sleep | Custom `fetch` wrapper that throws on 429 — SDK retries naturally | Edge cases: `retry-after` in seconds vs. HTTP-date format, missing header default. Wrapping at fetch layer keeps retry counting in one place. |
| Zod schema → JSON Schema conversion | Manual JSON Schema authoring | AI SDK + Zod: SDK auto-converts Zod schemas to provider-appropriate format | Edge cases: Google's OpenAPI 3.0 subset has limitations (no `z.union`, no `z.record`). SDK handles conversion and falls back to `structuredOutputs: false` when needed. |

**Key insight:** The Vercel AI SDK is purpose-built for this exact problem — structured LLM output with error recovery. Hand-rolling the JSON parse/validate/retry loop reinvents the wheel and misses edge cases the SDK already handles (streaming partial outputs, provider-specific schema conversion, finish reason tracking).

## Runtime State Inventory

> This is a greenfield engine phase. No existing runtime state to migrate. The phase creates new state (card records in SQLite) but does not modify existing runtime registrations.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `cards` table in SQLite — currently empty after Phase 1 seed. Engine will populate. | None — new writes only |
| Live service config | None — no external service configs reference engine | None |
| OS-registered state | None | None |
| Secrets/env vars | `GOOGLE_GENERATIVE_AI_API_KEY` — must exist in `.env.local`. Not currently set. [ASSUMED] | User must set API key before first run. Engine validates presence at startup. |
| Build artifacts | None | None |

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Runtime | ✓ | v26.3.0 | — |
| pnpm | Package install | ✓ | 11.7.0 | npm 11.16.0 also available |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini API auth | ✗ | — | **Blocking.** No fallback. User must obtain free API key from [Google AI Studio](https://aistudio.google.com/apikey). |
| `dailycity.db` | SQLite data layer | ✓ | Phase 1 created | Reset with `pnpm db:reset` if corrupted |
| Internet access (generativelanguage.googleapis.com) | Gemini API calls | [ASSUMED] | — | Without internet, engine falls back to static card on every call |

**Missing dependencies with no fallback:**
- `GOOGLE_GENERATIVE_AI_API_KEY` — blocks all LLM calls. Engine must validate at startup and serve static fallback if absent.

**Missing dependencies with fallback:**
- None — all other dependencies are either installed (Node.js, pnpm, SQLite) or configurable.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest ^4.1.9 |
| Config file | `vitest.config.ts` (globals: true, include: `src/**/*.test.ts`, alias: `@` → `./src`) |
| Quick run command | `pnpm test -- --reporter=verbose src/lib/engine/__tests__/` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ENG-01 | Domain fusion produces context from all 5 domains | integration | `pnpm test -- src/lib/engine/__tests__/engine.test.ts` | ❌ Wave 0 |
| ENG-02 | Anomaly detector flags seeded anomalies (bus delay, AQI spike, pharmacy creep) | integration | `pnpm test -- src/lib/engine/__tests__/anomaly-detector.test.ts` | ❌ Wave 0 |
| ENG-03 | Card generator produces 3-5 items matching CardItemData schema | unit | `pnpm test -- src/lib/engine/__tests__/card-generator.test.ts` | ❌ Wave 0 |
| ENG-04 | Items phrased as actionable decisions | unit | Manual LLM output review + snapshot test | ❌ Wave 0 |
| ENG-05 | At least 2 items reflect real anomaly detection | integration | `pnpm test -- src/lib/engine/__tests__/engine.test.ts` | ❌ Wave 0 |
| ENG-06 | NoObjectGeneratedError caught, retry triggered, static fallback served | unit | `pnpm test -- src/lib/engine/__tests__/retry.test.ts` | ❌ Wave 0 |
| ENG-07 | 429 with retry-after: custom fetch throws, SDK retries with backoff | unit | `pnpm test -- src/lib/engine/__tests__/retry.test.ts` | ❌ Wave 0 |
| ENG-08 | Event injection changes card item order/priority | integration | `pnpm test -- src/lib/engine/__tests__/re-rank.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test -- src/lib/engine/__tests__/` (engine tests only)
- **Per wave merge:** `pnpm test` (full suite including Phase 1 tests)
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `src/lib/engine/__tests__/engine.test.ts` — covers ENG-01, ENG-05 (end-to-end pipeline)
- [ ] `src/lib/engine/__tests__/anomaly-detector.test.ts` — covers ENG-02
- [ ] `src/lib/engine/__tests__/card-generator.test.ts` — covers ENG-03, ENG-04
- [ ] `src/lib/engine/__tests__/retry.test.ts` — covers ENG-06, ENG-07
- [ ] `src/lib/engine/__tests__/re-rank.test.ts` — covers ENG-08
- [ ] `src/lib/engine/__tests__/schema.test.ts` — Zod schema validation unit tests
- [ ] Test fixtures: mock Gemini responses (valid + invalid JSON, 429 errors) for deterministic testing
- [ ] `vitest.config.ts` — already exists; verify `@/lib/engine` alias resolves correctly (should with existing `@` → `./src` alias)

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No auth in demo — single local user |
| V3 Session Management | No | No sessions — stateless API route |
| V4 Access Control | No | Single-user demo — no access control needed |
| V5 Input Validation | Yes | Zod schema validates card output from LLM; `experimental_repairText` handles invalid JSON; custom fetch validates `retry-after` header format |
| V6 Cryptography | No | No cryptographic operations in this phase |

### Known Threat Patterns for AI SDK + Gemini

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| LLM injection via anomaly context data | Tampering | Context is assembled from typed DB queries, not raw user input. Profile data from `user_preferences` is validated. Prompt injection risk: low — no user-supplied text enters the system prompt. |
| API key exposure in client bundle | Information Disclosure | `GOOGLE_GENERATIVE_AI_API_KEY` is server-side only (read by `@ai-sdk/google`). Engine runs exclusively in API routes/NEXT_PUBLIC_ prefix not used. |
| Rate limit exhaustion (DoS against free tier) | Denial of Service | Cache-first model limits LLM calls to 1–3/day. Custom fetch wrapper enforces `retry-after` compliance. Static fallback guarantees availability. |
| Malformed LLM output bypassing schema | Tampering | `NoObjectGeneratedError` + `experimental_repairText` catch all validation failures. Static fallback is the ultimate safety net. Zod schema is the primary guard. |
| Token budget overrun (cost/performance) | Denial of Service | `maxOutputTokens: 2048` cap. Context is compact (z-scores + summaries, no raw rows). `temperature: 0` reduces output variance and token waste. |

## Sources

### Primary (HIGH confidence)
- [ai-sdk.dev/docs/ai-sdk-core/generating-structured-data] — `generateText` + `Output.object()` API, error handling, `NoObjectGeneratedError`, property descriptions [VERIFIED: official docs]
- [ai-sdk.dev/providers/ai-sdk-providers/google] — `@ai-sdk/google` provider: setup, `createGoogle()`, custom `fetch`, `structuredOutputs`, `gemini-2.0-flash` model ID, safety settings, schema limitations [VERIFIED: official docs]
- [ai-sdk.dev/docs/ai-sdk-core/settings] — `maxRetries` (default: 2, max configurable), `temperature: 0` for structured output, `timeout`, `maxOutputTokens` [VERIFIED: official docs]
- [ai-sdk.dev/docs/ai-sdk-core/prompt-engineering] — `.describe()` for field hints, `.nullable()` for optional fields (OpenAI strict mode), `temperature: 0` recommendation, Zod date handling [VERIFIED: official docs]
- [ai-sdk.dev/docs/ai-sdk-core/error-handling] — Error handling patterns for `generateText`, try/catch blocks [VERIFIED: official docs]
- [github.com/vercel/ai — parse-and-validate-object-result.ts] — `experimental_repairText` integration: called on `JSONParseError` or `TypeValidationError`, returns repaired text or null, retry without new LLM call [VERIFIED: official source]
- [github.com/vercel/ai — repair-text.ts] — `RepairTextFunction` type signature: `({ text, error }) => Promise<string | null>` [VERIFIED: official source]
- [npm registry] — `ai@7.0.14`, `@ai-sdk/google@4.0.8`, `zod@4.4.3` verified [VERIFIED: npm registry]
- [codebase] — `src/db/types.ts` `CardItemData`, `CardRecord`, `AnomalyRecord`, `UserPreferencesRow` types [VERIFIED: codebase]
- [codebase] — `src/db/queries/anomalies.ts` `detectAnomaliesZScore()`, `detectAnomaliesMovingAvg()` [VERIFIED: codebase]
- [codebase] — `src/components/daily/HourlyData.ts` `demoItems` — reference for few-shot examples [VERIFIED: codebase]

### Secondary (MEDIUM confidence)
- [ai-sdk.dev/docs/migration-guides/migration-guide-6-0] — Migration from `generateObject` to `generateText` + `Output.object()` [CITED]
- [ai-sdk.dev/docs/reference/ai-sdk-errors/ai-no-object-generated-error] — `NoObjectGeneratedError` properties: `cause`, `text`, `response`, `usage`, `finishReason` [CITED]
- [ai-sdk.dev/docs/ai-sdk-core/settings] — `maxRetries` default: 2 [CITED]

### Tertiary (LOW confidence)
- [ASSUMED] Gemini free tier rate limits: 15 RPM, 1500 req/day — from ADR-0003 and training knowledge, not independently verified against Google's current free tier docs
- [ASSUMED] `retry-after` header default of 60 seconds when absent — standard HTTP convention, not Gemini-specific
- [ASSUMED] `gemini-2.0-flash` model ID string for the `google()` provider — from AI SDK docs which reference `gemini-2.0-flash` in capability table, but exact model string should be verified against current Google model list

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Gemini free tier: 15 RPM, 1500 req/day | Environment Availability | **High** — if limits are lower, engine may hit rate limits during demo. If higher, no impact. Planner should verify against current Google AI Studio free tier docs. |
| A2 | `retry-after` header on 429 from Gemini defaults to 60s if absent | Architecture Patterns (Pattern 2) | **Low** — if Gemini doesn't send `retry-after`, our default of 60s is conservative and safe. Only risk is waiting longer than necessary. |
| A3 | `gemini-2.0-flash` is the correct model ID string for `google('gemini-2.0-flash')` | Standard Stack | **Medium** — if model ID is different (e.g., `gemini-2.0-flash-001`), the call will fail. Planner should verify against current `@ai-sdk/google` docs or test with a real API key. |
| A4 | `@ai-sdk/google@4.0.8` supports custom `fetch` option in `createGoogle()` | Standard Stack | **Low** — documented in ai-sdk.dev provider page. If removed in a future version, fallback to intercepting at the global `fetch` level. |
| A5 | `experimental_repairText` is stable enough for production use despite `experimental_` prefix | Architecture Patterns (Pattern 4) | **Medium** — if the API changes, the repair logic becomes dead code. Fallback: remove repairText and rely solely on SDK retry + Zod validation. |
| A6 | GOOGLE_GENERATIVE_AI_API_KEY is the correct env var name | Environment Availability | **Low** — documented in ai-sdk.dev Google provider page. If different, the provider won't authenticate. Easy to fix. |

## Open Questions

1. **Is `gemini-2.0-flash` or `gemini-2.0-flash-lite` the right model for structured output?**
   - What we know: AI SDK docs list `gemini-2.0-flash` as supporting object generation in the capability table. ADR-0003 specifies "Gemini 2.0 Flash."
   - What's unclear: Whether `gemini-2.0-flash-lite` would be sufficient (cheaper, faster) for the simple card generation task, or whether it lacks structured output support.
   - Recommendation: Start with `gemini-2.0-flash` as specified in ADR-0003. Test `gemini-2.0-flash-lite` during spike and switch if it produces acceptable structured output.

2. **Does `experimental_repairText` work with the Google provider specifically?**
   - What we know: The `experimental_repairText` function is part of the core AI SDK's `parseAndValidateObjectResultWithRepair`, not provider-specific. It fires on `JSONParseError` or `TypeValidationError` from any provider.
   - What's unclear: Whether Google's Gemini API returns responses that trigger `JSONParseError` often enough to justify the repair logic, or if Gemini's native structured output mode makes it unnecessary.
   - Recommendation: Implement `experimental_repairText` for defense-in-depth. If Gemini's native structured output is reliable, the repair function will simply never be called — no harm. If it's needed, it saves an LLM retry.

3. **What is the exact shape of the `cards` table from Phase 1?**
   - What we know: `CardRecord` interface has `id`, `generated_at`, `items_json` (string), `is_fallback` (number: 0/1). The `cards` table was created in Phase 1 schema.
   - What's unclear: Whether the table name is `cards` or something else, and whether Phase 1's `createSchema` properly created it with all columns.
   - Recommendation: Planner should verify the schema by running `sqlite3 dailycity.db ".schema cards"` before generating the plan. Include a schema-verification checkpoint task.

4. **How should the re-ranking module handle event injection — weight adjustment or full re-run?**
   - What we know: D-08 says "re-ranking module that accepts live event injection and reprioritizes the card." The agent has discretion on implementation.
   - What's unclear: Whether weight adjustment (inject event context, re-sort existing items, add event item if needed) is sufficient to visibly change the card for the Phase 5 demo beat, or whether a full LLM re-run produces better results.
   - Recommendation: Implement weight adjustment for efficiency (no LLM call, instant response). The injected event gets a priority boost that pushes it to position 1. If this doesn't produce a visible enough change for the demo, the planner can escalate to full re-run as a Phase 5 enhancement.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `generateObject()` (AI SDK v5/v6) | `generateText()` + `Output.object()` (AI SDK v7) | AI SDK v7 (2026-06) | The `object` property on `generateText` replaces the separate `generateObject` function. Structured output is now a first-class feature of the text generation pipeline, enabling combined tool calling + structured output in a single call. |
| Manual JSON repair with try/catch | `experimental_repairText` callback | AI SDK v6+ | Repair function called automatically on parse/validation failure. Saves an LLM retry for simple fixes (missing braces, wrong enum values). |
| OpenAI-centric structured output | Provider-agnostic `Output.object()` with automatic schema conversion | AI SDK v5+ | Zod schemas auto-convert to provider-appropriate format (OpenAI function calling, Google response_schema, Anthropic tool use). |
| Gemini 1.5 Flash | Gemini 2.0 Flash | Early 2025 | 2.0 Flash has improved structured output support and native JSON mode. Free tier still available. |

**Deprecated/outdated:**
- `generateObject()` from `ai` — deprecated in v7. Use `generateText()` + `Output.object()`.
- `z.optional()` for structured output schemas — some providers (OpenAI strict mode) reject it. Use `.nullable()` instead. Gemini's OpenAPI subset also has limitations with `.optional()` on some fields.
- Raw `fetch` to Google Generative AI API — superseded by `@ai-sdk/google` which handles auth, error mapping, and schema conversion.

## Common Pitfalls

### Pitfall 1: Using deprecated `generateObject()` in AI SDK v7
**What goes wrong:** Code imports `generateObject` from `ai` and gets a runtime error or TypeScript type mismatch because the function signature changed or was removed.
**Why it happens:** The ADR-0001 references `generateObject` but was written before the v7 migration. Training data may still show the old API.
**How to avoid:** Always use `generateText` with `Output.object({ schema })` in v7. Add an eslint rule or code comment to prevent accidental `generateObject` usage.
**Warning signs:** TypeScript error on `generateObject` import, or the function returning a different shape than expected.

### Pitfall 2: Gemini rate limit exhaustion during rapid demo flows
**What goes wrong:** If the demo presenter triggers card generation, then immediately triggers storm injection, then re-ranks — three LLM calls in rapid succession could exhaust the 15 RPM free tier limit.
**Why it happens:** Gemini free tier has a per-minute rate limit that's easy to hit when demoing features that each call the LLM.
**How to avoid:** Cache-first model (D-04) ensures most loads never call the LLM. Only first-load-of-day and explicit triggers call Gemini. For the demo: pre-generate the morning card before the presentation, seed the storm injection event, and ensure the re-rank uses weight adjustment (no LLM call). This keeps LLM calls to 1-2 during the entire demo.
**Warning signs:** 429 responses in server logs during demo rehearsal. Track rate limit hits in engine telemetry.

### Pitfall 3: Zod schema too strict for Gemini's OpenAPI 3.0 subset
**What goes wrong:** Gemini's API uses a subset of OpenAPI 3.0 that doesn't support `z.union`, `z.record`, or complex `z.discriminatedUnion`. Schema conversion fails at the SDK level.
**Why it happens:** Not all JSON Schema features map to OpenAPI 3.0. Google documents these limitations explicitly.
**How to avoid:** Keep the card items schema flat: no unions, no records, no discriminated unions. Use `z.enum()` for domain and confidence fields. Use `z.string()` for all text fields. If schema complexity is needed, set `structuredOutputs: false` in provider options to fall back to non-native JSON mode.
**Warning signs:** Error like `GenerateContentRequest.generation_config.response_schema.properties[...].type: must be specified` in server logs.

### Pitfall 4: `experimental_repairText` not being triggered
**What goes wrong:** The repair function is defined but never fires because Gemini's native structured output mode prevents JSON parse errors from reaching the repair handler.
**Why it happens:** When `structuredOutputs: true` (default), Gemini guarantees valid JSON. The repair function only fires on `JSONParseError` or `TypeValidationError` — if Gemini produces valid JSON that passes Zod validation, repairText is never called.
**How to avoid:** This is actually the desired behavior. The repair function is insurance for edge cases (model returns truncated JSON due to token limits, or produces a slightly malformed field). Don't rely on it as your primary validation strategy — the Zod schema is the primary guard.
**Warning signs:** Not applicable — repairText never firing means the model is producing valid output, which is the success case.

## Code Examples

### Complete `runEngine()` skeleton
```typescript
// Source: D-01 through D-16 from CONTEXT.md + AI SDK v7 patterns verified above
import { getDB } from '@/db';
import { queryAllDomains } from './query-context';
import { detectAndRankAnomalies } from './anomaly-detector';
import { generateCardItems } from './card-generator';
import { persistCard, getTodayCard } from './cache';
import { reRankWithEvent } from './re-rank';
import { STATIC_FALLBACK_CARD } from './fallback';
import type { CardItemData } from '@/components/daily/types';

export interface EngineOptions {
  forceRegenerate?: boolean;
  injectEvent?: { type: string; domain: string; description: string; priority: number };
}

export async function runEngine(options: EngineOptions = {}): Promise<CardItemData[]> {
  const db = getDB();

  // Step 1: Cache check (D-04)
  if (!options.forceRegenerate && !options.injectEvent) {
    const cached = getTodayCard();
    if (cached) return JSON.parse(cached.items_json) as CardItemData[];
  }

  try {
    // Step 2: Query all domains (ENG-01)
    const domainData = queryAllDomains(db);

    // Step 3: Anomaly detection (ENG-02)
    const anomalies = detectAndRankAnomalies(db);

    // Step 4: Generate card via LLM (ENG-03, D-09)
    const items = await generateCardItems(domainData, anomalies);

    // Step 5: Post-process — sort, cap, fill (D-10, D-11, D-12)
    let processed = sortAndFill(items, anomalies);

    // Step 6: Re-rank on event injection (ENG-08)
    if (options.injectEvent) {
      processed = reRankWithEvent(processed, options.injectEvent);
    }

    // Step 7: Persist to cache (D-04)
    persistCard(processed);

    return processed;
  } catch (error) {
    console.error('[Engine] Card generation failed, serving static fallback:', error);
    persistCard(STATIC_FALLBACK_CARD, true);
    return STATIC_FALLBACK_CARD;
  }
}
```

### Zod Schema for Card Items
```typescript
// Source: src/components/daily/types.ts CardItemData [VERIFIED: codebase]
// Extended with .describe() per AI SDK prompt engineering guide [CITED]
import { z } from 'zod';

export const cardItemSchema = z.object({
  domain: z.enum(['transit', 'environment', 'healthcare', 'community', 'reports'])
    .describe('The city data domain this insight comes from'),
  icon: z.string()
    .describe('A single emoji representing the domain (e.g., 🚌 for transit, 🍃 for environment)'),
  title: z.string()
    .describe('Decision-phrased headline. Must be an actionable command, not a data statement. Example: "Take the 8:15 instead of 8:00" not "Bus #22 is 12 minutes late".'),
  summary: z.string()
    .describe('One-line supporting detail with relevant numbers or context. Keep under 80 characters.'),
  insight: z.string()
    .describe('2-3 sentence explanation. Include the reasoning behind the recommendation. Natural, conversational tone. Address the user directly ("you").'),
  confidence: z.enum(['high', 'medium', 'low'])
    .describe('Confidence level. Use "high" for well-supported anomalies (z-score > 3), "medium" for moderate (z-score 2-3), "low" for steady-state or weak signals.'),
  time: z.string()
    .describe('ISO 8601 timestamp of when the underlying observation or anomaly was detected.'),
});

export const cardOutputSchema = z.object({
  items: z.array(cardItemSchema)
    .min(3, 'Must generate at least 3 card items')
    .max(5, 'Must not exceed 5 card items')
    .describe('3-5 decision-phrased card items for the Daily Briefing. Anomaly-driven items should appear first.'),
});

export type CardOutput = z.infer<typeof cardOutputSchema>;
```

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all package versions verified against npm registry; AI SDK v7 API confirmed via official docs
- Architecture: HIGH — patterns verified against official AI SDK docs and existing Phase 1 codebase
- Pitfalls: HIGH — based on documented Google provider limitations (OpenAPI subset), SDK migration guide, and free tier constraints from ADRs
- Rate limit handling: MEDIUM — custom fetch pattern verified in docs, but Gemini-specific `retry-after` behavior is assumed
- Prompt engineering: MEDIUM — general patterns from AI SDK guide verified, but Gemini Flash-specific behavior with few-shot structured output is assumed

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (30 days — AI SDK v7 is new and may have rapid patch releases)
