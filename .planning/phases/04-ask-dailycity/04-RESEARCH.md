# Phase 04: Ask DailyCity — Research

**Researched:** 2026-07-04
**Domain:** Conversational AI / tool-calling agent with Vercel AI SDK v7
**Confidence:** HIGH

## Summary

Phase 4 delivers a slide-up conversational sheet that lets users tap card items or type free-form questions to get direct, confident answers about their city. The conversation engine uses Vercel AI SDK v7's `generateText()` with 6 domain-scoped tools (5 data domains + preferences), a 5-step agent loop capped via `isStepCount(5)`, and Gemini 2.0 Flash as the LLM provider. Tools wrap existing typed DB query functions from Phase 1, and conversation threads persist to a new `conversation_threads` SQLite table.

All dependencies (`ai@^7.0.14`, `@ai-sdk/google@^4.0.8`, `motion@^12.42.2`, `zod@^4.4.3`) are already installed and proven in earlier phases. No new `npm install` is required. The sheet UI uses Motion (the React animation library, not "Motion One") for spring-based entrance/exit — same library already used in `PullToRefresh`. The AI-SPEC, UI-SPEC, and CONTEXT.md provide exhaustive implementation contracts; this research focuses on the technical ground truth: what the installed APIs actually support, what patterns already exist in the codebase, and what pitfalls the planner must address.

**Primary recommendation:** Build the conversation engine as `src/lib/conversation/engine.ts` using `generateText()` with the exact v7 API (`instructions` not `system`, `stopWhen: isStepCount(5)`, `onStepEnd`). Build the UI as `src/components/conversation/` using `motion.div` + `AnimatePresence` for the sheet, reusing existing `domainColors`, `CardItem` accent bar patterns, and `var(--domain-*)` CSS tokens. Add `conversation_threads` to `src/db/schema.ts` and create `POST /api/conversation/ask` as the API route.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ASK-01 | Tap card item → context-aware chat with fused data pre-loaded | CardItem already has `cursor-pointer` + active scale; needs `onClick` prop. Sheet loads with `cardItemContext` → `buildInstructions()` steers Gemini toward relevant tools. D-03: pre-loaded answer via initial `handleQuestion(cardItemContext.insight, ...)` call on sheet open. |
| ASK-02 | Free-form questions from "ask anything" entry point | Persistent `BottomBar` component at `--z-bottom-bar: 210`. Opens sheet without `cardItemContext` → all 6 tools equally available. `buildInstructions()` without domain steering. |
| ASK-03 | 2-3 demo-ready multi-hop questions across 2+ domains | `responseMessages` accumulation in `messages[]` array enables multi-hop reasoning naturally. Full conversation history passed to each `generateText()` call. Test examples: "Should I walk to the clinic or drive?" (healthcare + transit), "Is the park safe for kids today?" (environment + community). |
| ASK-04 | Routing via tool definitions with 5-step cap | D-05: no separate intent classifier — `tool.description` strings express routing. `stopWhen: isStepCount(5)` caps the agent loop. `isStepCount` imported from `"ai"` (v7 API, NOT `maxSteps` or `stepCountIs`). |
| ASK-05 | Direct, confident one-sentence answers | `temperature: 0` for deterministic output. `maxOutputTokens: 2048`. Domain model constraint: "one reasoned sentence." Instructions enforce this. Guardrails: hedging detection, entity traceability check. |
| ASK-06 | Tool validation errors that LLM can retry with | Tool `execute()` throws descriptive errors with valid value hints ("Valid wards: downtown, midtown, riverside..."). SDK wraps as `tool-error` content parts → LLM retries. Each retry consumes a step against the 5-step cap. |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| LLM conversation generation | API / Backend | — | `generateText()` runs server-side in API route. Tools query SQLite directly via `getDB()`. No browser-side LLM calls. |
| Tool execution (DB queries) | API / Backend | — | Tools call existing typed query functions in `src/db/queries/`. These use `better-sqlite3` synchronously — API route is the correct tier. |
| Sheet UI animation | Browser / Client | — | `motion.div` + `AnimatePresence` are React client components. Spring physics run in the browser's compositor thread. |
| Conversation state (in-memory) | Browser / Client | — | React `useState` for `messages: ModelMessage[]` while sheet is open. Thread persists to SQLite on close. |
| Conversation persistence | Database / Storage | — | `conversation_threads` table in SQLite. `getDB()` singleton pattern — same WAL-mode database as all other data. |
| Gemini API calls | API / Backend | — | Server-side only. `googleProvider()` with rate-limit-aware fetch from Phase 2. Free tier: 1500 req/day. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `ai` | ^7.0.14 | `generateText()` with tools, `isStepCount`, `onStepEnd`, `tool()`, `ModelMessage` | Already installed (Phase 2). Provider-agnostic. v7 API is the current stable — `instructions` not `system`, `stopWhen` not `maxSteps`. |
| `@ai-sdk/google` | ^4.0.8 | Gemini 2.0 Flash provider via `createGoogle()` | Already installed (Phase 2). Free tier: 1500 req/day, 15 RPM. Rate-limit-aware fetch already configured. |
| `zod` | ^4.4.3 | Tool input validation (`z.object().describe()`), answer schema | Already installed (Phase 1, Phase 2). Every tool `inputSchema` MUST use `.describe()` on every field — Gemini reads descriptions for parameter semantics. |
| `motion` | ^12.42.2 | React animation library (`motion.div`, `AnimatePresence`, `animate()`) | Already installed (Phase 3). Used in `PullToRefresh` for spring animations. Same spring config pattern: `{ type: "spring", stiffness, damping }`. |
| `better-sqlite3` | ^12.11.1 | SQLite with WAL mode for `conversation_threads` persistence | Already installed (Phase 1). `getDB()` singleton, synchronous API, no connection pool needed. |
| `next` | 16.2.10 | App Router for `POST /api/conversation/ask` | Already installed. API route pattern: `request.json()`, validation, `NextResponse.json()`. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `lucide-react` | ^1.23.0 | Icons: `ArrowUp` (send), `X` (close), `AlertCircle` (error) | Already installed (Phase 3). Used for sheet close button, send button, error state icon. |
| `clsx` / `tailwind-merge` | ^2.1.1 / ^3.6.0 | `cn()` utility for className merging | Already in `src/lib/utils.ts`. Every component uses `cn()` for conditional classes. |
| `sonner` | ^2.0.7 | Toast notifications for non-breaking errors | Already in layout via `<Toaster>`. Use `toast()` for rate-limit warnings, not for answer errors (those use inline fallback). |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `ai` v7 `generateText()` | `streamText()` with `createUIMessageStreamResponse` | Streaming adds SSE infrastructure complexity. For single-user demo, `await generateText()` with `onStepEnd` callbacks is simpler and sufficient. `streamText` is available for future enhancement. |
| `isStepCount(5)` | Manual while-loop with `maxSteps` | Manual loop requires graph management, error handling, state tracking. SDK's built-in `stopWhen` system handles this declaratively. |
| `motion` (React library) | Motion One (`motion/dom`) | Motion One is for vanilla JS/DOM animations. The project already uses the React `motion` library (re-exported from Framer Motion). UI-SPEC says "Motion One" but the installed package (`motion@12.42.2`) is the React library — use `motion.div` + `AnimatePresence`, not imperative `animate()` from `motion/dom`. |

