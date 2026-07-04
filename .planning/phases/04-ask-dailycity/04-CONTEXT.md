# Phase 4: Ask DailyCity - Context

**Gathered:** 2026-07-04
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers the conversational interface — users tap any card item or type a free-form question to get direct, confident answers with multi-hop reasoning across domains. A slide-up sheet overlays the card page, the conversation engine uses tool-calling via `generateText()` with domain-scoped tools, and answers display as chat bubbles with the same visual language as CardItem. Thread state persists to SQLite, and the agent loop caps at 5 tool calls. Fallback answers match Phase 2's invisible-failure philosophy.
</domain>

<decisions>
## Implementation Decisions

### Conversation Entry UX
- **D-01:** Slide-up sheet overlay on the card page — the sheet animates up over the DailyCard, preserving spatial context. CardItem tap triggers the sheet with the item's domain context pre-loaded. Free-form entry via persistent bottom bar.
- **D-02:** Persistent bottom bar anchored at the bottom of the card page, always visible: "Ask anything about your city..." Tapping it opens the sheet in free-form mode (no pre-seeded context).
- **D-03:** Pre-loaded initial answer on card item tap — the sheet opens with an initial answer already generated using the tapped item's domain context and insight data. The user sees a reply within seconds, not a loading state.
- **D-04:** Motion One spring/bounce-up animation for sheet entrance — the tapped card item's insight block visually lifts into the sheet header, then the chat input slides up. Feels connected to the tap target, not a detached modal.

### Engine & Tool-Calling Strategy
- **D-05:** Single LLM call via `generateText()` from Vercel AI SDK with tool definitions. Gemini classifies intent and selects tools. No pre-classification step — the tool definitions themselves express the routing pattern required by ASK-04.
- **D-06:** 5 domain-scoped tools (queryTransit, queryEnvironment, queryHealthcare, queryCommunity, queryReports) each accepting date range + ward + optional params — mapping to existing typed query functions. Plus 1 meta-tool: getPreferences for user profile context. Tools validate parameters and return helpful errors the LLM can retry with (ASK-06).
- **D-07:** Tool pre-selection via system prompt when a card item is tapped — the item's domain and insight data are injected: "The user tapped a card item about [domain]. Relevant tools include [specific tools]." Gemini prioritizes those tools without forced routing. Free-form questions get all tools equally available.
- **D-08:** Agent loop capped at `maxSteps: 5` via Vercel AI SDK. Tool validation failures consume a step — the LLM retries with corrected parameters counted against the cap. At step 5, the loop terminates and synthesizes the best available answer. Satisfies ASK-04 explicitly.

