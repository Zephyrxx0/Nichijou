# Feature Research

**Domain:** AI-Powered City Decision Intelligence / Personal Daily Briefing
**Researched:** 2026-07-03
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Single daily card with 3-5 items | Competitor products (Gemini Daily Brief, Particle, PersonalBriefing, alfred_) all deliver one consolidated morning view. Users check ONE place. Multiple cards or pages = abandoned. | MEDIUM | Core UX pattern: one scrollable card, not multiple tabs. The card IS the product. |
| AI-powered content summarization | Users expect AI to distill noise into signal. BBC study (Feb 2025) confirms people _want_ AI summaries but are frustrated when they distort facts. The bar is concise-and-correct, not comprehensive. | MEDIUM | 51% of AI news summaries have "significant issues" per BBC. DailyCity's advantage: simulates data so control over accuracy is 100%. |
| Personalization by location + context | Gemini Daily Brief customizes by inbox/calendar. alfred_ uses email patterns. Users expect the briefing to know their neighborhood, commute, household context — not generic city news. | MEDIUM | Onboarding collects neighborhood, commute route, household type. Minimal but essential. |
| "Why this matters" framing | Competitor analysis (alfred_ review, Gemini Daily Brief) shows the gap between "here's what happened" (digest) and "here's what it means for you" (briefing). Users expect the latter. | HIGH | The decision-phrasing layer is computationally expensive — requires LLM reasoning per item. |
| Source transparency / provenance | BBC study: 19% of AI-cited answers introduced factual errors. Users need to know _why_ they're seeing an item. Trust depends on showing data origin. | LOW | Show data domain badge (transit, environment, etc.) and timestamp per card item. |
| Mobile-first responsive design | Particle, Gemini Daily Brief, alfred_ all prioritize mobile. Morning check is a phone-in-hand moment. | LOW | shadcn/ui + Tailwind responsive defaults cover this. |
| Actionable items (not just info) | alfred_ differentiator is "briefing-to-action gap" — summaries you read and forget are worthless. Gemini Daily Brief includes "reply to email, schedule event." Users expect next steps. | MEDIUM | Decision-phrased items like "Leave 10 min earlier — Green Line delayed" bridge info → action naturally. |
| Fast load time (<3 seconds) | Habit-forming apps research: any friction in the morning routine breaks the habit. If the card isn't ready instantly, users won't wait. | MEDIUM | Pre-generate card overnight/on-schedule. Serve from SQLite cache. No LLM call on page load. |

### Differentiators (Competitive Advantage)