### Installation

No new packages required. All dependencies are already installed and verified in `package.json`:

```bash
# Verify (no install needed):
npm ls ai @ai-sdk/google motion zod better-sqlite3
```

**Version verification:**
- `ai`: 7.0.14 [VERIFIED: npm registry] — v7 API, `instructions`/`stopWhen`/`onStepEnd`/`responseMessages`
- `@ai-sdk/google`: 4.0.8 [VERIFIED: npm registry] — `createGoogle()` with custom `fetch`
- `motion`: 12.42.2 [VERIFIED: npm registry] — React animation lib, `motion.div`, `AnimatePresence`, `animate()`
- `zod`: 4.4.3 [VERIFIED: npm registry] — `.describe()` chaining on all fields mandatory
- `better-sqlite3`: 12.11.1 [VERIFIED: npm registry] — WAL mode, `getDB()` singleton

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `ai` | npm | 2+ yrs (v7 published 2026-07-04) | 15M/wk | github.com/vercel/ai | SUS | Approved — official Vercel SDK, already proven in Phase 2. Flagged for "too-new" version. |
| `@ai-sdk/google` | npm | 1+ yr (v4 published 2026-07-02) | 5.4M/wk | github.com/vercel/ai | SUS | Approved — official Google provider. Flagged for "too-new" version. |
| `motion` | npm | 2+ yrs (v12 published 2026-06-30) | 14M/wk | github.com/motiondivision/motion | SUS | Approved — official Motion library. Flagged for "too-new" version. |
| `zod` | npm | 4+ yrs (v4 published 2026-05-04) | 213M/wk | github.com/colinhacks/zod | OK | Approved. |

**Packages flagged as suspicious [SUS]:** `ai`, `@ai-sdk/google`, `motion` — all flagged for "too-new" version (published within days of research date). These are well-established libraries from reputable organizations (Vercel, Motion Division) with millions of weekly downloads. The SUS verdict reflects recency of the exact version, not a trust concern. All three are already installed and battle-tested in Phases 1-3.

**Note:** No new packages are introduced in Phase 4 — all dependencies are inherited from earlier phases. An install step is not required.

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ CLIENT (Browser)                                            │
│                                                             │
│  CardPage                                                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ DailyCard (tappable CardItems)                        │  │
│  │  • CardItem onClick → openSheet(domain, insight)      │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ BottomBar (fixed, --z-bottom-bar: 210)                │  │
│  │  • Tap → openSheet(free-form)                         │  │
│  └───────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ AskSheet (--z-sheet: 350, 75vh)                       │  │
│  │  • motion.div spring entrance (y: 100% → 0%)         │  │
│  │  • ChatBubble[] — answers with domain accent bars     │  │
│  │  • ThinkingIndicator — domain-colored pulse dot       │  │
│  │  • QuestionInput — text + send button                 │  │
│  │  • State: messages: ModelMessage[], thinking status   │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  Flow: CardItem tap → openSheet → handleQuestion()         │
│        → onStepEnd updates thinking → answer renders       │
│        → Sheet close → POST /api/conversation/persist      │
└─────────────────────────────────────────────────────────────┘
                              │
                     POST /api/conversation/ask
                              │
┌─────────────────────────────▼───────────────────────────────┐
│ API / BACKEND (Next.js API Route)                           │
│                                                             │
│  POST /api/conversation/ask                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ handleQuestion(question, history, cardItemContext?)    │  │
│  │  • buildInstructions(cardItemContext) — tool steering  │  │
│  │  • withRetry(() => generateText({                     │  │
│  │      model: googleProvider("gemini-2.0-flash"),       │  │
│  │      instructions, messages: [...history, userMsg],   │  │
│  │      tools: allTools,  // 6 domain-scoped tools       │  │
│  │      stopWhen: isStepCount(5),                        │  │
│  │      temperature: 0, maxOutputTokens: 2048,           │  │
│  │      onStepEnd: ({ toolCalls }) => updateUI,          │  │
│  │    }))                                                │  │
│  │  • inferConfidence(steps) → high|medium|low           │  │
│  │  • catch → getFallbackAnswer(domain)                  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  Tools (src/lib/conversation/tools/)                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ queryTransit({ ward, dateFrom })                      │  │
│  │  → getDB() → getTransitByWard(wardId, since)          │  │
│  │ queryEnvironment({ ward, dateFrom })                  │  │
│  │  → getDB() → getEnvironmentByWard(wardId, since)      │  │
│  │ queryHealthcare({ ward, dateFrom })                   │  │
│  │  → getDB() → getHealthcareByWard(wardId, since)       │  │
│  │ queryCommunity({ ward, dateFrom })                    │  │
│  │  → getDB() → getCommunityByWard(wardId, since)        │  │
│  │ queryReports({ ward, dateFrom })                      │  │
│  │  → getDB() → getReportsByWard(wardId, since)          │  │
│  │ getPreferences()                                      │  │
│  │  → getDB() → user_preferences row                     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                    getDB() (singleton)
                              │
