# DailyCity — The Personal City Copilot

> One app a citizen opens every morning like a weather app. It tells you, personalized to your commute, neighborhood, and household, what matters *today* — and lets you ask, when something doesn't fit the card.

---

## 1. Elevator Pitch

DailyCity is an AI-powered decision intelligence app for individuals. Every morning it fuses live city data — transit, environment, healthcare access, community programs, citizen reports — into a short, personal, decision-phrased card: **not** "AQI: 142," but "Air quality is bad near your kid's school, take the indoor route." When something comes up that the card didn't anticipate, the user just asks, and the same intelligence engine answers with real cross-domain reasoning instead of five open browser tabs. Anonymized and aggregated, that same daily signal from thousands of users becomes a live, ground-truth view of community well-being for planners and city stakeholders — closing the loop from individual, to community, to city.

**One sentence to remember:** *DailyCity is the one app a normal person opens every morning to know what matters today in their city — and asks, when something doesn't fit the card.*

---

## 2. Problem This Solves

City and community data is abundant but scattered and inert. A resident today has to check five different sources — a transit app, a news alert, a clinic's website, a city 311 portal, word of mouth — to make small daily decisions that actually affect their well-being. Most people give up and just wing it. Meanwhile, all the small daily uncertainties people are quietly navigating (is the bus late again, is the air bad today, is there a clinic nearby) are themselves a rich, real-time signal about community health that city planners never see, because it's never collected anywhere.

DailyCity solves both sides of this with one system: it removes the daily friction for the individual, and in doing so, generates the aggregate signal the city needs.

---

## 3. Who This Is For

| User | What they get | How often they show up |
|---|---|---|
| **Primary: The Everyday Resident** | A daily personal briefing + on-demand answers for city-related decisions | Daily (card), several times a week (ask) |
| **Secondary: City Planner / Stakeholder** | An aggregated, anonymized view of real community signal, sourced from real daily behavior instead of surveys | Weekly / as-needed |

The resident is the emotional center of the product and the demo. The planner view exists to prove the product satisfies the full "individual → community → city" scope of the problem statement — it is a closing beat, not a second product.

---

## 4. Core Product Pillars

### 4.1 The Daily Card (the front door)
- Opens every morning like checking the weather.
- 3–5 items, ranked by relevance, phrased as **decisions**, not data points.
- Personalized against: neighborhood/commute route, household context (e.g. "has a kid," a stated health need), and stated recurring routines.
- This is the entire reason someone opens the app on day one. Everything else supports this moment.

### 4.2 Ask DailyCity (the extension, not a separate app)
- Every card item is tappable — tap "your bus line has a delay pattern" to ask "will it still be late by 5pm" or "what's a faster alternative today."
- Also accepts free-form questions the card didn't anticipate ("is it safe for my kid to bike today," "will trash pickup happen tomorrow given the storm").
- Deliberately **not** a standalone always-open chat tab. It lives inside the card flow, entered by tapping into something the card already showed you, or by a single "ask anything" entry point beneath the card — never competing with the card as a separate destination.

### 4.3 The Intelligence Engine (invisible, but everything depends on it)
- Continuously ingests and fuses multi-domain data: transit, environment/air quality, healthcare access, community programs, citizen/service reports.
- Runs pattern and anomaly detection (e.g. "this bus line is trending toward a 15-minute delay pattern this week") and short-horizon prediction.
- The user never interacts with this directly — it only shows up as smarter cards and confident, cross-domain Ask answers.
- Its single job: make tomorrow's card smarter than today's, and make every Ask answer feel reasoned, not generic.

### 4.4 Community Well-Being Layer (the differentiator)
- Anonymized, aggregated signal from daily card interactions and Ask conversations flows into a planner-facing view.
- Example: three neighborhoods independently asking about the same air-quality pattern this week becomes a visible spike on the planner dashboard — a real signal, sourced from genuine daily behavior instead of a survey nobody filled out.
- Deliberately kept secondary and simple in the product — a proof point of scale, not a second UI to design in depth.

---

## 5. Feature Breakdown