Features that set DailyCity apart. Not required, but create defensible value.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Multi-domain fusion (transit + environment + health + community + citizen reports) | No competitor fuses city data across domains. Citymapper does transit. AirNow does environment. Zocdoc does healthcare. SeeClickFix does citizen reports. Nobody connects them into one decision. | HIGH | The core differentiator. Requires Intelligence Engine that can join data across schemas and detect cross-domain patterns (e.g., "Transit delay on your route AND air quality alert for your neighborhood → work from home today"). |
| Decision-phrased items (not data points) | Particle/alfred_ deliver summaries. Nobody delivers _decisions_. "Green Line delayed 15 min" is data. "Take the 8:15 instead of 8:00, or work from home — air quality is poor today too" is a decision. | HIGH | Requires structured LLM output with decision templates. Tied to cross-domain fusion. |
| Tap-to-ask from card items (context-aware follow-up) | Perplexity/ChatGPT lack domain-fused city context. DailyCity's "tap any card item to ask about it" with pre-loaded multi-domain context is unique. The LLM already has the full fused data picture. | MEDIUM | Builds on Vercel AI SDK's `useChat`. Each tap passes the card item's fused data as system context for the follow-up query. |
| Community well-being aggregate view ("Planner View") | No consumer app shows anonymized, aggregated community signal back to planners. Citizen reports exist (SeeClickFix, 311 apps) but they're raw tickets, not insight. DailyCity's "this neighborhood is showing elevated stress signals across health + transit + reports this week" is novel. | HIGH | Requires multi-user simulation for demo. Aggregation pipeline + privacy (k-anonymity). The demo value is the "zoom out" beat in the flow. |
| Anomaly / pattern detection with short-horizon prediction | Gem/particle/alfred_ don't do anomaly detection. DailyCity's Intelligence Engine can say "This air quality reading is 3.2σ above your neighborhood's 7-day average" and predict "likely to persist through evening commute." | HIGH | The seed data is designed with embedded anomaly patterns (ADR-0006). Engine must compute rolling statistics, detect deviations, and surface them. |
| Live event injection / re-ranking | No competitor demo shows a system reacting to a synthetic event in real time. The storm injection → card re-rank → planner view reaction is a demo showstopper. | MEDIUM | Requires event bus / state management that triggers re-generation of the card with reprioritized items. |
| Zero-account, local-first architecture | Every competitor requires sign-up. DailyCity's "no accounts ever" approach with local SQLite persistence is radical for an AI app. Privacy as a feature. | LOW | Already decided via ADRs. Local persistence via better-sqlite3. |
| Calm, Pixel OS-inspired aesthetic | Competitors are utilitarian or news-focused. DailyCity's "soft, calm, rounded, pastel" design language communicating "you're taken care of" is a UX differentiator for a product about reducing decision anxiety. | LOW | Design system already defined in PROJECT.md. Motion One + Anime.js for gentle transitions. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real-time push notifications | Users expect alerts for urgent city events | Creates notification fatigue. Undermines the "one morning check" habit. Requires notification infra (out of scope). BBC/Apple Intelligence controversy shows AI push summaries cause real-world harm when wrong. | Surface anomalies in the morning card. For demo: simulated in-app alert that shows on next card open. |
| Social / community feed (comments, sharing, following) | "People want to discuss local issues" | Dilutes the decision-intelligence identity into Nextdoor territory. Moderation hell. Privacy concerns. Already marked out of scope in PROJECT.md. | The Planner View is the community signal — aggregated, anonymized, insight-driven, not social. |
| Full news article reader / deep-dive content | "Give me the full story behind each item" | Defeats the purpose of a briefing (brevity). Creates reading time that the card is designed to eliminate. Competitor data (alfred_) shows users want actions from briefings, not reading assignments. | Tap-to-ask for more detail on specific items. The LLM can elaborate on demand without pulling in full articles. |
| Gamification (streaks, badges, points) | "Make it sticky with rewards" | Habit formation research shows gamification works for fitness/learning, not for information products. Checking a briefing isn't a behavior to gamify — it's a utility. Streaks create anxiety, not calm. | Natural habit formation via consistent morning value. "You feel informed and taken care of" is the reward. |
| Multi-source news aggregation (RSS, external APIs) | "Pull in real headlines from local news" | BBC study: 51% of AI news summaries are inaccurate. Real-time API integration adds infrastructure complexity, API costs, rate limits, and accuracy risk. Violates $0 budget constraint and "simulated data only" scope. | Seeded, deterministic data that the Intelligence Engine reasons over. 100% control over accuracy. Real integrations can come post-demo. |
| Voice / audio briefing (podcast-style morning brief) | "Listen to my briefing while getting ready" | DayStart AI and BriefingAM offer this. Adds TTS complexity, audio processing, and content formatting challenges. Not essential for proving the core concept. | Text card with decision-phrased items is the MVP. Audio is a v2 nice-to-have. |
| Multi-language support | "Serve diverse communities" | Adds i18n infrastructure, translation quality concerns, and LLM prompt complexity. Hackathon scope killer. | English only for demo. Multi-language is post-validation. |
| Planner-side tooling (filters, drill-downs, exports) | "Give planners power tools" | Already out of scope per PROJECT.md. The Planner View is a proof-of-scale beat, not a full product. Building filter UIs, export tools, and drill-down analytics is a separate product. | A single, visually compelling aggregate map view that communicates "here's the community signal" is sufficient for demo. |
| Real streaming data infrastructure | "Show live city data" | Requires API integrations, WebSocket infra, error handling for external dependencies. $0 budget makes this impossible. Violates "simulated/replayed data only" constraint. | Pre-seeded 7-day deterministic data with embedded anomaly patterns (ADR-0006). Simulation is the product for demo. |

## Feature Dependencies

```
Multi-Domain Fusion Engine
    └──requires──> Seed Data Pipeline (7-day data with 5 domains)
    └──requires──> Anomaly Detection Pipeline
                        └──requires──> Seed Data Pipeline

Decision-Phrased Daily Card
    └──requires──> Multi-Domain Fusion Engine
    └──requires──> Onboarding/Personalization (neighborhood, commute, household)
    └──enhances──> Tap-to-Ask Follow-Up (card items become conversation starters)

Tap-to-Ask Follow-Up
    └──requires──> Decision-Phrased Daily Card (context from card items)
    └──requires──> Vercel AI SDK + Gemini integration

Community Well-Being / Planner View
    └──requires──> Multi-User Data Simulation (aggregated from simulated users)
    └──requires──> Leaflet Map (shadcn-map)
    └──enhances──> Live Event Injection (storm triggers planner reaction)

Live Event Injection (Storm Demo)
    └──requires──> Intelligence Engine (re-rank capability)
    └──requires──> Decision-Phrased Daily Card (shows re-ranked items)
    └──enhances──> Community Well-Being View (shows planner reaction)

Onboarding / Personalization
    └──requires──> SQLite persistence (local-only, no accounts)
    └──no dependency──> (must be built first to enable all other features)
```

