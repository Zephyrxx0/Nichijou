# Nichijou

> The personal city copilot. One app a citizen opens every morning to know what matters today in their city — and asks, when something doesn't fit the card.

Nichijou fuses live multi-domain city data (transit, environment, healthcare access, community programs, citizen reports) into a daily, decision-phrased card personalized to each resident's neighborhood, commute, and household. When the card doesn't cover something, the resident asks a follow-up and gets cross-domain reasoned answers — not link lists. Anonymized engagement data from thousands of users becomes a live community well-being signal for city planners.

---

## Features

### Daily Card
3–5 personalized items per day from 5 fused data domains, ranked by relevance and phrased as decisions, not raw metrics. Each item is tappable into Ask Nichijou with relevant context pre-loaded. Pull-to-refresh regenerates the card on demand. Pre-cached cards load in under 3 seconds with no LLM call on page load.

### Ask Nichijou
Tap-to-ask from any card item — continues the same context thread. Also accepts free-form questions the card didn't cover. Powered by LLM tool-calling with cross-domain multi-hop reasoning (e.g. weather + sanitation schedule, safety + traffic + time of day). Answers are direct, confident sentences, not five open browser tabs.

### Intelligence Engine
Continuously ingests multi-domain city data, runs statistical anomaly detection (z-score, moving average), short-horizon prediction, and pattern recognition across days. Produces ranked Insights (Observations + Anomalies fused against a Resident Profile). At least 2 card items per day visibly reflect real anomaly/pattern detection, not static lookup.

### Re-Ranking Module
Accepts synthetic event payloads and regenerates the daily card with reprioritized items. Powers the live "Inject Storm" demo trigger — injects a synthetic event, re-ranks the card, and shows signal spikes on the planner map in real time.

### Planner View
Leaflet heatmap showing aggregated anonymized community signal across Chicago's 50 wards. Pulse intensity indicators reflect real engagement patterns. Ward-level popups with detailed signal breakdowns. Bottom data strip for aggregate stats.

### Onboarding
3-screen wizard (neighborhood/commute, household context, domain interests) that completes in under 60 seconds. No account infrastructure required. Personalization persists across sessions via SQLite.

### Demo Modes
- `?demo=fast` — skips onboarding, loads the daily card immediately
- `?demo=full` (default) — shows onboarding on first visit if no preferences exist

### Component Playground
Dedicated scrap page (`/scrap`) for visual inspection of trial UI components in a grid layout. Runs on a separate dev server (`pnpm dev:scrap` on port 3001).

### Error Boundaries
CardErrorBoundary catches rendering failures and shows a static fallback card, keeping the app usable even when the engine is down.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) + React 19 |
| **Language** | TypeScript 5 (strict mode) |
| **Package Manager** | pnpm (workspaces) |
| **Database** | SQLite via better-sqlite3 (WAL journal mode) |
| **AI / LLM** | Vercel AI SDK v7 + Google Gemini 2.0 Flash |
| **Styling** | Tailwind CSS v4 (OKLCH color space) + shadcn/ui (base-nova) |
| **Maps** | Leaflet + react-leaflet + leaflet.heat |
| **Animations** | Motion One (page transitions, stagger) + Anime.js (expressive set pieces) |
| **Theming** | next-themes (light/dark) |
| **Testing** | Vitest + jsdom + @testing-library/react |
| **Linting** | ESLint (next core-web-vitals + TypeScript) |
| **Icons** | Lucide React |
| **Code Analysis** | Fallow (duplicate detection, unused dependency warnings) |

---

## Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20.x or 22.x |
| pnpm | 9.x+ |

### Installation

```bash
git clone <repo-url> nichijou
cd nichijou
pnpm install
```

### API Key Setup

Nichijou uses Google Gemini 2.0 Flash for card generation and conversational Q&A.

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Click **Create API Key** (free tier: 1,500 req/day, no credit card required)
3. Copy the key and add it to the project:

```bash
cp .env.example .env.local
# Edit .env.local and set GOOGLE_GENERATIVE_AI_API_KEY=AIza...your_key_here
```

### Start Development

```bash
pnpm dev
```

App runs at **http://localhost:3000**. The first request auto-creates a SQLite database (`dailycity.db`) and seeds it with 7 days of simulated Chicago city data.

---

## Project Structure