### 5.1 Current Scope (MVP — must ship for the demo)

**Onboarding**
- Minimal, fast onboarding: neighborhood/commute, one household signal (e.g. "traveling with kids," "have a regular health need"), optional interests (community programs, environment sensitivity, transit reliance).
- No account infrastructure required beyond what's needed to persist personalization for the demo.

**Daily Card**
- Generate 3–5 personalized items per day from at least 3 fused data domains (transit + environment + healthcare/community, minimum).
- At least 2 items must visibly reflect real anomaly/pattern detection, not static lookup (e.g., a delay *pattern building over days*, not just "bus is late today").
- Each item is phrased as a decision or recommendation, never a raw metric.
- Each item is tappable into Ask DailyCity with the relevant context pre-loaded.

**Ask DailyCity**
- Tap-to-ask from any card item, continuing the same context/thread.
- One free-form entry point for questions the card didn't cover.
- At least 2–3 demo-ready questions that require multi-hop reasoning across domains (e.g. weather + sanitation schedule; safety + traffic + time of day).
- Answers are direct and confident — one reasoned sentence, not a list of links.

**Engine**
- A working fusion pipeline across the 3+ chosen data domains.
- Basic anomaly/pattern detection logic (rule-based or model-based — whichever is fastest to make convincingly real).
- Short-horizon prediction on at least one domain (e.g. transit delay trend).

**Community Well-Being / Planner View**
- A simple aggregate view showing anonymized signal volume/pattern across simulated users (e.g. "spike in storm-related questions, concentrated in Ward 4").
- Shown as a brief closing beat in the demo, not a fully separate product experience.

### 5.2 Stretch Scope (if time allows)
- Tomorrow's card visibly adapting based on what the user asked today (closes the personalization loop live).
- A second synthetic "day" in the demo showing an anomaly escalate (mild note on day 1 → clear pattern warning on day 2).
- Card items that resolve themselves proactively (e.g., "your bus is back to normal today" as a positive follow-up).
- Basic notification/reminder simulation for time-sensitive card items (e.g. the health van visiting Thursday).

### 5.3 Explicitly Out of Scope (for this build)
- Full account systems, authentication, multi-device sync.
- Real notification infrastructure (push/SMS) — simulate in-app instead.
- Multi-language support.
- True real-time streaming data infra — simulated/replayed data is expected and acceptable.
- Disaster/emergency response features — deliberately cut; would dilute the "daily driver" identity in favor of a rare-event feature.
- Deep planner-side tooling (filters, drill-downs, exports) — the planner view is a proof-of-scale beat, not a second product.
- Social/community feed features (comments, sharing, following) — not needed for the core loop.

### 5.4 Future Scope (post-hackathon vision, for the "where does this go" close)
- Proactive nudges beyond the morning card (e.g., a mid-day alert only for genuinely high-urgency items).
- Deeper personalization via passive learning from Ask history, without requiring explicit re-onboarding.
- Expansion to more data domains: energy/utility usage, waste pickup, local business/tourism signals, education program matching.
- A verified, opt-in "report" channel where citizens can feed the engine directly (e.g. confirming a pothole, reporting a service issue) rather than only being read from external city data.
- A public, aggregate "city well-being" view — a transparent, privacy-respecting summary of what DailyCity is seeing at scale, viewable by residents themselves, not just planners.
- Partnerships with real city open-data portals and transit/health API providers to replace simulated data with live feeds.

---

## 6. User Flow

### 6.1 Primary Flow — The Daily Habit
1. **Morning: Open app.** Card loads with 3–5 personalized items for today.
2. **Glance.** User reads the card in a few seconds — this is often the entire interaction, and that's by design.
3. **Optional: Tap an item.** Opens Ask DailyCity with that item's context pre-loaded; user can ask a follow-up.
4. **Optional: Free-form ask.** User taps the "ask anything" entry point for something the card didn't cover.
5. **Close app.** No further action required — the value was already delivered.

