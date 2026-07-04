# Phase 4: Ask DailyCity - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-04
**Phase:** 04-ask-dailycity
**Areas discussed:** Conversation Entry UX, Engine & Tool-Calling Strategy, Answer Display & Loading States, Thread Context & State Management

---

## Conversation Entry UX

### Q1: How should the ask flow be entered — spatial relationship between card and conversation?

| Option | Description | Selected |
|--------|-------------|----------|
| Slide-up sheet | A bottom sheet that slides up over the card when tapping a card item or the "ask anything" button. Keeps the card visible behind it — spatial context preserved. CardItem tap triggers animated expansion of that item into the sheet header. | ✓ |
| Full-page push navigation | Tap pushes to a new page (router.push). Clean separation, but loses the card context visually. | |
| Inline expansion below card | Ask UI expands inline below the card — no overlay, just a growing section. Simpler, single-page feel, but scroll management is tricky. | |

### Q2: Where should the free-form "ask anything" entry point live on the card page?

| Option | Description | Selected |
|--------|-------------|----------|
| Persistent bottom bar | A fixed bar at the bottom: "Ask anything about your city..." Always visible. Card items above it are tappable. Consistent entry point that doesn't scroll away. | ✓ |
| Button below last card item | "Ask anything" button renders after the last card item. Scrolls with the card. | |
| FAB (floating action button) | Floating button in bottom-right corner. Stands out, always visible. But more prominent than the calm Pixel OS aesthetic. | |

### Q3: When tapping a card item, what happens immediately in the sheet?

| Option | Description | Selected |
|--------|-------------|----------|
| Pre-loaded answer | Tapping a card item opens the sheet with an initial summary answer already rendered — the user sees a reply within seconds. Behind the scenes, the conversation engine generates the answer using the item's domain context. | ✓ |
| Open then generate | Sheet opens, shows "Thinking..." loading state, then renders the answer. User waits 2-5 seconds. | |
| Show item context first | Sheet opens with the card item's insight text quoted/restated above the input field, and the user must type a follow-up question to get an answer. | |

### Q4: What animation style for the sheet entrance?

| Option | Description | Selected |
|--------|-------------|----------|
| Spring/Bounce-up animation | Motion One spring animation — the card item's insight block "lifts" into the sheet header, then the chat input slides up from the bottom. Feels connected to the tap target. | ✓ |
| Simple slide-up (200ms, ease-out) | Clean slide-up, no connection to the tapped item. Simpler to implement, matches existing card-enter animation feel. | |
| Fade + scale (like iOS) | iOS-style modal present — fades the background, scales up the sheet from center. Polished but feels more like a new context than an extension of the card. | |

---

## Engine & Tool-Calling Strategy

### Q5: What approach should the conversation engine use for intent → domain query → answer?

| Option | Description | Selected |
|--------|-------------|----------|
| Single LLM call with tool defs | One call to Gemini via generateText() with tool definitions for querying each domain. Gemini classifies intent and selects/calls tools. Vercel AI SDK handles the tool loop natively. | ✓ |
| Pre-classification step | First call classifies intent/main domain, then second call invokes domain-specific tools. Two round-trips but more controlled. | |
| Direct prompt routing | No tool-calling — the prompt instructs Gemini to output a structured object specifying which domain queries to run. Server parses and runs queries. | |

### Q6: How should the tools be defined — what does Gemini call into?

| Option | Description | Selected |
|--------|-------------|----------|
| Domain-scoped tools | 5 tools: queryTransit, queryEnvironment, queryHealthcare, queryCommunity, queryReports. Each takes date range + ward + optional params. Clear mapping to existing typed query functions. Plus 1 meta-tool: getPreferences. | ✓ |
| Single query tool | One "queryData" tool with domain as a parameter. Simpler tool list, but Gemini has to learn parameter shapes for 5 domains. | |
| Insight-scoped tools | Tools named after insight types: checkBusDelays, checkAirQuality, checkPharmacyWait, etc. More human-readable, but need many tools and Phase 2 didn't define insight types. | |

### Q7: When tapping a card item, how does its domain context get injected?

| Option | Description | Selected |
|--------|-------------|----------|
| Tool pre-selection via system prompt | When a card item is tapped, the item's domain and insight data are injected into the system prompt: "The user tapped a card item about [domain]. The relevant tools are [specific tools]." | ✓ |
| Forced tool call | The server pre-determines which tool to call based on the tapped item's domain, runs it, THEN sends result + follow-up prompt to Gemini. | |
| Context object in user message | Tapped item data is prepended to the user message as context. Gemini reasons about what tools to use. | |

### Q8: How should the agent loop be capped?

| Option | Description | Selected |
|--------|-------------|----------|
| Capped at 5 tool calls | Vercel AI SDK's maxSteps: 5. If Gemini tries a 6th tool call, the loop terminates and synthesizes the best answer from what it has. Tool validation failures consume a step. | ✓ |
| Capped at 3 tool calls | Tighter cap — forces Gemini to be more selective. Less overhead, but may miss multi-domain answers. | |
| No hard cap, soft timeout | Let Gemini call as many tools as needed within a 15-second timeout. Unpredictable for demo reliability. | |

---

## Answer Display & Loading States

### Q9: How should answers be displayed in the conversation sheet?