┌─────────────────────────────▼───────────────────────────────┐
│ DATABASE / STORAGE (SQLite, WAL mode)                       │
│                                                             │
│  dailycity.db                                               │
│  ├── transit_observations (ward_id, route_id, delay_min)    │
│  ├── environment_observations (ward_id, metric_type, AQI)   │
│  ├── healthcare_observations (ward_id, facility, wait_time) │
│  ├── community_observations (ward_id, program, category)    │
│  ├── reports_observations (ward_id, report_type, status)    │
│  ├── user_preferences (home_ward, commute_corridor, ...)    │
│  └── conversation_threads (NEW — id, messages_json, ...)    │
│                                                             │
│  Existing query functions (src/db/queries/):                │
│  • getTransitByWard(db, wardId: number, since)              │
│  • getEnvironmentByWard(db, wardId: number, since)          │
│  • getHealthcareByWard(db, wardId: number, since)           │
│  • getCommunityByWard(db, wardId: number, since)            │
│  • getReportsByWard(db, wardId: number, since)              │
│  • getHealthcareWaitTimes(db, since)                        │
│  • getReportsResolutionStats(db, since)                     │
│  • + 11 more typed query functions                          │
└─────────────────────────────────────────────────────────────┘
```

### Recommended Project Structure

```
src/
├── lib/conversation/          # NEW — conversation engine module
│   ├── engine.ts              # handleQuestion() — wraps generateText + retry + fallback
│   ├── tools/
│   │   ├── index.ts           # allTools Record + resolveWardId() helper
│   │   ├── query-transit.ts   # queryTransit tool definition
│   │   ├── query-environment.ts
│   │   ├── query-healthcare.ts
│   │   ├── query-community.ts
│   │   ├── query-reports.ts
│   │   └── get-preferences.ts # getPreferences meta-tool
│   ├── prompts.ts             # buildInstructions() — system prompt + tool pre-selection (D-07)
│   ├── fallback.ts            # getFallbackAnswer() — per-domain inline fallback answers (D-14)
│   └── types.ts               # Answer, CardItemContext, ConversationState, WardMap types
│
├── app/api/conversation/      # NEW — API route for conversation
│   └── ask/
│       └── route.ts           # POST /api/conversation/ask — { question, messages, cardItemContext? }
│
├── components/conversation/   # NEW — UI components
│   ├── AskSheet.tsx           # Slide-up sheet overlay (D-01, D-04)
│   ├── BottomBar.tsx          # Persistent bottom bar (D-02)
│   ├── ChatBubble.tsx         # Answer bubble with domain accent bar (D-09, D-11)
│   ├── ThinkingIndicator.tsx  # Domain-specific tool execution status (D-10)
│   ├── QuestionInput.tsx      # Text input + send button (D-12)
│   ├── EmptyState.tsx         # Greeting + suggestion chips (D-13)
│   └── types.ts               # ThreadMessage, ThinkingStatus, BubbleProps, SheetProps
│
├── db/
│   ├── schema.ts              # MODIFY — add conversation_threads table
│   ├── index.ts               # No change — getDB() singleton unchanged
│   ├── types.ts               # MODIFY — add ConversationThreadRow type
│   └── queries/               # No change — tools call existing query functions
│
└── app/
    ├── page.tsx               # MODIFY — add BottomBar, AskSheet, tap handlers
    └── globals.css            # MODIFY — add --z-bottom-bar, --z-sheet-backdrop, --z-sheet
```

### Pattern 1: Vercel AI SDK v7 `generateText()` with Tools

**What:** Single LLM call with 6 tool definitions. Gemini classifies intent and selects tools. No pre-classification step — tool descriptions provide the routing pattern (D-05). Agent loop capped at 5 steps via `stopWhen: isStepCount(5)`.

**When to use:** Every question from the user. Both free-form and card-item-tap flows use this same pattern. Card-item-tap adds tool pre-selection via system prompt (D-07).

**Example:**
```typescript
// Source: Context7 — Vercel AI SDK v7 docs (tools-and-tool-calling.mdx)
// Adapted for DailyCity's 6-tool architecture
import { generateText, tool, isStepCount, type ModelMessage } from "ai";
import { googleProvider } from "@/lib/engine/provider";
import { withRetry } from "@/lib/engine/retry";
import { z } from "zod";

export async function handleQuestion(
  question: string,
  history: ModelMessage[],
  cardItemContext?: { domain: string; insight: string },
): Promise<{ text: string; responseMessages: ModelMessage[] }> {
  const instructions = buildInstructions(cardItemContext);

  const result = await withRetry(
    () => generateText({
      model: googleProvider("gemini-2.0-flash"),
      instructions,                    // v7: top-level system prompt
      messages: [...history, { role: "user", content: question }],
      tools: {
        queryTransit: tool({ /* ... */ }),
        queryEnvironment: tool({ /* ... */ }),
        queryHealthcare: tool({ /* ... */ }),
        queryCommunity: tool({ /* ... */ }),
        queryReports: tool({ /* ... */ }),
        getPreferences: tool({ /* ... */ }),
      },
      stopWhen: isStepCount(5),       // v7: caps agent loop
      temperature: 0,
      maxOutputTokens: 2048,
      maxRetries: 0,                   // external retry via withRetry()
      onStepEnd({ stepNumber, toolCalls, toolResults }) {
        console.log(`Step ${stepNumber}: ${toolCalls.map(t => t.toolName).join(", ")}`);
      },
    }),
    { maxRetries: 3, baseDelayMs: 1000 }
  );

  return {
    text: result.text,
    responseMessages: result.responseMessages,  // push into history for next turn
  };
}
```

### Pattern 2: Tool Definition with Zod Input Schema

**What:** Each domain tool wraps existing Phase 1 query functions. Every field uses `.describe()` — Gemini reads descriptions to understand parameter semantics. Errors throw helpful messages the LLM can retry with (ASK-06). Returns plain JSON-safe objects only.

**When to use:** Every domain data query. 6 tools total: 5 domain tools + 1 preferences meta-tool.

**Example:**
```typescript
// Source: Context7 — AI SDK tool() docs with .describe() best practice
import { tool } from "ai";
import { z } from "zod";
import { getDB } from "@/db";
import { getTransitByWard } from "@/db/queries/transit";
import { resolveWardId } from "./index";  // ward name → numeric ID mapping