### 6.2 Secondary Flow — Mid-Day Ask
1. Something unplanned comes up (storm rolls in, appointment question, safety question).
2. User opens the app directly to Ask DailyCity (not the card) — this is the "on-demand utility" mode.
3. Engine reasons across live domains and returns one direct, confident answer.
4. That interaction quietly feeds back into the engine's signal for tomorrow's card and the aggregate view.

### 6.3 Closing Flow — Community Signal (demo-only beat)
1. Multiple simulated users' card interactions and Ask questions accumulate around a shared event (e.g. the storm).
2. The engine detects the aggregate pattern.
3. Planner view surfaces it as a live, ground-truth community signal — completing the loop from individual to city.

---

## 7. System Architecture (Conceptual)

```
                     ┌───────────────────────────┐
                     │      Data Sources          │
                     │  (transit, environment,    │
                     │  healthcare, community      │
                     │  programs, citizen reports) │
                     └─────────────┬───────────────┘
                                   │
                          ┌────────▼─────────┐
                          │   Fusion Layer     │
                          │ (normalize, join,   │
                          │  contextualize)     │
                          └────────┬─────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │   Intelligence Engine          │
                    │  - anomaly / pattern detection │
                    │  - short-horizon prediction     │
                    │  - recommendation generation    │
                    └───────┬───────────────┬─────────┘
                            │               │
                 ┌──────────▼─────┐   ┌─────▼───────────┐
                 │  Daily Card API  │   │  Ask (RAG/NLU)   │
                 │  (personalized,  │   │  conversational   │
                 │   ranked items)  │   │  reasoning layer  │
                 └──────────┬─────┘   └─────┬───────────┘
                            │               │
                            └───────┬───────┘
                                    │
                          ┌─────────▼─────────┐
                          │   Resident App      │
                          │  (card + ask UI)     │
                          └─────────┬─────────┘
                                    │
                        (anonymized, aggregated)
                                    │
                          ┌─────────▼─────────┐
                          │  Planner View        │
                          │  (aggregate signal)   │
                          └───────────────────────┘
```

**Key architectural point for the demo:** the Daily Card and the Ask layer are two *outputs* of the same Intelligence Engine, not two separate systems. Proving this live (e.g. via the storm scenario) is the strongest defense against "isn't this just a chatbot with scheduled notifications?"

---

## 8. Demo Narrative (Beat by Beat)

1. **Open the app.** Show the morning card — three sharp, personal items. Hold this beat; this is the "I would actually use this" moment.
2. **Tap into one card item.** Ask DailyCity picks up the thread naturally ("will the bus still be late by 5?") — proving it's an extension of the card, not a separate feature.
3. **Ask something free-form.** A question the card never anticipated, answered with real cross-domain reasoning.
4. **Introduce a live twist.** Inject a synthetic event (e.g., a storm) and show it affecting an Ask answer in real time.
5. **Zoom out, once, at the end.** Show the planner aggregate view reacting to the same event — "and here's the same signal, at city scale." Ten seconds, not a second demo.

---

## 9. Success Criteria for the Hackathon Submission

The build succeeds if, by the end, a judge can:
- Understand DailyCity's value in one sentence, without needing the pitch deck.
- See a card item that is clearly *not* a static lookup — clearly the product of fused data and pattern/anomaly detection.
- Watch a follow-up question answered with genuine multi-hop reasoning, not a canned response.
- See, in under 15 seconds, that the same engine scales from one person's morning to a city-wide signal.

---

## 10. Design System

**Direction:** Google Pixel OS–inspired — soft, calm, rounded, materially tactile. Nothing sharp, nothing clinical. The product should feel like it's *taking care of you*, not reporting at you.

### 10.1 Shape & Structure
- Generous corner radii throughout — cards, buttons, chips, input fields. Favor large, continuous curves (squircle-like) over simple border-radius rectangles.
- Soft layering: use elevation via soft, diffused shadows and subtle background tint shifts rather than hard borders or heavy drop shadows.
- Generous whitespace and padding — the card should never feel dense or dashboard-like, even though the data behind it is dense.
- Rounded, pill-shaped controls for taps/actions (chips, toggles, the "ask anything" entry point).