### Answer Display & Loading States
- **D-09:** Chat bubbles with domain-colored 3px left accent bar — identical visual language to CardItem. Multiple answers stack like chat messages. Domain badge icon at top-left of each bubble. Consistent across card and conversation.
- **D-10:** Domain-specific thinking indicators during tool execution — each tool call shows a subtle status ("Checking transit data..." with pulse dot). When LLM synthesizes, shows "Thinking..." with skeleton animation. User sees what the engine is doing, not a black box.
- **D-11:** Subtle confidence cues on answers — high confidence: standard bubble, medium: slightly lower opacity text, low: dotted border (matching CardItem's low-confidence pattern). Confidence is ambient, never blocks the answer.
- **D-12:** Single clean text input field at the sheet bottom with a send/arrow button. Placeholder: "Ask about your city..." Disabled during tool execution. Pixel OS calm aesthetic.
- **D-13:** Empty state before first question: subtle greeting matching the morning greeting tone + 2-3 placeholder suggestions ("How's my commute?", "Any air quality alerts?"). Tapping a suggestion auto-fills the input.
- **D-14:** Inline fallback answer on tool failure or generation error — graceful, confident text ("I couldn't check transit data right now, but things usually look good around this time."). Visually identical to normal answers. Matches Phase 2's invisible-fallback philosophy — user shouldn't perceive the failure.

### Thread Context & State Management
- **D-15:** Thread state in React state while the sheet is open. On sheet close, the thread is persisted to a new `conversation_threads` table in SQLite. Reopening the sheet reads the last persisted thread for context. Survives page refresh.
- **D-16:** Full conversation history + tool results sent in the prompt for each follow-up question. Rich cross-domain context enables multi-hop reasoning (ASK-03). With the 5-step cap, the prompt stays within Gemini Flash free tier limits. Reset on sheet close (new thread).
- **D-17:** Sheet open = thread alive. Closing the sheet ends the thread (persisted to DB). Opening the sheet again always starts a new thread — no thread history accumulates across sessions. Tapping the same card item again shows a recap of the previous thread's last answer but starts fresh.
- **D-18:** Same thread handles unrelated follow-up questions — if the user taps a transit item then asks about air quality, Gemini sees the full context and naturally shifts via tool selection. No artificial domain constraints on follow-ups.

### the agent's Discretion
- Exact Motion One spring parameters and easing curves
- Bottom bar styling, height, and position relative to safe areas
- Placeholder suggestion text content and count
- Sheet dismiss gesture (swipe-down, drag handle, or close button)
- Thinking indicator animation design and timing
- SQLite `conversation_threads` table schema (columns, indexes)
- Tool function parameter shapes and validation logic
- System prompt wording for tool pre-selection on card item tap
- Input field disabled state styling and focus ring behavior
- Sheet header content (thread title, close button position)
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` — ASK-01 through ASK-06 (tap-to-ask, free-form, multi-hop, agent loop, answer style, tool errors)
- `.planning/ROADMAP.md` — Phase 4 success criteria (4 items), depends on Phase 3

### Architecture Decisions
- `docs/adr/0001-vercel-ai-sdk.md` — Vercel AI SDK (`generateText` with tools, `maxSteps`), provider-agnostic
- `docs/adr/0003-gemini-llm.md` — Gemini 2.0 Flash via `@ai-sdk/google`, free tier (1500 req/day, 15 RPM)

### Domain Model
- `contexts/conversation/CONTEXT.md` — Question, Thread, Answer, Context definitions. Thread lifecycle, tap-initiated vs free-form entry, one-sentence answer constraint.
- `contexts/daily-briefing/CONTEXT.md` — Card Item, Profile, Household Signal definitions. Card item tap passes Insight ID to Conversation.
- `contexts/engine/CONTEXT.md` — Observation → Anomaly → Insight hierarchy, domain definitions, Pulse/Planner concepts

### Data Layer (Phase 1 output)
- `src/db/types.ts` — `ObservationRow`, `UserPreferencesRow`, `CardRecord`, database type definitions
- `src/db/schema.ts` — existing table schemas; Phase 4 adds `conversation_threads` table
- `src/db/index.ts` — `getDB()` singleton with WAL mode + auto-init
- `src/db/queries/` — 18 typed query functions across 5 domains — conversation tools call these directly
- `.planning/phases/01-data-foundation/01-CONTEXT.md` — Phase 1 decisions (schema, seed, query patterns)

### Engine (Phase 2 output)
- `src/lib/engine/index.ts` — `runEngine()` entry point, cache-first generation, sortAndFill
- `src/lib/engine/query-context.ts` — `queryAllDomains()` — conversation engine queries individual domains via tools
- `src/lib/engine/provider.ts` — Gemini provider configuration, rate limit handling pattern
- `src/lib/engine/retry.ts` — exponential backoff pattern with configurable `RetryOptions`
- `src/lib/engine/fallback.ts` — `STATIC_FALLBACK_CARD` fallback pattern — Phase 4 uses inline fallback answers
- `src/lib/engine/types.ts` — `EngineOptions`, `InjectEvent`, `DomainContext`, `RetryOptions` types
- `.planning/phases/02-intelligence-engine/02-CONTEXT.md` — Phase 2 decisions (engine structure, cache-first, error recovery)

### Onboarding & Card UI (Phase 3 output)
- `src/app/page.tsx` — CardPage with onboarding gate, DailyCard, PullToRefresh — Phase 4 adds Ask sheet and bottom bar
- `src/components/daily/CardItem.tsx` — Tappable card items (already `cursor-pointer`), domain accent bar, confidence styling
- `src/components/daily/DailyCard.tsx` — Card container with greeting, date, card items list
- `src/components/daily/types.ts` — `Domain`, `CardItemData`, `Confidence`, `DailyCardProps` types
- `.planning/phases/03-onboarding-daily-card/03-CONTEXT.md` — Phase 3 decisions (error boundaries, pull-to-refresh, preferences)

### Project Constraints
- `.planning/PROJECT.md` — $0 budget, hackathon timeline, Pixel OS-inspired design system, Gemini free tier (1500 req/day)
- `src/app/globals.css` — Design tokens (domain colors L74-78), `card-enter` animation, `pulse-wave`, reduced-motion support
- `src/app/layout.tsx` — Root layout, fonts (Nunito + Zen Kaku Gothic New), Toaster component
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CardItem` component (`src/components/daily/CardItem.tsx:41`) — already has `cursor-pointer`, active scale animation, domain accent bar (3px left bar), confidence styling (dashed border for low). Phase 4 adds `onClick` handler to trigger sheet.
- `DailyCard` component (`src/components/daily/DailyCard.tsx:8`) — renders card items with index. Phase 4 wires tap handlers through here.
- `CardPage` (`src/app/page.tsx:16`) — manages page state (loading/onboarding/card/error), fetches card, handles preferences. Phase 4 adds page state for sheet open and thread state.
- `PullToRefresh` wrapper (`src/components/daily/PullToRefresh.tsx`) — wraps DailyCard. Sheet overlays this, not the wrapper.
- `CardErrorBoundary` (`src/components/daily/CardErrorBoundary.tsx`) — wraps DailyCard. Sheet lives outside the error boundary so conversation works even if card fails.
- `card-enter` animation (`src/app/globals.css:144`) — 400ms translateY + opacity entrance pattern. Phase 4's sheet entrance references this pattern but uses spring physics.
- `Confidence` type + styling (`src/components/daily/types.ts:8` and `CardItem.tsx:90-96`) — "high" | "medium" | "low" with visual differences. Phase 4 reuses same confidence indicators on answers.
- `domainColors` map (`src/components/daily/CardItem.tsx:4-10`) — CSS variable map for all 5 domains. Phase 4 chat bubbles use the same `var(--domain-*)` pattern.
- `getDB()` singleton (`src/db/index.ts:28`) — conversation engine imports this directly for tool functions (matches Phase 2 D-03: no HTTP service layer).
- `runEngine()` (`src/lib/engine/index.ts:39`) — existing engine entry. Phase 4 builds a separate conversation handler, not extending runEngine.
- 18 typed query functions across `src/db/queries/` — conversation tools call these with validated parameters.
- `RetryOptions` / retry pattern (`src/lib/engine/retry.ts`) — Phase 4 applies similar backoff to Gemini API calls within the conversation engine.

### Established Patterns
- `@/*` import alias — conversation code uses `@/lib/conversation/`, `@/db/`, `@/components/`
- Named exports only — no default exports convention from Phase 1/2/3
- TypeScript strict mode + ESM
- CSS custom properties for design tokens — Phase 4 CSS uses `var(--domain-*)`, `var(--ink-*)`, `var(--surface-*)`
- `cn()` utility from `src/lib/utils.ts` — className merging throughout
- Next.js App Router — API routes at `src/app/api/*`, client components with `"use client"` directive
- Client-side data fetching: fetch API routes from `useEffect`, manage loading/error/data state
- API route pattern: `request.json()`, validation, error response with `NextResponse.json({ error })`, 200/400/500 status
- shadcn Toaster via `<Toaster>` in layout — Phase 4 may use `toast()` for non-breaking errors
- Motion One for animation — Phase 4 uses Motion One for sheet entrance/exit animation

### Integration Points
- `POST /api/card/generate` — returns `{ items: CardItemData[] }`. Not directly called by Phase 4, but card items provide tap targets.
- `POST /api/inject-event` — Phase 5 uses this for storm injection. Phase 4's conversation engine does not interact with this route.
- `src/app/page.tsx` — CardPage component. Phase 4 adds: bottom bar, sheet component, tap handlers on card items, thread state management.
- Phase 4 needs NEW API route: `POST /api/conversation/ask` (or similar) — receives `{ question, threadId?, cardItemContext? }`, returns `{ answer, confidence, toolCalls? }` or SSE stream.
- Phase 4 needs NEW SQLite table: `conversation_threads` for persisting thread state across sheet opens.
- Gemini provider from `src/lib/engine/provider.ts` is reusable — conversation engine uses the same Gemini Flash config.
- No existing chat/conversation components — Phase 4 creates the sheet, chat bubbles, thinking indicators, bottom bar from scratch.
- Package dependencies already satisfied: `ai` (Vercel AI SDK), `@ai-sdk/google`, `zod`, `motion` (Motion One).
</code_context>

<specifics>
## Specific Ideas

- The sheet should feel like a natural extension of the card — not a separate app section. The spring animation connecting the tapped item to the sheet header is the key design beat.
- The persistent bottom bar should be understated — thin, subtle background, the placeholder text at low opacity. It should recede when not in use, like the settings gear icon.
- Thinking indicators should be transparent but not busy — one line of text that changes as tools execute, with a subtle pulse dot. No progress bars or percentage counters — those create anxiety.
- The conversation domain model uses specific language: "Question" not "message", "Thread" not "chat", "Answer" not "response". Code naming should follow this.
- Demo-ready multi-hop questions from ASK-03 should be pre-planned: e.g., "Should I walk to the clinic or drive?" (transit + healthcare), "Is the park safe for kids today?" (environment + community).
- The inline fallback answers need to be pre-written per domain — similar to how Phase 2's STATIC_FALLBACK_CARD has per-domain items.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.
</deferred>

---

*Phase: 4-Ask DailyCity*
*Context gathered: 2026-07-04*