### Dependency Notes

- **Multi-Domain Fusion Engine requires Seed Data Pipeline:** The engine can't fuse or detect anomalies without data. The seed pipeline (ADR-0006) with its 7 days of 5-domain data with embedded anomaly patterns is the prerequisite for everything.
- **Decision-Phrased Daily Card requires Fusion Engine + Onboarding:** The card needs both fused data AND user context (neighborhood, commute) to generate personalized decision items.
- **Tap-to-Ask enhances the Daily Card:** Follow-up questions inherit the fused data context from the card item, making answers more relevant than a blank-slate chatbot.
- **Live Event Injection requires the Intelligence Engine:** The storm event must trigger re-ranking through the same engine that generates the morning card, demonstrating real-time adaptivity.
- **Community Well-Being requires Multi-User Simulation:** The Planner View needs aggregated data from multiple simulated users to show community-level patterns. This is separate from the individual card.

## MVP Definition

### Launch With (v1 — Hackathon Demo)

Minimum viable product — what's needed to prove the concept end-to-end.

- [ ] **Onboarding flow** — Minimal personalization (neighborhood, commute route, household type). 3 screens, <60 seconds. Essential because all downstream features depend on user context.
- [ ] **7-day Seed Data Pipeline** — Deterministic data across 5 domains with embedded anomaly patterns. The foundation everything runs on. Must be reproducible per ADR-0006.
- [ ] **Multi-Domain Fusion Engine** — Joins data across transit/environment/healthcare/community/reports. Detects anomalies and generates cross-domain insights. The core IP.
- [ ] **Decision-Phrased Daily Card** — Single scrollable card with 3-5 personalized items phrased as decisions. The product's face. Must load instantly from pre-generated cache.
- [ ] **Tap-to-Ask Follow-Up** — Tap any card item to open a chat with that item's fused data as context. Free-form text input also available. Proves the "ask when something doesn't fit the card" value.
- [ ] **Live Storm Injection Demo** — Synthetic event triggers card re-rank. Demonstrates real-time adaptivity. The demo's climax beat.
- [ ] **Planner View (Community Well-Being)** — Aggregated anonymized map view. The "zoom out" closing beat. Shows planners what the community signal looks like.

### Add After Validation (v1.x — Post-Hackathon)

Features to add once core concept is validated.

- [ ] **Multi-day card history** — "What did my card look like yesterday?" Builds user trust and lets them track patterns over time. Trigger: users ask for this within first week.
- [ ] **Personalization refinement** — Users can give feedback on card items ("not relevant to me") to tune future cards. Trigger: users report irrelevant items.
- [ ] **Expanded data domains** — Add public safety, education, local business data. Trigger: demo validates the multi-domain fusion concept.
- [ ] **Real API integrations** — Connect to actual transit/environment/health APIs. Trigger: post-hackathon, when $0 constraint is lifted.
- [ ] **Audio briefing (TTS)** — "Listen to my card while getting ready." Trigger: user demand validated by asking behavior.

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Multi-user accounts / household profiles** — "My partner and I share a household but have different commutes." Requires auth system (currently out of scope).
- [ ] **Planner dashboard with drill-down tools** — Full analytics suite for city planners. A separate product from the consumer DailyCity app.
- [ ] **Multi-language support** — Serve non-English-speaking communities. Requires i18n infrastructure and LLM prompt engineering.
- [ ] **Real push notifications** — Infrastructure-heavy. Only after proving the morning card habit is established.
- [ ] **Third-party integrations (calendar, email)** — Compete with Gemini Daily Brief/alfred_ on personal productivity. Dilutes the city copilot identity.
- [ ] **Community contribution / citizen reporting** — Let users submit reports directly through DailyCity. Conflicts with "no accounts" architecture.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 7-day Seed Data Pipeline | HIGH | MEDIUM | P1 |
| Multi-Domain Fusion Engine | HIGH | HIGH | P1 |
| Decision-Phrased Daily Card | HIGH | HIGH | P1 |
| Onboarding/Personalization | HIGH | LOW | P1 |
| Tap-to-Ask Follow-Up | HIGH | MEDIUM | P1 |
| Live Storm Injection Demo | MEDIUM | MEDIUM | P1 |
| Planner View (Community Well-Being) | MEDIUM | MEDIUM | P1 |
| Card item history | MEDIUM | LOW | P2 |
| Personalization refinement (feedback) | MEDIUM | MEDIUM | P2 |
| Audio briefing (TTS) | LOW | MEDIUM | P3 |
| Real API integrations | HIGH | HIGH | P3 |
| Multi-language | MEDIUM | HIGH | P3 |
| Push notifications | LOW | HIGH | P3 |
| Social feed | LOW | HIGH | ANTI-FEATURE |

