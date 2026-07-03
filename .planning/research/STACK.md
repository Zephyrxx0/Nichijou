# Stack Research

**Domain:** AI-powered personal city briefing app with multi-domain data fusion
**Researched:** 2026-07-03
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js (App Router) | 16.2.10 | Full-stack React framework | Already installed. App Router provides Server Components, Server Actions, and Route Handlers — ideal for colocating AI logic with UI. v16 is the current stable. |
| React | 19.2.4 | UI library | Already installed. Required by Next.js 16. RSC-first architecture keeps LLM calls server-side. |
| TypeScript | ^5 | Type safety | Already installed. Essential for AI SDK typed outputs and Zod schema inference. |
| Tailwind CSS | ^4 | Utility-first CSS | Already installed. shadcn/ui requires it. v4 with `@tailwindcss/postcss` plugin. |
| Vercel AI SDK (`ai`) | 6.x (ai-v6 dist-tag) | LLM orchestration | Provider-agnostic TypeScript toolkit: `streamText`, `generateText`, structured output, tool calling. **Use v6, not v7** — v7 released 2026-06-25 (8 days before research), has breaking `useChat` import path changes (`@ai-sdk/react` instead of `ai/react`), and minimal ecosystem adoption yet. v6 has 100K+ weekly downloads and extensive community examples. |
| `@ai-sdk/google` | 4.0.8 | Gemini model provider for AI SDK | Official Vercel provider for Google Generative AI. Supports `gemini-2.0-flash` and newer models. Zero-config: reads `GOOGLE_GENERATIVE_AI_API_KEY` env var by default. |
| `@ai-sdk/react` | (matched to ai v6) | React hooks for AI SDK | `useChat` hook for streaming chat UI. In v6, imported from `@ai-sdk/react` (not `ai/react`). |
| better-sqlite3 | 12.11.1 | Embedded SQLite database | Already decided via ADR-0002. Synchronous API, WAL mode, fastest Node.js SQLite binding. 7M+ weekly downloads. Prebuilt binaries for Node LTS — no build tools needed on supported platforms. |
| Zod | 4.4.3 | Schema validation + structured output | Required by AI SDK for `tool()` input schemas and `Output.object()`. Zero dependencies, TypeScript-first. v4 maintains v3 API surface (`z.object`, `z.string()`, etc.) so AI SDK v6 works seamlessly. |
| shadcn/ui | 4.12.0 | UI component library | Already installed. Copy-paste components built on Radix/Base UI. The project uses `@base-ui/react` as the primitives layer. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| simple-statistics | 7.9.3 | Statistical functions for anomaly detection | Compute z-scores, moving averages, standard deviations, IQR on time-series SQLite data. Zero dependencies, 950K weekly downloads. Use for: `ss.zScore()`, `ss.mean()`, `ss.standardDeviation()`, `ss.quantile()`, `ss.linearRegression()`. |
| date-fns | 3.5.0 | Date manipulation utilities | Parse, format, and compare dates in seed data pipeline and briefing card rendering. Tree-shakeable: only import functions you use (`format`, `addDays`, `isAfter`, `differenceInHours`). |
| Motion One (`motion`) | 12.42.2 | Web animation API wrapper | Already installed. Gentle card entrance/transition animations. ADR-0005 chose Motion One over GSAP for smaller bundle (3.5KB vs 30KB). |
| animejs | 4.5.0 | Complex timeline animations | Already installed. For orchestrated demo sequences (storm injection beat). ADR-0005. |
| lucide-react | 1.23.0 | Icon library | Already installed. Pixel OS-calm iconography for card items and navigation. |
| class-variance-authority | 0.7.1 | Type-safe component variants | Already installed. Used by shadcn/ui components for variant management. |
| clsx + tailwind-merge | 2.1.1 + 3.6.0 | Class name utilities | Already installed. Conditional class merging with Tailwind conflict resolution. |
| tw-animate-css | 1.4.0 | Tailwind CSS animation utilities | Already installed. Utility classes for CSS animations in Tailwind v4. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint | Linting | Already configured with `eslint-config-next@16.2.10`. |
| `@types/better-sqlite3` | TypeScript declarations | Required dev dependency for better-sqlite3. Install at matching major version. |
| pnpm | Package manager | Preferred per AGENTS.md. Use `pnpm add` for all installations. |

## Installation