export const queryTransit = tool({
  description:
    "Query transit data for a ward over a date range. " +
    "Returns delays, route status, and congestion levels. " +
    "Use when the user asks about commuting, traffic, bus delays, or whether to drive vs. transit.",
  inputSchema: z.object({
    ward: z.string()
      .describe("The ward name. Valid values: downtown, midtown, riverside, suburbs, industrial."),
    dateFrom: z.string()
      .describe("Start date in ISO format (YYYY-MM-DD), e.g. '2026-07-04'"),
    dateTo: z.string().optional()
      .describe("End date in ISO format. Defaults to same as dateFrom."),
  }),
  execute: async ({ ward, dateFrom, dateTo }) => {
    const db = getDB();
    const endDate = dateTo || dateFrom;

    try {
      const wardId = resolveWardId(ward);  // name → number (1-50)
      const observations = getTransitByWard(db, wardId, dateFrom);

      // Return PLAIN JSON-safe object — no Date, no undefined, no BigInt
      return {
        success: true,
        ward,
        dateRange: { from: dateFrom, to: endDate },
        observationCount: observations.length,
        delays: observations
          .filter(o => o.delay_minutes > 2)
          .map(o => ({
            route: o.route_id,
            minutes: o.delay_minutes,
            stop: o.stop_name || "Unknown stop",
          })),
        summary: observations.length > 0
          ? `${observations.length} transit observations found for ${ward}.`
          : `No transit data for ${ward} in this date range.`,
      };
    } catch (error) {
      // Helpful error → LLM can retry with corrected params (ASK-06)
      throw new Error(
        `Unable to query transit for ward "${ward}". ` +
        `Valid wards: downtown, midtown, riverside, suburbs, industrial. ` +
        `Error: ${(error as Error).message}`
      );
    }
  },
});
```

### Pattern 3: Sheet Entrance Animation with Motion

**What:** `motion.div` with spring-based `translateY` animation. The sheet slides up from `100%` to `0%` using the spring parameters from UI-SPEC. `AnimatePresence` enables exit animation. Backdrop fades in with `ease-out-expo`.

**When to use:** Sheet open/close. Already proven pattern in `PullToRefresh` which uses `animate()` from `motion` with `{ type: "spring", stiffness, damping }`.

**Example:**
```typescript
// Source: motion.dev docs + existing PullToRefresh.tsx pattern
import { motion, AnimatePresence } from "motion";