**Priority key:**
- P1: Must have for hackathon demo
- P2: Should have, add if time permits or post-demo
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Particle News | Gemini Daily Brief | alfred_ | Citymapper | SeeClickFix | DailyCity |
|---------|--------------|--------------------|--------|------------|-------------|-----------|
| Daily personalized card | AI-summarized news by topic | Email + calendar + Gemini chats | Email + calendar triage with action layer | No — route planning only | No — citizen reports only | **Multi-domain city data fused into decision items** |
| Multi-domain integration | News only (many categories) | Google ecosystem only (Gmail, Calendar) | Email + calendar only | Transit only | Citizen reports only | **5 domains: transit, environment, health, community, reports** |
| Decision-phrasing | No — "here's what happened" | Partially — "here's your priority" | Partially — "draft reply ready" | No — "here's the route" | No — "here's the issue" | **"Here's what to DO about it"** |
| Cross-domain reasoning | No | No | No | No | No | **Yes — fuses across domains** |
| Anomaly detection | No | No | No | No | No | **Yes — statistical deviation alerts** |
| Tap-to-ask follow-up | No — read only | Yes — "More" on items | Yes — inline actions | No | No | **Yes — context-aware chat from card items** |
| Community aggregate view | No | No | No | No | Raw ticket list only | **Anonymized community well-being signal** |
| Privacy model | Account required | Google account required | Account + email connect required | Optional account | Account required | **No accounts. Local SQLite. Zero data leaves device.** |
| Free tier | Free (ad-supported) | Free with Workspace | $24.99/mo | Free | Free | **$0 — Gemini free tier (1500 req/day)** |

## Sources

- **BBC Study on AI News Summarization Accuracy** (Feb 2025): 51% of AI answers to news questions had significant issues; 19% introduced factual errors. https://www.bbc.com/news/articles/c0m17d8827ko — Confidence: HIGH
- **Gemini Daily Brief Product Page**: Features analysis of Google's AI morning briefing product — personalized summaries from Gmail, Calendar, Gemini chats with action layer. https://gemini.google/overview/daily-brief/ — Confidence: HIGH
- **alfred_ "7 Best AI Daily Briefing Tools in 2026"**: Comprehensive competitor comparison including pricing, features, and the "briefing-to-action gap" concept. https://get-alfred.ai/blog/best-ai-daily-briefing-tools — Confidence: HIGH
- **PersonalBriefing.com Features Page**: Feature list for a commercial AI daily briefing email service — customization, scheduling, summarization, privacy. https://personalbriefing.com/features — Confidence: MEDIUM
- **Dropbox Dash "4 Mistakes to Avoid When Summarizing with AI"** (Oct 2025): Identifies skipping critical data, misinterpreting ambiguity, ignoring document structure, and trusting AI without verification as key pitfalls. https://dash.dropbox.com/resources/4-mistakes-when-asking-ai-to-summarize — Confidence: HIGH
- **GovStack "AI as a Copilot in Municipal Services"**: Patterns for AI in government — repetitive task elimination, strategic alignment with citizen needs, data enrichment, intuitive UX. https://www.govstack.com/resources/posts/ai-as-a-copilot-in-municipal-services-enhancing-citizen-engagement/ — Confidence: MEDIUM
- **Aireapps "Use Cases for AI Assistance in City Management"** (May 2025): Comprehensive survey of AI applications in city management — smart infrastructure, traffic optimization, urban planning, citizen services, resource management. https://aireapps.com/articles/use-cases-ai-assistance-city-management/ — Confidence: MEDIUM
- **Mark Mishaev "How I Built an AI-Powered Daily Brief"** (Oct 2025): Practical experience building an AI briefing app — aggregation, summarization, delivery, automation. Key lessons: start simple, user experience over technical complexity. https://mark-mishaev.medium.com/how-i-built-an-ai-powered-daily-brief-that-saves-me-2-hours-every-day-2504a015f79f — Confidence: MEDIUM
- **PROJECT.md**: DailyCity project context — requirements, out of scope, constraints, key decisions. — Confidence: HIGH
- **DailyCity ADRs (0001-0006)**: Technology decisions — Vercel AI SDK, SQLite, Gemini 2.0 Flash, shadcn-map, Motion One + Anime.js, deterministic seed data. — Confidence: HIGH

---

*Feature research for: DailyCity — The Personal City Copilot*
*Researched: 2026-07-03*