```bash
# Core AI stack
pnpm add ai@ai-v6 @ai-sdk/google @ai-sdk/react
pnpm add zod

# Database
pnpm add better-sqlite3
pnpm add -D @types/better-sqlite3

# Data processing
pnpm add simple-statistics date-fns

# Already installed (verify)
# next@16.2.10 react@19.2.4 typescript@^5 tailwindcss@^4
# shadcn@4.12.0 motion@12.42.2 animejs@4.5.0
# lucide-react@1.23.0 @base-ui/react@1.6.0
# class-variance-authority@0.7.1 clsx@2.1.1 tailwind-merge@3.6.0 tw-animate-css@1.4.0
```

## Architecture Notes

### AI SDK Usage Pattern (v6)

```typescript
// Server-side: Route Handler (app/api/chat/route.ts)
import { streamText, generateText, tool, Output } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

// Streaming chat with tool calling
export async function POST(req: Request) {
  const { messages } = await req.json();
  const result = streamText({
    model: google('gemini-2.0-flash'),
    system: 'You are DailyCity, a personal city copilot...',
    messages,
    tools: {
      queryCityData: tool({
        description: 'Query fused city data across domains',
        inputSchema: z.object({
          domain: z.enum(['transit', 'environment', 'healthcare', 'community', 'reports']),
          timeframe: z.enum(['today', 'week', 'month']),
        }),
        execute: async ({ domain, timeframe }) => {
          // Query SQLite for domain data
        },
      }),
    },
  });
  return result.toDataStreamResponse();
}
```

### Gemini Model Selection

Use `google('gemini-2.0-flash')` for the primary model. This maps to Google's free tier offering (1,500 requests/day). For higher-quality reasoning on cross-domain analysis, upgrade to `google('gemini-2.5-flash')` when available on free tier.

**Environment variable:** Set `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`. The `@ai-sdk/google` provider reads it automatically — no explicit `apiKey` config needed.

### Anomaly Detection Pattern

Use `simple-statistics` for lightweight statistical analysis on SQLite time-series data:

```typescript
import * as ss from 'simple-statistics';

function detectAnomalies(values: number[], threshold = 2): number[] {
  const mean = ss.mean(values);
  const stdDev = ss.standardDeviation(values);
  return values
    .map((v, i) => ({ value: v, index: i, zScore: (v - mean) / stdDev }))
    .filter(d => Math.abs(d.zScore) > threshold)
    .map(d => d.index);
}
```

For the intelligence engine, combine multiple methods:
- **Z-score** (simple-statistics): Detect outliers in transit delays, air quality spikes
- **Moving average** (simple-statistics): Smooth noisy data to reveal trends
- **LLM reasoning** (Gemini): Cross-domain pattern recognition that statistical methods miss — "transit delays + air quality spike + hospital ER uptick = likely event correlation"

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Vercel AI SDK v6 | AI SDK v7 | v7 when stable (wait 1-2 months). v7 has cleaner `Output.object()` API and `ToolLoopAgent` for agentic workflows. Current v6 is battle-tested. |
| Vercel AI SDK | LangChain.js | LangChain if you need pre-built chains, 700+ integrations, and don't mind 20x more abstraction. AI SDK is thinner, faster to debug, and designed for Next.js. |
| `@ai-sdk/google` | `@google/genai` (direct SDK) | Direct Google SDK only if bypassing AI SDK entirely. Loses streaming UI hooks, tool calling, and provider abstraction. |
| better-sqlite3 | sql.js (WASM SQLite) | sql.js if you need browser-side SQLite (e.g., static export). better-sqlite3 is 11x faster for Node.js server-side workloads. |
| better-sqlite3 | PostgreSQL / Supabase | Postgres if you need concurrent writes at scale. SQLite is perfect for single-server demo with simulated data. |
| simple-statistics | TensorFlow.js | TensorFlow.js for deep learning anomaly detection at scale. Overkill for z-score/IQR on simulated data — adds 800KB+ bundle. |
| Zod 4 | Zod 3 | Zod 3 if AI SDK v6 has any compatibility edge case (unlikely — Zod 4 maintains full v3 API surface). |
| Motion One | GSAP | GSAP if you need advanced timeline sequencing beyond Motion One's scope. Motion One covers 90% of animation needs at 1/10th the size. |
| date-fns | Day.js / Moment.js | date-fns if you want tree-shakeable imports and functional style. Day.js if you prefer chainable API. Never Moment.js (deprecated, mutable, 70KB). |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| LangChain / LangGraph | Massive abstraction debt. 700+ integrations you don't need. Debugging tool-call chains through LangChain's indirection is 10x harder than raw AI SDK. | Vercel AI SDK — `tool()` + `streamText` gives you the same capability with 1/10th the code. |
| Prisma ORM | Adds 500KB+ client, migration engine, and query builder overhead for a single-table analytics DB. SQLite with better-sqlite3 raw SQL is simpler, faster, and more transparent for time-series queries. | better-sqlite3 with raw SQL + prepared statements. |
| GSAP + Barba.js | Already decided against in ADR-0005. GSAP is 30KB vs Motion One's 3.5KB. Barba.js is unnecessary — Next.js App Router handles view transitions natively. | Motion One + Native Next.js transitions. |
| `ai/react` import path | In v6, `useChat` may be importable from `ai/react` but this path is deprecated in v7. Use `@ai-sdk/react` to future-proof. | `import { useChat } from '@ai-sdk/react'` |
| Real-time streaming data infra (Kafka, WebSocket servers) | Out of scope per PROJECT.md. Simulated/replayed data is the design constraint. | Deterministic SQLite seed script with 7-day simulated data (ADR-0006). |
| PostgreSQL / Supabase / PlanetScale | Requires external server or cloud dependency. Violates $0 budget and local-only constraints. | SQLite via better-sqlite3 — runs in-process, zero infra. |
| `node-sqlite3` (async) | 11.7x slower for single-row queries, 2.9x slower for bulk reads. Async API for serialized SQLite is anti-pattern — causes mutex thrashing. | better-sqlite3 |
| Heavy ML libraries (TensorFlow.js, Brain.js) | 800KB+ bundles for statistical methods achievable in 10 lines of simple-statistics. Anomaly detection on 7 days of simulated data doesn't need neural networks. | simple-statistics + LLM cross-domain reasoning. |
| `@google/generative-ai` (old SDK) | Superseded by `@google/genai`. The old SDK doesn't support Gemini 2.0+ features. | `@ai-sdk/google` (wraps current Google API) or `@google/genai` directly. |