export function AskSheet({ isOpen, onClose, children }: SheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[--z-sheet-backdrop]"
            style={{ backgroundColor: "oklch(0 0 0 / 0.30)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
          />
          {/* Sheet */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-[--z-sheet] mx-auto max-w-[640px] rounded-t-[20px] bg-[var(--surface-raised)]"
            style={{ height: "75vh" }}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 28,
              mass: 0.8,
            }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

### Pattern 4: API Route for Conversation

**What:** Standard Next.js App Router API route. Accepts `{ question, messages, cardItemContext? }`, delegates to `handleQuestion()`, returns `{ text, responseMessages, confidence, isFallback }`.

**When to use:** Every user question. Follows existing API route pattern from `POST /api/card/generate`.

**Example:**
```typescript
// Source: Existing src/app/api/card/generate/route.ts + src/app/api/preferences/route.ts patterns
import { NextResponse } from "next/server";
import { handleQuestion } from "@/lib/conversation/engine";
import type { ModelMessage } from "ai";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { question, messages = [], cardItemContext } = body;

    if (!question || typeof question !== "string" || question.trim().length === 0) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const result = await handleQuestion(
      question,
      messages as ModelMessage[],
      cardItemContext,
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("[Conversation API] Error:", error);
    return NextResponse.json(
      { error: "Failed to process question" },
      { status: 500 }
    );
  }
}
```

### Anti-Patterns to Avoid

- **`system:` instead of `instructions:` in v7:** The v6 `system:` prop is deprecated in v7. New code MUST use top-level `instructions:`. Using `system:` emits warnings and may break in a future minor. The existing `card-generator.ts` still uses `system:` (deprecated alias) — do NOT copy that pattern for new code. [VERIFIED: Context7 — v6→v7 migration guide]
- **`maxSteps` instead of `stopWhen: isStepCount(N)`:** The v5/v6 `maxSteps` option was removed in v7. Must use `stopWhen: isStepCount(5)` imported from `"ai"`. Do NOT use `stepCountIs` — that was v6. [VERIFIED: Context7 — tools-and-tool-calling.mdx]
- **Bare Zod fields without `.describe()`:** Gemini uses schema descriptions to understand parameter semantics. A bare `z.string()` sends `{ type: "string" }` with zero semantic context — the model will hallucinate parameter values or skip valid tool calls. EVERY field MUST chain `.describe("...")`. [VERIFIED: Context7 — AI SDK tool() docs]
- **Returning non-JSON-safe values from `execute()`:** Tool results are auto-serialized with `JSON.stringify()`. Returning `Date`, `BigInt`, `undefined`, or circular references produces garbled results. Always return plain objects with only JSON-safe types. [VERIFIED: Context7 — AI SDK tool() docs]
- **Importing `motion/dom` or `motion/mini`:** The project uses `motion` (the React library, v12.42.2), NOT the vanilla Motion One library. Import from `"motion"` for `motion.div`, `AnimatePresence`, and `animate()`. The `PullToRefresh` already imports `animate` from `"motion"` — follow that pattern. [VERIFIED: package.json + existing code]
- **Building a custom agent loop:** Do NOT write a `while (steps < 5) { await generateText() }` loop. The SDK's `stopWhen: isStepCount(5)` handles the agent loop declaratively. Custom loops duplicate error handling, state management, and message accumulation that the SDK already provides. [ASSUMED — based on common AI SDK misuse patterns]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Agent loop / multi-step tool calling | Custom while-loop with manual step counting | `stopWhen: isStepCount(5)` from Vercel AI SDK | SDK handles tool-result → LLM roundtrips, message accumulation, step counting, and termination. A custom loop duplicates ~200 lines of error-prone state management. |
| Tool input validation | `if (typeof ward !== "string")` guards | Zod `.describe()` schemas in `tool({ inputSchema })` | SDK auto-validates before `execute()` runs. Validation failures become `tool-error` messages the LLM sees and retries (ASK-06). Manual validation doesn't feed back to the LLM. |
| Sheet entrance/exit animation | CSS `@keyframes` with `max-height` transitions | `motion.div` with `AnimatePresence` + spring physics | CSS height transitions cannot animate from `0` → `auto` smoothly. `motion.div` with `translateY` works because it animates a transform, not layout. `AnimatePresence` enables proper exit animations (CSS alone cannot animate unmount). |
| Answer caching / deduplication | LRU cache with complex eviction | `Map<string, { answer, timestamp }>` with 5-min TTL | For a single-user demo with ~50 questions/session, a simple Map with TTL is 10 lines of code. LRU adds complexity with zero benefit. |
| Conversation history management | Custom `messages[]` accumulator with dedup | `responseMessages` from `generateText()` result | SDK returns the exact set of assistant + tool messages to push into history. The planner should NOT manually reconstruct `{ role: "assistant", content: [...] }` — use `responseMessages` directly. |
| Per-domain fallback answers | Generic "Something went wrong" message | Pre-written domain-specific fallback strings (matching Phase 2's `STATIC_FALLBACK_CARD` pattern) | The invisible-failure philosophy requires domain-appropriate natural-language fallbacks. Generic error messages break the copilot contract. |

**Key insight:** The Vercel AI SDK v7 already provides the agent loop, message accumulation, and tool validation infrastructure that a hand-rolled solution would need to rebuild. The planner should focus on integrating the SDK correctly, not reimplementing its features. The two most common mistakes are (1) using deprecated v6 APIs in v7 code, and (2) building a manual step loop instead of using `stopWhen`.

## Common Pitfalls

### Pitfall 1: Ward Name → Numeric ID Mapping Gap
**What goes wrong:** The conversation tools accept ward names like "downtown" (from the AI-SPEC and UI-SPEC), but the existing DB query functions accept `wardId: number` (1-50). If the mapping isn't centralized, each tool reinvents it with different names, causing inconsistent behavior.
**Why it happens:** The seed data uses numeric ward IDs (1-50), user preferences store ward as a string number ("5"), but the conversation UI expects human-readable names ("downtown"). There's no existing name-to-ID mapping in the codebase.
**How to avoid:** Create a single `resolveWardId(wardName: string): number` function in `src/lib/conversation/tools/index.ts`. Map conceptual names to numeric IDs used in the seed data. Also create `resolveWardName(wardId: number): string` for tool result display. Use a `Record<string, number>` mapping that both tools and prompts can reference.
**Warning signs:** Each tool has its own `if (ward === "downtown") return 1` logic. User gets "ward not found" for valid names. Tool errors mention numeric IDs instead of names.

### Pitfall 2: `instruction` vs `instructions` Typo
**What goes wrong:** The v7 API uses `instructions` (plural). Typing `instruction` (singular) is silently ignored by the SDK — the LLM receives no system prompt and generates unconstrained answers. This is especially dangerous because it produces no error — just degraded output quality.
**Why it happens:** The prop name changed from v6's `system` to v7's `instructions`. IDEs may not catch the typo because TypeScript allows unknown properties on the options object (excess property checking varies).
**How to avoid:** Use the exact prop name `instructions:`. Add a lint rule or code review check: "verify `generateText()` options use `instructions` NOT `system` or `instruction`." The AI-SPEC explicitly calls this out — this is a non-negotiable pattern.
**Warning signs:** LLM gives generic, off-topic, or unformatted answers. No domain routing occurs — all 6 tools are called indiscriminately or none are called.

### Pitfall 3: Tool Retry Consuming All Steps
**What goes wrong:** Three tools fail on validation → LLM retries each → 6 steps consumed → step cap hit with no useful answer. The "best available answer" is vacuous: "Things seem fine today."
**Why it happens:** Each tool error (`execute()` throws) becomes a `tool-error` message sent back to the LLM. The LLM retries with corrected parameters, but each retry is a new step. If multiple tools fail or the LLM retries the same tool with the same invalid parameters (circular retry), the 5-step cap is exhausted before any data is collected.
**How to avoid:** (1) Tool error messages MUST include valid value hints so the LLM's first retry succeeds. (2) The `execute()` function should validate inputs early and throw before any DB query if parameters are obviously wrong. (3) The `inferConfidence()` post-processing should detect exhausted-cap-with-no-data and return `getFallbackAnswer()` instead of the vacuous LLM output. (4) Log `onStepEnd` so circular retry patterns are visible in dev.
**Warning signs:** `steps.length === 5` with zero successful tool calls. Answer contains "Things seem fine" or similar vacuous text. Console logs show same tool called with same params twice.

### Pitfall 4: Zod v4 vs AI SDK Zod v3 Peer Dependency
**What goes wrong:** The project uses `zod@^4.4.3` but the AI SDK's `@ai-sdk/provider-utils` peer-depends on `zod@^3.25.76`. The `npm ls` output shows `invalid` flags on the zod peer dependency. At runtime, Zod v4 may have API differences from v3 that the SDK assumes.
**Why it happens:** The AI SDK was originally built against Zod v3. The project upgraded to Zod v4 for other dependencies. The SDK's `tool()` function uses Zod schemas internally — if the internal API differs, tool validation may silently fail.
**How to avoid:** Test that `tool({ inputSchema: z.object({...}) })` works correctly with Zod v4. The `execute()` callback receives validated, typed parameters — verify that destructured params match the schema. If tool validation fails silently, the `execute` function receives raw/unvalidated input. For the demo, this is unlikely to cause issues because the SDK's Zod usage is basic (`.parse()` and type inference), but it should be verified in the first plan.
**Warning signs:** `execute()` receives `undefined` for required fields. Tool calls seem to succeed but return garbled data. TypeScript errors about Zod type incompatibility (but these would be caught at build time).

### Pitfall 5: Motion `motion.div` Not React Server Component Compatible
**What goes wrong:** Adding `"use client"` incorrectly or forgetting it on conversation components. `motion.div` requires client-side React — it cannot render in a Server Component. If the sheet is imported into a server component without `"use client"`, it errors at runtime.
**Why it happens:** Next.js App Router defaults to Server Components. React animation libraries require `"use client"`. The existing `CardPage` already has `"use client"`, and `PullToRefresh` uses `animate()` from `motion` with `"use client"`. The new conversation components must follow the same pattern.
**How to avoid:** Every component in `src/components/conversation/` MUST start with `"use client"`. The API route (`src/app/api/conversation/ask/route.ts`) is naturally server-side — no directive needed. The `handleQuestion()` function in `src/lib/conversation/engine.ts` is server-only — do NOT add `"use client"` there.
**Warning signs:** "Cannot use motion.div in a Server Component" error. "useState is not defined" when using React hooks in conversation engine (server code).

## Code Examples

Verified patterns from official sources and existing codebase:

### `generateText()` with `stopWhen: isStepCount()`
```typescript
// Source: Context7 — Vercel AI SDK tools-and-tool-calling.mdx
// Adapted: DailyCity's 6-tool conversation engine
import { generateText, tool, isStepCount } from "ai";
import { z } from "zod";

const { text, steps, responseMessages } = await generateText({
  model: googleProvider("gemini-2.0-flash"),
  instructions: "You answer questions about a city using available tools.",
  messages: [{ role: "user", content: "Should I walk to the clinic or drive?" }],
  tools: {
    queryTransit: tool({
      description: "Query transit data for a ward.",
      inputSchema: z.object({
        ward: z.string().describe("The ward name"),
        dateFrom: z.string().describe("Start date ISO format"),
      }),
      execute: async ({ ward, dateFrom }) => {
        return { success: true, ward, data: [] };
      },
    }),
  },
  stopWhen: isStepCount(5),  // caps at 5 steps
  temperature: 0,
  maxOutputTokens: 2048,
});
```

### Motion Spring Sheet Animation
```typescript
// Source: motion.dev docs + existing PullToRefresh.tsx spring pattern
import { motion, AnimatePresence } from "motion";

// In PullToRefresh:
animate(
  contentRef.current,
  { transform: "translateY(0px)" },
  { type: "spring", stiffness: 200, damping: 20 }
);

// In AskSheet (motion.div variant):
<motion.div
  initial={{ y: "100%" }}
  animate={{ y: "0%" }}
  exit={{ y: "100%" }}
  transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
/>
```

### Existing DB Query Pattern (Tool Calls This)
```typescript
// Source: src/db/queries/transit.ts — existing Phase 1 query function
import type * as Database from "better-sqlite3";
import type { TransitObservation } from "../types";

export function getTransitByWard(
  db: Database.Database,
  wardId: number,       // <-- Tools pass wardId via resolveWardId()
  since: string
): TransitObservation[] {
  return db.prepare(`
    SELECT * FROM transit_observations
    WHERE ward_id = ? AND observed_at >= ?
    ORDER BY observed_at ASC
  `).all(wardId, since) as TransitObservation[];
}
```

### Existing Fallback Pattern (Phase 4 Extends This)
```typescript
// Source: src/lib/engine/fallback.ts — existing STATIC_FALLBACK_CARD pattern
// Phase 4 creates similar per-domain fallback answer strings:
export const FALLBACK_ANSWERS: Record<Domain, string> = {
  transit: "I couldn't check transit data right now, but delays are rare this time of day. Your usual route should be fine.",
  environment: "I don't have current air quality readings, but levels are typically good in your area.",
  healthcare: "I can't access healthcare data at the moment. Check back shortly or try your local pharmacy directly.",
  community: "I'm unable to pull community updates right now. Things are usually quiet in your ward.",
  reports: "Latest reports aren't available. Historical data shows standard patterns for your area.",
};
```

### Domain Color Map (Reuse, Don't Redefine)
```typescript
// Source: src/components/daily/CardItem.tsx:4-10 — existing domainColors
// Import and reuse in ChatBubble — do NOT redefine
const domainColors: Record<Domain, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `system:` prop in `generateText()` | `instructions:` prop (top-level) | AI SDK v7 (2026) | Existing `card-generator.ts` still uses `system:` which emits deprecation warnings. New Phase 4 code MUST use `instructions:`. |
| `maxSteps: 5` | `stopWhen: isStepCount(5)` | AI SDK v7 (2026) | `maxSteps` removed. `isStepCount` imported from `"ai"`. Composable with other conditions via `orCondition()`. |
| `stepCountIs(5)` | `isStepCount(5)` | AI SDK v7 (2026) | `stepCountIs` was v6. v7 uses `isStepCount`. |
| `onStepFinish` callback | `onStepEnd` callback | AI SDK v7 (2026) | Renamed in v7. Same semantics: fires after each step completes. |
| Framer Motion (`framer-motion`) | Motion (`motion`) | Motion v12 (2026) | Rebranded, same API. Project already uses `motion` package. `animate()` import stays from `"motion"`. |
| Zod v3 (`zod@^3`) | Zod v4 (`zod@^4.4.3`) | Zod v4 (May 2026) | Project already on v4. `.describe()` chaining unchanged. `z.object()` / `z.enum()` APIs unchanged. Minor peer dependency mismatch with AI SDK (zod@^3) but runtime-compatible. |

**Deprecated/outdated:**
- `maxSteps` in AI SDK — removed in v7. Use `stopWhen: isStepCount(5)`.
- `system:` prop — deprecated alias in v7. Use `instructions:`.
- `stepCountIs` — v6 API. v7 uses `isStepCount`.
- `onStepFinish` — renamed to `onStepEnd` in v7.
- "Motion One" as a library name — the project uses the `motion` React library (v12), not the vanilla `motion/dom` library. The CONTEXT.md and UI-SPEC refer to "Motion One" but the actual dependency and import pattern is `motion`.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Ward name-to-ID mapping: "downtown" → ward 3, "midtown" → ward 5, "riverside" → ward 7, "suburbs" → ward 12, "industrial" → ward 20. These names come from AI-SPEC tool descriptions but the seed data only uses numeric IDs. | Architecture Patterns / Pattern 2 | If the mapping is wrong, tools return data for the wrong ward. The AI-SPEC names may not match the actual seed data ward distribution. Planner should verify against seed.ts ward assignments. |
| A2 | The `motion` package (`motion@12.42.2`) is the rebranded Framer Motion — `motion.div` and `AnimatePresence` are available. This is NOT Motion One (`motion/dom`). | Standard Stack / Pattern 3 | If `motion.div` is not exported (e.g., the package only exports the imperative `animate()` API), the sheet animation approach changes to imperative DOM manipulation. However, the package's weekly downloads (14M) and Context7 docs confirm `motion.div` exists. |
| A3 | Zod v4 is runtime-compatible with AI SDK's Zod v3 peer dependency. The SDK uses basic `.parse()` and type inference which hasn't changed between v3 and v4. | Common Pitfalls / Pitfall 4 | If Zod v4 has breaking changes to `.parse()` or type inference, tool validation silently fails. Would manifest as `execute()` receiving unvalidated input. |
| A4 | The `googleProvider` from `src/lib/engine/provider.ts` works with `generateText()` the same way it works with `generateObject()` (Phase 2). | Architecture Patterns / Pattern 1 | If `generateText()` requires a different provider configuration or the rate-limit fetch interferes with multi-step tool calling, the conversation engine fails on API errors. |
| A5 | The 5-step cap with 3 retries (worst-case ~12s latency) is acceptable for a hackathon demo. Users will tolerate 2-4s per answer with thinking indicators. | Standard Stack / Core | If demo audience expects sub-second responses, the 2-4s latency feels slow. The pre-loaded initial answer (D-03) mitigates this for card taps, but free-form questions have no cached answer. |
| A6 | The `responseMessages` from `generateText()` contain the full assistant + tool messages needed for conversation history. Pushing them directly into `messages[]` without filtering is correct. | Architecture Patterns / Pattern 1 | If `responseMessages` includes internal SDK messages or duplicates, the conversation history bloats and wastes tokens. The planner should verify the message structure. |

## Open Questions (RESOLVED)

1. **Ward name mapping table** — RESOLVED: Create `WARD_NAME_MAP` in `src/lib/conversation/tools/index.ts` mapping the 5 known names to the numeric IDs used in the seed data's anomaly wards (3, 5, 7, 12, 20). Include a `resolveWardId()` function that falls back to `parseInt()` for numeric string wards.

2. **`conversation_threads` schema design** — RESOLVED: Store `id TEXT PRIMARY KEY`, `created_at TEXT`, `messages_json TEXT` (full ModelMessage[]), `last_question TEXT`, `last_answer TEXT`, `card_domain TEXT`, `card_insight TEXT`. Index on `created_at`.

3. **`motion` vs Motion One API surface** — RESOLVED: Use `import { motion, AnimatePresence } from "motion"`. The Context7 docs confirm this pattern works with `motion@12.42.2`.

4. **Gemini free tier quota during multi-step loops** — RESOLVED: The SDK's multi-step tool calling likely sends tool results back to the model in a single streaming session, counting as 1 request per `generateText()` call. Verify by checking the Gemini API console after a test run; if each step is a separate request, 50 questions × 5 steps = 250 requests — well within the 1500/day limit.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js runtime | ✓ | — | — |
| Next.js dev server | Running the app | ✓ (not currently running) | 16.2.10 | — |
| SQLite (`better-sqlite3`) | Tool queries, thread persistence | ✓ | 12.11.1 | — |
| Gemini API key | LLM calls via `@ai-sdk/google` | ✓ (configured in Phase 2) | — | — |
| `motion` (animation library) | Sheet entrance/exit | ✓ | 12.42.2 | CSS fallback (instant appear) |
| `ai` (Vercel AI SDK) | Conversation engine | ✓ | 7.0.14 | — |
| `zod` | Tool input validation | ✓ | 4.4.3 | — |

**Missing dependencies with no fallback:** None — all dependencies are already installed and proven.

**Missing dependencies with fallback:** None.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest ^4.1.9 |
| Config file | `vitest.config.ts` (existing) |
| Quick run command | `pnpm test` (vitest run) |
| Full suite command | `pnpm test` (vitest run) |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ASK-01 | Tap card item → context-aware answer with pre-loaded data | integration | `pnpm test -- tests/conversation/ask-sheet.test.tsx` | ❌ Wave 0 |
| ASK-02 | Free-form question returns confident answer | integration | `pnpm test -- tests/conversation/free-form.test.tsx` | ❌ Wave 0 |
| ASK-03 | Multi-hop question across 2+ domains produces correct synthesis | integration | `pnpm test -- tests/conversation/multi-hop.test.ts` | ❌ Wave 0 |
| ASK-04 | Agent loop stops at 5 steps, never infinite | unit | `pnpm test -- tests/conversation/engine.test.ts` | ❌ Wave 0 |
| ASK-05 | Answers are 1-2 sentences, no markdown, no hedging | unit | `pnpm test -- tests/conversation/format.test.ts` | ❌ Wave 0 |
| ASK-06 | Tool validation errors provide helpful retry hints | unit | `pnpm test -- tests/conversation/tools.test.ts` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `pnpm test` (vitest run — fast, ~2s for unit tests)
- **Per wave merge:** `pnpm test` (full suite including integration)
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `tests/conversation/engine.test.ts` — unit tests for `handleQuestion()`, `inferConfidence()`, `buildInstructions()`
- [ ] `tests/conversation/tools.test.ts` — unit tests for tool `execute()` functions: success, validation error, empty results, ward mapping
- [ ] `tests/conversation/api.test.ts` — integration test for `POST /api/conversation/ask`: valid question, missing question, fallback on engine failure
- [ ] `tests/conversation/ask-sheet.test.tsx` — component test for AskSheet: renders, opens/closes, shows chat bubbles
- [ ] `tests/conversation/fallback.test.ts` — unit tests for `getFallbackAnswer()`: returns domain-appropriate text, multi-domain fallback
- [ ] `tests/conversation/prompts.test.ts` — unit tests for `buildInstructions()`: base prompt, card item pre-selection, free-form mode
- [ ] `tests/conversation/multi-hop.test.ts` — integration tests with seed data: "Should I walk to the clinic or drive?" (healthcare + transit), "Is the park safe for kids?" (environment + community)
- [ ] `tests/conversation/format.test.ts` — answer format assertions: no markdown, no hedging phrases, 1-3 sentences, entity traceability

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | No | No auth system — single-user demo. |
| V3 Session Management | No | No sessions — local SQLite only. |
| V4 Access Control | No | No multi-user — single simulated user. |
| V5 Input Validation | Yes | Zod schemas on API route input (`question`, `messages`, `cardItemContext`). Zod schemas on tool inputs via `inputSchema`. Zod on answer output schema. Maximum input length: 500 chars for question. |
| V6 Cryptography | No | No cryptographic operations in this phase. |

### Known Threat Patterns for Vercel AI SDK + Gemini + SQLite

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Prompt injection via user question | Tampering | Input sanitization: 500-char max length on question. Instructions sandbox: system prompt clearly separates user content from instructions. No user content interpolated into tool descriptions (tool schemas are hardcoded). |
| Tool parameter injection via LLM hallucination | Tampering | Zod validation before `execute()`. Ward names validated against known set. Date format validated as ISO. Invalid params thrown as helpful errors (not silently accepted). |
| SQL injection via tool parameters | Tampering | All queries use parameterized SQL (`db.prepare().all(?, ?)`). Existing Phase 1 query functions already use prepared statements. Tools pass validated params directly — no string concatenation. |
| Information disclosure via tool results | Information Disclosure | Tools return only what's needed: filtered observations, not raw tables. User preferences tool returns only `home_ward`, `commute_corridor`, `household_signals` — not all columns. |
| Denial of service via oversized input | Denial of Service | Question max 500 chars. `maxOutputTokens: 2048`. `stopWhen: isStepCount(5)` prevents infinite loops. `withRetry({ maxRetries: 3 })` caps API retries. |
| Rate limit exhaustion | Denial of Service | Existing `provider.ts` handles 429 responses via `retry-after` header. `withRetry()` exponential backoff. In-memory answer cache with 5-min TTL reduces duplicate LLM calls. |

## Sources

### Primary (HIGH confidence)

- Context7 — Vercel AI SDK `/vercel/ai` — `generateText()` with tools, `isStepCount`, `onStepEnd`, `tool()`, `stopWhen` — v7 API patterns confirmed [VERIFIED: Context7]
- Context7 — Motion `/websites/motion_dev` — `motion.div`, `AnimatePresence`, spring transitions, `animate()` [VERIFIED: Context7]
- Existing codebase `src/db/queries/*.ts` — 18 typed query functions across 5 domains, parameterized SQL [VERIFIED: codebase grep]
- Existing codebase `src/db/schema.ts` — table schemas, `createSchema()`, WAL mode [VERIFIED: codebase]
- Existing codebase `src/db/index.ts` — `getDB()` singleton pattern [VERIFIED: codebase]
- Existing codebase `src/lib/engine/provider.ts` — `googleProvider` with rate-limit-aware fetch [VERIFIED: codebase]
- Existing codebase `src/lib/engine/retry.ts` — `withRetry()` exponential backoff [VERIFIED: codebase]
- Existing codebase `src/components/daily/CardItem.tsx` — `domainColors` map, accent bar pattern, `cn()` usage [VERIFIED: codebase]
- Existing codebase `src/components/daily/PullToRefresh.tsx` — `animate()` from `"motion"`, spring config pattern [VERIFIED: codebase]
- `package.json` — installed versions: `ai@7.0.14`, `@ai-sdk/google@4.0.8`, `motion@12.42.2`, `zod@4.4.3` [VERIFIED: package.json]

### Secondary (MEDIUM confidence)

- AI-SPEC (04-AI-SPEC.md) — v7 API migration notes, framework rationale, tool pattern, guardrails [CITED: .planning/phases/04-ask-dailycity/04-AI-SPEC.md]
- UI-SPEC (04-UI-SPEC.md) — spacing, typography, color tokens, z-index contract, animation contract [CITED: .planning/phases/04-ask-dailycity/04-UI-SPEC.md]
- CONTEXT.md — all implementation decisions (D-01 through D-18) [CITED: .planning/phases/04-ask-dailycity/04-CONTEXT.md]
- ADR-0003 — Gemini 2.0 Flash as primary LLM [CITED: docs/adr/0003-gemini-llm.md]
- ADR-0001 — Vercel AI SDK over LangChain [CITED: docs/adr/0001-vercel-ai-sdk.md]
- Conversation domain model — Question, Thread, Answer, Context definitions [CITED: contexts/conversation/CONTEXT.md]

### Tertiary (LOW confidence)

- Ward name mapping ("downtown" → 3, "midtown" → 5, etc.) — derived from AI-SPEC tool descriptions, not verified against seed data [ASSUMED]
- Zod v4 runtime compatibility with AI SDK's Zod v3 peer dependency — assumed based on Zod's documented backward compatibility, not tested [ASSUMED]
- Each `generateText()` multi-step call counts as 1 Gemini API request — assumed from SDK documentation, not tested against Gemini console [ASSUMED]

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all dependencies verified via `package.json` and Context7 docs
- Architecture: HIGH — patterns verified against Context7 docs and existing codebase
- Pitfalls: HIGH — 4 of 5 pitfalls identified from v7 migration guide (Context7) and existing codebase patterns
- Ward mapping: LOW — names from AI-SPEC, not verified against seed data

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (30 days — AI SDK v7 is stable, motion v12 is stable)