| Option | Description | Selected |
|--------|-------------|----------|
| Chat bubble with domain accent | Each answer in a rounded bubble with the relevant domain's colored left accent bar (same 3px bar as CardItem). Multiple answers stack like chat messages. Domain badge icon at top-left of bubble. | ✓ |
| Card-style answer block | Each answer is a self-contained card (like CardItem but simplified). Domain badge, one-sentence answer, confidence indicator. | |
| Plain text stream | Answers stream in as markdown/plain text like a typical AI chat UI. Simpler, but doesn't connect visually to the card aesthetic. | |

### Q10: What does the user see while the engine is querying domains and generating an answer?

| Option | Description | Selected |
|--------|-------------|----------|
| Domain-specific thinking indicator | While tools execute: a subtle animated indicator showing which domain is being queried ("Checking transit data..." with a pulse dot). When LLM synthesizes: generic "Thinking..." with skeleton. | ✓ |
| Generic loading spinner | Single spinner or dots animation while waiting. Simple but opaque. | |
| Streaming text | Answer text streams in word-by-word over a few seconds. Feels responsive but the tool calls happen invisibly during this time. | |

### Q11: How should the answer display convey confidence level?

| Option | Description | Selected |
|--------|-------------|----------|
| Subtle visual cues | High confidence: standard bubble. Medium: slightly lower opacity text. Low: dotted border (same as CardItem's low-confidence pattern). Always shows the answer. | ✓ |
| Confidence badge only | Small "high/medium/low" badge next to the answer. Adds visual noise for every answer. | |
| No confidence display | Don't show confidence at all. The answer is the answer. | |

### Q12: What does the text input look and feel like in the sheet?

| Option | Description | Selected |
|--------|-------------|----------|
| Single text input + send | A clean text field at the bottom of the sheet with a send/arrow button. Placeholder: "Ask about your city..." When streaming/tool-executing, input is disabled. | ✓ |
| Text input with suggestion chips | Input field + 2-3 suggestion chips above it. Helpful for demo flow but adds complexity. | |
| Voice-like style input | A larger, centered input area styled like a voice query tap target. Novel but adds dev complexity for a hackathon. | |

### Q13: What should the sheet show before the user asks their first question?

| Option | Description | Selected |
|--------|-------------|----------|
| Greeting + placeholder suggestions | Sheet opens with a subtle greeting matching the morning greeting tone and 2-3 placeholder suggestions below the input. Tapping a suggestion auto-fills the input. | ✓ |
| Just the input field | Clean, minimal — just the text input. | |
| Card recap + input | Show a minimized recap of today's card items above the input. Grounds the ask in the day's context. | |

### Q14: What happens when a tool call fails or the engine can't generate an answer?

| Option | Description | Selected |
|--------|-------------|----------|
| Inline fallback answer | On tool failure or generation error: show a graceful fallback answer. Inline in the chat. Same visual style. Discreet — user might not notice it's a fallback. Matches Phase 2's invisible-fallback philosophy. | ✓ |
| Error toast | Show a sonner toast error and the chat returns to pre-question state. User has to retype. | |
| Retry button in bubble | Show a "Failed to load" bubble with a retry button. Explicit about the error but keeps the flow. | |

---

## Thread Context & State Management

### Q15: How does conversation state persist — is it in-memory, persisted, or URL-based?

| Option | Description | Selected |
|--------|-------------|----------|
| In-memory + SQLite persistence | Thread state lives in React state while the sheet is open. On close, the thread is persisted to a new "conversation_threads" table in SQLite. Survives page refresh but not DB reset. | ✓ |
| In-memory only | Thread state is pure React state. Closing the sheet or refreshing the page loses everything. | |
| URL-based (query params) | Thread state in URL search params. Shareable, survives refresh, no DB needed. | |

### Q16: How does conversation context accumulate across follow-up questions?

| Option | Description | Selected |
|--------|-------------|----------|
| Full conversation + tool results in prompt | Each follow-up question sends the full thread history (questions, answers, tool calls, tool results) to Gemini. Rich context for cross-domain reasoning. Reset on sheet close. | ✓ |
| Summary accumulation | After each answer, generate a 1-2 sentence context summary. Saves tokens but loses detail. | |
| Last question + answer only | Only the most recent Q&A pair is sent as context. Simplest, fewest tokens. But breaks multi-hop reasoning. | |

### Q17: What's the lifecycle of a thread — when does it start and end?

| Option | Description | Selected |
|--------|-------------|----------|
| Sheet open = thread alive | A thread lives as long as the sheet is open. Closing the sheet ends the thread — thread is persisted to SQLite. Opening again starts a new thread. | ✓ |
| Threads survive sheet close | Closing and reopening the sheet restores the same thread. Multiple threads stack. | |
| Single global thread | One thread per app session. All questions go into the same thread. | |

### Q18: What happens when a follow-up question is unrelated to the thread's original context?

| Option | Description | Selected |
|--------|-------------|----------|
| Same thread, LLM handles context shift | Follow-up questions stay in the same thread regardless of domain. Gemini sees the full context and naturally handles topic shifts via tool selection. | ✓ |
| Auto-detect and start new thread | Server classifies whether the new question relates to the current thread context. If unrelated, auto-creates a new thread. | |
| No unrelated follow-ups | Sheet only accepts questions within the same domain as the thread's seed. Artificial constraint. | |

---

## the agent's Discretion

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

## Deferred Ideas

None — discussion stayed within phase scope.