## Stack Patterns by Variant

**If daily card generation (one-shot structured output):**
- Use `generateText` with `Output.object({ schema })` and Zod schema for the card format
- Model: `google('gemini-2.0-flash')`
- Because: Non-streaming structured output is simpler when you need a complete JSON card

**If conversational Q&A (streaming chat):**
- Use `streamText` with `tools` for cross-domain data access
- Client: `useChat` from `@ai-sdk/react`
- Because: Streaming provides real-time response feel; tools let the LLM query SQLite on-demand

**If anomaly detection (batch processing):**
- Use `simple-statistics` for statistical methods (z-score, IQR)
- Use LLM for cross-domain pattern reasoning
- Because: Statistical methods are deterministic and fast; LLM adds contextual reasoning

**If demo mode (synthetic event injection):**
- Use SQLite to preload 7-day seed data with embedded anomaly patterns
- Trigger Engine re-rank via Server Action that re-queries SQLite with adjusted time windows
- Because: Deterministic seed ensures reproducible demo; no external API dependencies

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `ai@6.x` | `@ai-sdk/google@4.x` | Provider interface is stable across AI SDK major versions |
| `ai@6.x` | `@ai-sdk/react@latest` | React hooks package tracks AI SDK version |
| `ai@6.x` | `zod@4.x` | Zod 4 maintains v3 API surface; AI SDK tool schemas work unchanged |
| `next@16.x` | `react@19.x` | Next.js 16 requires React 19 |
| `better-sqlite3@12.x` | Node.js 22+ | Prebuilt binaries available for Node LTS |
| `simple-statistics@7.x` | All environments | Zero dependencies, works in Node.js and browsers |

## Sources

- `/vercel/ai` (Context7) — AI SDK core API: generateText, streamText, tool calling, structured output, Google provider configuration
- `/websites/googleapis_github_io_js-genai` (Context7) — Gemini 2.0 Flash model ID, function calling, free tier details
- `/wiselibs/better-sqlite3` (Context7) — API reference: prepare, run, get, all, iterate, WAL pragma
- `/shadcn-ui/ui` (Context7) — CLI init, component installation, Next.js integration
- `/colinhacks/zod` (Context7) — v4 migration, import patterns, schema API
- npmjs.com — Verified latest versions: `ai@7.0.14` (latest), `ai@6.0.219` (ai-v6), `@ai-sdk/google@4.0.8`, `better-sqlite3@12.11.1`, `zod@4.4.3`, `simple-statistics@7.9.3`
- `.planning/PROJECT.md` — Existing tech constraints, ADR decisions, budget ($0), data domains
- `package.json` — Currently installed dependencies baseline

---
*Stack research for: DailyCity — AI-powered personal city briefing app*
*Researched: 2026-07-03*