### 10.2 Color Palette
- **Light mode:** pastel palette — soft sky blues, muted sage greens, warm blush pinks, soft lavender, off-white/cream backgrounds. High legibility, low saturation, calm contrast (avoid pure black text on pure white — use soft charcoal on warm off-white).
- **Dark mode:** pastel-on-dark — desaturated, muted versions of the same hues sitting on deep neutral (not pure black) backgrounds, so accents still read as soft rather than neon.
- Each data domain (transit, environment, healthcare, community) can have a consistent, muted accent hue used sparingly (a tag, an icon tint) — never as a full-saturation background.
- Status/urgency (e.g. an anomaly worth real attention) should be conveyed through tone of copy and subtle warm accent, not alarming red — keep the calm, "taking care of you" feeling even for warnings.

### 10.3 Typography
- Rounded, humanist sans-serif (Pixel-esque — e.g. Google Sans / Product Sans–like geometry, or a comparable open-source rounded sans such as "Nunito" or "Google Sans Text" alternatives).
- Clear hierarchy: large, friendly headline for the day's top card item; comfortable body size for supporting detail; never dense paragraph blocks — the card should read like short, kind sentences.

### 10.4 Motion & Animation
- **GSAP** — primary animation engine for card entrance (soft stagger-in of the 3–5 daily items), micro-interactions (tap feedback, expanding a card item into the Ask thread), and the "engine reacting" moment (e.g. a card item subtly re-flowing when new data changes it).
- **Barba.js** — page/view transitions between the Daily Card view, the Ask conversation view, and the Planner view — smooth, continuous transitions rather than hard cuts, reinforcing that these are one connected system, not separate apps.
- **Motion (Motion One / motionjs)** — lightweight, performant micro-animations for everyday UI feedback (button press, toggle, chip selection) where GSAP would be overkill.
- **Anime.js** — used for expressive, self-contained moments: the "aha" reveal on first open, the anomaly-building visualization (e.g. a pattern gradually intensifying across days), and the closing planner-view beat where aggregate signal animates into view.
- **Principle across all motion:** soft easing curves (ease-out, gentle overshoot where appropriate), never abrupt or mechanical — motion should feel like the app is calmly responding to you, echoing the Pixel OS feel of fluid, organic transitions.

### 10.5 Iconography & Imagery
- Rounded, friendly iconography consistent with the corner-radius language — avoid sharp geometric icon sets.
- Avoid literal "dashboard" visual language (gauges, hard-edged charts) in the resident-facing views; reserve any chart-like visuals for the planner view only.

---

## 11. Data Domains Reference (for the Engine)

| Domain | Example signals | Example card output |
|---|---|---|
| Transit | Delay patterns, route disruptions, schedule changes | "Your bus line has a 15-min delay pattern building this week" |
| Environment | Air quality, weather, heat/flood risk | "Air quality is bad near your kid's school, consider the indoor route" |
| Healthcare access | Clinic wait times, mobile health van schedules, walk-in availability | "A community health van is at your block Thursday" |
| Community programs | Eligibility changes, new local programs, enrollment windows | "A new after-school program near you opens enrollment this week" |
| Citizen/service reports | 311-style reports, sanitation schedules, service disruptions | "Trash pickup may shift a day given the storm" |

---

## 12. Open Questions to Resolve Before/During Build

- What exact personalization inputs are collected at onboarding, and how minimal can that be while still making the card feel tailored from day one?
- What's the simplest credible way to simulate/replay realistic multi-day data so an anomaly can visibly "build" across the demo?
- Exact wording/tone guidelines for card copy — should be finalized as a small style guide so every card item reads consistently "kind and direct," not robotic.
- Precise scripted questions for the Ask demo — chosen specifically to require multi-hop reasoning across at least 2 domains each.

---

## 13. One-Line Summary (for README/submission blurb)

**DailyCity is the one app a normal person opens every morning to know what matters today in their city — and asks, when something doesn't fit the card — powered by the same intelligence engine that turns everyday questions into real community insight.**