```
nichijou/
├── src/
│   ├── app/                  # Next.js App Router pages & API routes
│   │   ├── page.tsx          # Main card view (tab container)
│   │   ├── dashboard/        # Dashboard view
│   │   ├── planner/          # Standalone planner page
│   │   ├── scrap/            # Component playground
│   │   └── api/              # API routes (card, conversation, inject, planner, preferences)
│   ├── components/
│   │   ├── conversation/     # AskSheet, ChatBubble, QuestionInput
│   │   ├── daily/            # DailyCard, CardItem, PullToRefresh, ErrorBoundary
│   │   ├── demo/             # TabBar, StormTrigger
│   │   ├── onboarding/       # Wizard, WardPicker, HouseholdSignals, DomainInterests
│   │   ├── planner/          # PlannerView, PlannerMap, BottomDataStrip, WardPopup
│   │   └── ui/               # shadcn/ui primitives
│   ├── db/
│   │   ├── schema.ts         # 9 tables, 15 composite indexes
│   │   ├── seed.ts           # Deterministic 7-day Chicago seeder
│   │   └── queries/          # Domain query modules (transit, env, health, community, reports, anomalies, planner)
│   └── lib/
│       ├── engine/           # Intelligence Engine (runEngine, card-generator, anomaly-detector, re-rank, cache, retry, fallback)
│       ├── conversation/     # Conversation engine (tool-calling, prompts, tools/, types)
│       └── domain/           # Shared domain vocabulary (tokens, constants)
├── contexts/                 # Bounded context glossaries (engine, daily-briefing, conversation)
├── docs/adr/                 # Architecture Decision Records (6 ADRs)
├── .planning/                # GSD workflow state (roadmap, requirements, phase tracking)
├── .agents/                  # GSD agent system (34 agents, workflows, templates)
├── public/                   # Static assets
├── DESIGN.md                 # Design system (OKLCH palette, typography, motion)
├── PRODUCT.md                # Product definition and design principles
├── PROJECT.md                # Full project specification
├── GUIDE.md                  # Setup & development guide
└── CONTEXT-MAP.md            # Bounded context relationships
```

---

## Data Domains

| Domain | What it tracks |
|--------|---------------|
| **Transit** | Bus/train delays, route patterns, service disruptions |
| **Environment** | Air quality index, weather conditions, pollen levels |
| **Healthcare** | Clinic availability, wait times, health advisories |
| **Community** | Local programs, events, resource availability |
| **Reports** | Citizen 311 reports, service requests, neighborhood issues |

---

## Architecture

The system follows a bounded-context architecture with three core contexts:

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Engine     │────▶│  Daily Briefing   │────▶│  Conversation   │
│              │     │                  │     │                 │
│ Ingests data │     │ Generates the    │     │ Handles follow- │
│ detects      │     │ daily card from  │     │ up questions    │
│ anomalies    │     │ engine insights  │     │ with cross-     │
│ produces     │     │                  │     │ domain reasoning│
│ insights     │     │                  │     │                 │
└─────────────┘     └──────────────────┘     └─────────────────┘
```

- **Engine** — Ingests raw multi-domain city data, detects meaningful patterns/anomalies, produces ranked Insights
- **Daily Briefing** — Generates and delivers the personalized Daily Card (3–5 decision-phrased items)
- **Conversation** — Handles free-form and card-initiated questions with LLM tool-calling and multi-hop reasoning

### API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/card/generate` | POST | Generate or return the daily card |
| `/api/conversation/ask` | POST | Ask a follow-up question |
| `/api/inject-event` | POST | Inject synthetic event (demo storm trigger) |
| `/api/planner/signals` | GET | Planner aggregate data |
| `/api/preferences` | GET/POST | Resident preferences CRUD |

---

## Design System

The visual language draws from Google Pixel OS aesthetics with Japanese-inspired pastels — sakura warmth, mizu clarity, uguisu calm, fuji softness — never literal "theme park Japan."

- **Color space**: OKLCH for perceptually uniform colors with light/dark variants
- **Typography**: Nunito (headings) + Zen Kaku Gothic New (CJK support)
- **Domain colors**: One pastel per data domain (transit=mizu blue, environment=uguisu green, healthcare=momo peach, community=fuji wisteria, reports=sumire violet)
- **Motion**: Motion One for page transitions and stagger; Anime.js for expressive set pieces
- **Shape**: Rounded radii, layered elevation via oklch-based shadows

---

## Architecture Decision Records

| ADR | Decision | Rationale |
|-----|----------|-----------|
| [0001](docs/adr/0001-vercel-ai-sdk.md) | Vercel AI SDK over LangChain | Thin wrapper, provider-agnostic, streaming + structured output |
| [0002](docs/adr/0002-sqlite-storage.md) | SQLite via better-sqlite3 | Real time-series analysis, survives restarts, no server infra |
| [0003](docs/adr/0003-gemini-llm.md) | Google Gemini 2.0 Flash | Free tier 1500 req/day, sufficient tool-calling |
| [0004](docs/adr/0004-shadcn-map.md) | Leaflet for Planner View | Free, open-source, no API key required |
| [0005](docs/adr/0005-motion-anime-animation.md) | Motion One + Anime.js | Smaller bundle, native view transitions |
| [0006](docs/adr/0006-seed-simulation-strategy.md) | 7-day deterministic seed | Reproducible demo, multi-day anomaly detection |

---

## Testing & Quality

```bash
pnpm test          # Run Vitest test suite
pnpm lint          # ESLint checks
pnpm db:reset      # Reset and re-seed the SQLite database
pnpm dev:scrap     # Launch component playground on port 3001
```

---

## License

[Add license here]
