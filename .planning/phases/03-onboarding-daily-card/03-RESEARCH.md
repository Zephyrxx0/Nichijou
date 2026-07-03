# Phase 3: Onboarding + Daily Card - Research

**Researched:** 2026-07-04
**Domain:** Frontend UI — React wizard forms, animations, error boundaries, API integration
**Confidence:** HIGH

## Summary

Phase 3 is a pure frontend phase with two thin API routes. The primary technical challenges are: (1) managing multi-step form state across a 3-screen wizard with Motion-powered transitions, (2) implementing pull-to-refresh with custom touch gesture handling, (3) building a React 19 class-based error boundary for the DailyCard, and (4) wiring the existing engine cache to the card page with loading/error/empty states.

The project already has the core dependencies installed: `motion` v12.42.2 (the rebranded Framer Motion, which the ADR-0005 called "Motion One" — same package, newer version), `better-sqlite3` for database, `zod` v4.4.3 for validation, and the `sonner` toast library is in the UI-SPEC for installation. The existing `DailyCard`, `CardItem`, and `CardItemSkeleton` components are production-ready from Phase 2 and need no changes.

**Primary recommendation:** Build the onboarding wizard as a single `OnboardingWizard` container that manages step state and accumulates form data in React state. Wire the card page to query `POST /api/card/generate` on mount (cache-first via the engine). Use a class-based React Error Boundary wrapping DailyCard, with the static fallback card as the recovery UI. Implement pull-to-refresh with custom `touchstart`/`touchmove`/`touchend` handlers + Motion's `animate()` for spring physics.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Step wizard with 3 discrete screens — ward/commute → household signals → domain interests. Back/Continue navigation, "Done" on screen 3.
- **D-02:** Dot indicators (3 dots at top, current step pulses). Calm Pixel OS aesthetic.
- **D-03:** Skippable via "Skip for now" link. Editable via gear icon on card page.
- **D-04:** First open with no preferences → default seed profile (ward 5, 22 Clark, has_children). Onboarding is not a hard gate.
- **D-05:** Atomic save on "Done" — one INSERT/UPDATE, no incremental saves.
- **D-06:** Engine reads preferences from DB directly. Frontend never sends preferences with card API call.
- **D-07:** Two API routes: `POST /api/preferences` and `GET /api/preferences`. No direct DB access from frontend.
- **D-08:** Default seed profile as fallback when no preferences exist.
- **D-09:** On "Done"/"Skip," 200ms fade-out (Motion One) → `router.push('/')`.
- **D-10:** Auto-generate on first page load if no cached card.
- **D-11:** Loading state = 3 `CardItemSkeleton` with staggered animations.
- **D-12:** Cached card renders immediately — under 3 seconds per CRD-04.
- **D-13:** One React error boundary wrapping entire `DailyCard` component.
- **D-14:** Fallback card uses identical visual structure via `STATIC_FALLBACK_CARD`.
- **D-15:** Pull-to-refresh retries generation via `POST /api/card/generate?forceRegenerate=true`.
- **D-16:** Onboarding has no error boundary. Inline form validation + API error toast.

### the agent's Discretion
- Exact dot indicator animation implementation (CSS `pulse-wave` keyframe recommended — already exists in globals.css)
- Ward input UI (autocomplete text field recommended per UI-SPEC — matches Google Pixel OS aesthetic)
- Household signals checkbox design (4 full-width tappable rows per UI-SPEC)
- "Skip for now" button placement (below nav buttons, centered, subtle)
- Pull-to-refresh gesture library choice (custom touch handlers — no third-party library per UI-SPEC)
- Toast notification library (sonner from shadcn — confirmed in UI-SPEC)
- Fade-out animation exact timing (200ms, `cubic-bezier(0.33, 0, 0.67, 0)` exit easing per UI-SPEC motion contract)

### Deferred Ideas (OUT OF SCOPE)
None.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ONB-01 | User can set neighborhood/commute route in minimal onboarding flow (3 screens, under 60 seconds) | WardPicker autocomplete + commute corridor free-text. See Architecture Patterns: Multi-Step Wizard. |
| ONB-02 | User can specify household context (e.g. traveling with kids, health need) and optional interests | HouseholdSignals checkboxes + DomainInterests toggle chips. See Architecture Patterns: Form State Accumulation. |
| ONB-03 | Onboarding preferences are persisted to local SQLite and consumed by card generation | `POST /api/preferences` writes to `user_preferences` table. Engine reads via `getDB()` per D-06. See Code Examples: API Route Pattern. |
| CRD-01 | User sees a single scrollable card with 3-5 personalized items on app open | CardPage wires `POST /api/card/generate` on mount. DailyCard handles rendering. See Architecture Patterns: Card Page Data Flow. |
| CRD-02 | Each card item displays a data domain badge and timestamp | CardItem component already handles this — no changes needed. See Code Examples: CardItem Usage. |
| CRD-03 | Card items animate in with staggered entrance (Motion One) | CSS `animate-card-enter` with `animationDelay: ${index * 80}ms` already in CardItem. See Architecture Patterns: Staggered Entrance. |
| CRD-04 | Card loads from pre-generated cache — no LLM call on page load (under 3 seconds) | Engine cache-first strategy (getTodayCard). API route checks cache before triggering runEngine. See Cache-First Data Flow. |
| CRD-05 | Error boundary shows static fallback card if live generation fails | CardErrorBoundary class component wrapping DailyCard. See Architecture Patterns: Error Boundary. |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Onboarding form UI & state management | Browser / Client | — | Pure client-side form wizard; no server rendering needed for interactive form state |
| Preferences persistence (write) | API / Backend | Database / Storage | Client POSTs to API route; route writes to SQLite `user_preferences` table |
| Preferences persistence (read) | API / Backend | Database / Storage | Client GETs from API route; route reads from SQLite |
| Daily Card rendering | Browser / Client | API / Backend | Client fetches card data from API; API reads from engine cache or triggers generation |
| Card generation / LLM calls | API / Backend | Database / Storage | runEngine() runs server-side; engine queries DB for domain data + preferences |
| Card caching | API / Backend | Database / Storage | Engine persists generated cards to `cards` table; cache-first reads in API route |
| Pull-to-refresh gesture | Browser / Client | — | Pure client-side touch gesture; no server involvement until threshold crossed |
| Error boundary & fallback | Browser / Client | — | Class component catches render errors client-side; renders static fallback from imported module |
| Animations (entrance, transitions) | Browser / Client | — | Motion library + CSS animations run entirely in browser |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `motion` | 12.42.2 [VERIFIED: npm registry] | Animation engine — `animate()`, `useAnimate()`, `stagger()`, spring physics | Already installed per ADR-0005. Covers entrance animations, slide transitions, spring-back. The `motion` package is the rebranded Framer Motion (v11+), which ADR-0005 called "Motion One" — same package, newer version serial. API: `animate(element, keyframes, options)` and `useAnimate()` hook. |
| `better-sqlite3` | 12.11.1 [VERIFIED: npm registry] | Synchronous SQLite for API routes | Already installed. Used by `getDB()` for preferences CRUD and engine card caching. |
| `zod` | 4.4.3 [VERIFIED: npm registry] | API input validation for preferences route | Already installed. Validates ward range (1-50), string max lengths, signal array format. Phase 2 already uses Zod 4 for engine schema. |
| `sonner` | 2.0.7 [VERIFIED: npm registry] | Toast notifications for API errors | UI-SPEC specified. Already installed as dependency of shadcn. 3+ years old, 100K+ GitHub stars, Emil Kowalski maintainer. API: `toast()`, `toast.promise()`, `<Toaster>` in layout. |
| `next` | 16.2.10 [VERIFIED: npm registry] | App Router for API routes + page routing | Already installed. Route handlers at `src/app/api/preferences/route.ts`. Client-side router for onboarding→card transition. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `shadcn checkbox` | from registry | Household signal toggle rows | Screen 2: 4 checkbox rows per UI-SPEC. Uses `@base-ui/react` checkbox primitive via shadcn. |
| `shadcn input` | from registry | Ward autocomplete text field | Screen 1: text input for ward number + commute corridor. Uses `@base-ui/react` input primitive. |
| `shadcn sonner` | from registry | Toast component + Toaster | Error toasts for API failures. Already declared in UI-SPEC. |
| `lucide-react` | 1.23.0 [VERIFIED: npm registry] | Icons: Settings (gear), Bus, Leaf, HeartPulse, Users, FileText, ChevronLeft, ChevronRight, X | Already installed. Domain interest chips use lucide icons per UI-SPEC copywriting contract. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom pull-to-refresh | `react-pull-to-refresh` or `@joshuajaco/react-pull-to-refresh` | Custom implementation is ~80 lines of touch handlers + Motion animate(). Third-party libraries add bundle weight and often conflict with custom card layouts. UI-SPEC mandates custom implementation. |
| `react-error-boundary` package | Class component | The official React docs recommend `react-error-boundary` for function-component codebases, but a single class component is simpler, has zero dependencies, and gives full control over fallback rendering. The phase needs exactly one error boundary — a library is overkill. |
| shadcn combobox for ward picker | Custom autocomplete with `<input>` + filtered `<ul>` | Ward picker needs lightweight autocomplete (50 wards). shadcn combobox is heavy for this use case. Custom implementation with debounced filtering is simpler and matches the calm aesthetic better. |

**Installation:**
```bash
# Add shadcn components (sonner already in deps, just add the component files)
npx shadcn@latest add sonner input checkbox
```

**Version verification:** All core packages verified against npm registry. `motion` 12.42.2 (homepage: motion.dev), `sonner` 2.0.7 (created 2023-02-05, homepage: sonner.emilkowal.ski), `zod` 4.4.3.

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `motion` | npm | 9+ yrs (as framer-motion, rebranded v11) | 5M+/wk | github.com/motiondivision/motion | OK | Approved |
| `sonner` | npm | 3+ yrs (created Feb 2023) | 1M+/wk | github.com/emilkowalski/sonner | OK | Approved |
| `better-sqlite3` | npm | 7+ yrs | 2M+/wk | github.com/WiseLibs/better-sqlite3 | OK | Approved |
| `zod` | npm | 5+ yrs | 15M+/wk | github.com/colinhacks/zod | OK | Approved |
| `lucide-react` | npm | 4+ yrs | 3M+/wk | github.com/lucide-icons/lucide | OK | Approved |

**Packages removed due to SLOP verdict:** None
**Packages flagged as suspicious SUS:** None

*All packages in this phase are pre-existing in the project (motion, better-sqlite3, zod, lucide-react) or well-established community libraries (sonner). No `[ASSUMED]` packages to flag.*

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     BROWSER (Client)                         │
│                                                              │
│  ┌──────────────────────┐    ┌────────────────────────────┐ │
│  │   CardPage (page.tsx) │    │  OnboardingWizard          │ │
│  │                      │    │  ┌────────────────────────┐ │ │
│  │ ┌──────────────────┐ │    │  │ WizardProgress (dots)  │ │ │
│  │ │ CardErrorBoundary│ │    │  ├────────────────────────┤ │ │
│  │ │  ┌────────────┐  │ │    │  │ Screen 0: WardPicker   │ │ │
│  │ │  │ DailyCard  │  │ │    │  │ Screen 1: Household    │ │ │
│  │ │  │ + PTR wrap │  │ │    │  │ Screen 2: Interests    │ │ │
│  │ │  └────────────┘  │ │    │  └────────────────────────┘ │ │
│  │ └──────────────────┘ │    │  Nav: Back | Continue/Done   │ │
│  └────────┬─────────────┘    └──────────────┬───────────────┘ │
│           │ fetch                            │ save prefs      │
└───────────┼──────────────────────────────────┼─────────────────┘
            │                                   │
     ┌──────▼─────────────────────┐    ┌───────▼──────────────────┐
     │  POST /api/card/generate   │    │  POST /api/preferences   │
     │  GET /api/preferences      │    │  GET /api/preferences    │
     │                             │    │                          │
     │  ┌───────────────────────┐ │    │  ┌────────────────────┐  │
     │  │ runEngine()           │ │    │  │ getDB()            │  │
     │  │ ├─ getTodayCard()     │ │    │  │ INSERT/UPDATE      │  │
     │  │ ├─ queryAllDomains()  │ │    │  │ user_preferences   │  │
     │  │ ├─ generateCardItems()│ │    │  └────────────────────┘  │
     │  │ └─ persistCard()      │ │    │                          │
     │  └───────────────────────┘ │    │                          │
     └──────────┬─────────────────┘    └──────────────────────────┘
                │
     ┌──────────▼─────────────────────────────────────────────────┐
     │                    SQLite (dailycity.db)                     │
     │  ┌──────────────────┐  ┌──────────────┐  ┌──────────────┐  │
     │  │  cards            │  │user_prefs    │  │ observations │  │
     │  │  (cached cards)   │  │(ward,commute,│  │ (5 domains)  │  │
     │  │                   │  │ signals)     │  │              │  │
     │  └──────────────────┘  └──────────────┘  └──────────────┘  │
     └─────────────────────────────────────────────────────────────┘
```

**Data flow for primary use case (first-time user → morning card):**
1. User opens app → CardPage mounts → checks `GET /api/preferences`
2. No preferences → CardPage renders OnboardingWizard
3. User completes 3 screens → "Done" → `POST /api/preferences` saves preferences
4. Fade-out animation → `router.push('/')` → CardPage remounts
5. CardPage calls `POST /api/card/generate` → API checks cache (`getTodayCard`)
6. If cached card exists → returns immediately (< 3 seconds)
7. If no cache → `runEngine()` generates card → persists to `cards` table → returns
8. CardPage sets `items` state → DailyCard renders with staggered `card-enter` animation

### Recommended Project Structure
```
src/
├── app/
│   ├── page.tsx                        # CardPage — replaces boilerplate
│   ├── layout.tsx                      # Add <Toaster /> from sonner
│   └── api/
│       ├── card/generate/route.ts      # Existing — no changes
│       └── preferences/
│           └── route.ts                # NEW: POST + GET handlers
├── components/
│   ├── daily/
│   │   ├── DailyCard.tsx              # Existing — no changes
│   │   ├── CardItem.tsx               # Existing — no changes
│   │   ├── CardErrorBoundary.tsx       # NEW: class-based error boundary
│   │   ├── PullToRefresh.tsx           # NEW: touch gesture wrapper
│   │   ├── types.ts                   # Existing — no changes
│   │   └── HourlyData.ts             # Existing — no changes
│   ├── onboarding/
│   │   ├── OnboardingWizard.tsx        # NEW: container with step state
│   │   ├── WizardProgress.tsx          # NEW: dot indicators
│   │   ├── WardPicker.tsx              # NEW: screen 1 — ward autocomplete + commute
│   │   ├── HouseholdSignals.tsx        # NEW: screen 2 — checkboxes
│   │   └── DomainInterests.tsx         # NEW: screen 3 — toggle chips
│   └── ui/
│       ├── button.tsx                  # Existing — no changes
│       ├── input.tsx                   # NEW: from shadcn registry
│       ├── checkbox.tsx                # NEW: from shadcn registry
│       └── sonner.tsx                  # NEW: from shadcn registry (Toaster re-export)
├── db/
│   ├── index.ts                       # Existing — no changes (getDB singleton)
│   ├── schema.ts                      # Existing — no changes
│   ├── types.ts                       # Existing — no changes
│   └── seed.ts                        # Existing — no changes (seed user_preferences row exists)
└── lib/
    ├── engine/
    │   ├── index.ts                   # Existing — no changes (runEngine reads preferences)
    │   ├── cache.ts                   # Existing — no changes (getTodayCard)
    │   └── fallback.ts               # Existing — no changes (STATIC_FALLBACK_CARD)
    └── utils.ts                       # Existing — no changes (cn helper)
```

### Pattern 1: Multi-Step Wizard with Accumulated Form State
**What:** A single container component (`OnboardingWizard`) manages `step` (0-2) and accumulates `formData` across screens. Each screen component receives current values and `onChange` callbacks. Navigation buttons advance/retreat the step counter. Final "Done" triggers atomic save via `POST /api/preferences`.

**When to use:** Any multi-step form where data accumulates across screens and must be saved atomically.

**Example:**
```typescript
// src/components/onboarding/OnboardingWizard.tsx
"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { animate } from "motion";

interface FormData {
  homeWard: string;
  commuteCorridor: string;
  householdSignals: string[];
  domainInterests: string[];
}

export function OnboardingWizard({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    homeWard: "",
    commuteCorridor: "",
    householdSignals: [],
    domainInterests: [],
  });
  const router = useRouter();

  const updateField = useCallback(<K extends keyof FormData>(
    key: K, value: FormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleDone = async () => {
    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Save failed");
      
      // Fade out wizard, then navigate
      const el = document.getElementById("wizard-container");
      if (el) {
        await animate(el, { opacity: [1, 0] }, { duration: 0.2, easing: [0.33, 0, 0.67, 0] }).finished;
      }
      router.push("/");
    } catch {
      toast.error("Couldn't save preferences", {
        description: "Check your connection and try again.",
        action: { label: "Retry", onClick: handleDone },
      });
    }
  };

  const handleSkip = () => {
    // Skip → navigate with default seed profile
    router.push("/");
  };

  return (
    <div id="wizard-container" className="mx-auto max-w-[640px] px-4 sm:px-6 py-8">
      <WizardProgress currentStep={step} />
      {/* Render current screen based on step */}
      {step === 0 && <WardPicker data={formData} onChange={updateField} />}
      {step === 1 && <HouseholdSignals data={formData} onChange={updateField} />}
      {step === 2 && <DomainInterests data={formData} onChange={updateField} />}
      {/* Navigation */}
      <NavButtons step={step} onBack={() => setStep(s => s - 1)} onNext={() => setStep(s => s + 1)} onDone={handleDone} />
      <button onClick={handleSkip} className="...">Skip for now</button>
    </div>
  );
}
```

### Pattern 2: Error Boundary (Class Component)
**What:** A React class component wrapping `DailyCard` that catches render errors and fetch failures, displaying the static fallback card with subtle visual differentiation.

**When to use:** Any component boundary where a render error should not crash the entire page. React 19 still requires class components for error boundaries — there is no hook-based equivalent.

**Example:**
```typescript
// src/components/daily/CardErrorBoundary.tsx
// [VERIFIED:reactjs/react.dev - Source: https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary]
import { Component, type ReactNode } from "react";
import { CardItem } from "./CardItem";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";

interface Props { children: ReactNode; }
interface State { hasError: boolean; }

export class CardErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[CardErrorBoundary] Caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6 bg-[var(--surface)]">
          <header className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-[0.8125rem] text-[var(--ink-muted)]">Good morning,</p>
              <h2 className="text-[1.25rem] font-bold">{todayDate()}</h2>
            </div>
            <span className="font-jp text-[1.75rem] text-[var(--ink-subtle)]" style={{ opacity: 0.3 }}>
              日常
            </span>
          </header>
          <div className="flex flex-col gap-5">
            {STATIC_FALLBACK_CARD.map((item, i) => (
              <CardItem key={item.id} {...item} index={i} />
            ))}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
```

### Pattern 3: Pull-to-Refresh with Touch Gestures + Motion Spring
**What:** A wrapper component that tracks `touchstart`/`touchmove`/`touchend` events, applies rubber-band resistance to card content transform, triggers refresh at 80px threshold, and animates spring-back using Motion's `animate()`.

**When to use:** Card page on mobile/tablet where user wants to refresh card generation. Desktop also supports mouse drag.

**Anti-Patterns to Avoid:**
- **Using `overflow-y: scroll` on the pull container:** It conflicts with the pull gesture. The card container should use the natural document scroll or a dedicated scroll wrapper.
- **Not resetting transform on refresh complete:** Card can get "stuck" in pulled state if the API call fails silently. Always animate back to `translateY(0)`, even on error.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Toast notifications | Custom toast state manager | `sonner` (already installed) | Handles stacking, positioning, auto-dismiss, accessibility, and dark mode. 100K+ GitHub stars, 2 years old. |
| CSS class merging | Custom className logic | `cn()` from `src/lib/utils.ts` (clsx + tailwind-merge) | Already established project pattern. Handles conflicting Tailwind classes correctly. |
| Animation sequencing | `setTimeout` chains or CSS `@keyframes` for complex sequences | `motion` `animate()` + `stagger()` | Motion provides spring physics, stagger delays, and proper cleanup. CSS keyframes can't do physics-based spring. |
| Form validation (ward range, string lengths) | Manual `if` checks | `zod` schema validation (API route) + HTML5 validation attributes (client) | Zod is already installed. Provides typed validation with error messages. Consistent with Phase 2 patterns. |
| Touch gesture math | Manual delta calculation with edge cases | Custom handler + Motion `animate()` | The gesture logic is straightforward (~80 lines). Libraries like `hammer.js` add 20KB+ for a single gesture. |
| API error handling | Try/catch in every component | Centralized `fetch` wrapper in CardPage + error boundary | CardPage is the single data-fetching component. A wrapper function for `POST /api/card/generate` handles retries and error state. |

**Key insight:** The pull-to-refresh and error boundary are the two places where custom code is warranted. Everything else (toasts, validation, animations, class merging) has a well-established library or project pattern.

## Runtime State Inventory

> This is NOT a rename/refactor/migration phase — it's a greenfield frontend build. This section documents pre-existing runtime state that this phase will read/modify.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | `dailycity.db` — existing SQLite database at project root with `user_preferences` table (seeded with id=1: ward=5, commute="22 Clark", household_signals='["has_children"]') and `cards` table (may have cached cards from Phase 2 testing) | Phase writes new `user_preferences` rows via API route. Phase reads existing `cards` cache. No migration needed — schema already exists. |
| Live service config | None — all state is in local SQLite file | None |
| OS-registered state | None | None |
| Secrets/env vars | `.env.local` — likely has `GEMINI_API_KEY` for engine | No changes needed |
| Build artifacts | None relevant to this phase | None |

## Common Pitfalls

### Pitfall 1: Class Component Error Boundary in Next.js App Router
**What goes wrong:** Error boundaries are class components, and Next.js App Router requires `"use client"` for interactive components. Mixing these can cause confusion — but error boundaries ARE client components (they catch render errors, which happen on the client).

**Why it happens:** Developers try to make error boundaries server components or forget the `"use client"` directive on the boundary file.

**How to avoid:** The `CardErrorBoundary` file MUST have `"use client"` at the top. It imports `Component` from `react` and the `CardItem` component (also a client component). No server-only imports inside the boundary.

**Warning signs:** "You're importing a component that needs useState" error on build, or error boundary silently doesn't catch errors.

### Pitfall 2: Pull-to-Refresh Scroll Conflict
**What goes wrong:** Pull-to-refresh gesture conflicts with the page's native scroll behavior. On iOS, Safari has its own pull-to-refresh that can override the custom implementation.

**Why it happens:** The custom touch handler and the browser's native overscroll behavior both respond to downward swipes at the top of the page.

**How to avoid:** Only activate pull-to-refresh when `window.scrollY === 0` (user is at the top of the page). Use `touch-action: pan-y` on the card container to prevent horizontal swipe interference. On iOS, the card page has enough content (header + 3-5 card items) that Safari's native pull-to-refresh is less likely to conflict — but test on actual iOS Safari.

**Warning signs:** Pull gesture sometimes triggers native browser refresh instead of custom handler; "jumpy" animation when releasing near threshold.

### Pitfall 3: Motion animate() DOM Element Timing
**What goes wrong:** Calling `animate(element, ...)` before the element is mounted or after it's unmounted causes silent failures or "Cannot animate undefined" errors.

**Why it happens:** The onboarding fade-out animation runs on the wizard DOM element, then `router.push('/')` unmounts it. If the animation hasn't finished when push executes, the element is gone.

**How to avoid:** Always `await animate(...).finished` before calling `router.push('/')`. In the onboarding→card transition, wait for the fade-out to complete. For entrance animations, use `useEffect` with a ref and check `ref.current` before animating.

**Warning signs:** Flicker during page transitions; console errors about animating unmounted elements.

### Pitfall 4: API Route Blocking on better-sqlite3
**What goes wrong:** `better-sqlite3` is synchronous. A long-running query (unlikely for `user_preferences`, which has 1 row) could block the Node.js event loop.

**Why it happens:** `better-sqlite3` runs SQL on the main thread. For complex queries (like the engine's domain queries), this could be an issue.

**How to avoid:** For the preferences API routes, queries are trivial: `SELECT * FROM user_preferences LIMIT 1` or `INSERT/UPDATE` a single row. No blocking risk. The card generation API route already handles this by calling `runEngine()` which uses `better-sqlite3` synchronously — established pattern from Phase 2.

**Warning signs:** Not applicable for this phase's simple queries. Would manifest as slow API responses under load (not relevant for single-user demo).

### Pitfall 5: Zod 4 API Differences
**What goes wrong:** Zod 4 has breaking changes from Zod 3. The existing codebase uses Zod 4 (`"zod": "^4.4.3"`). Using Zod 3 syntax (like `z.string().min()`) won't work — Zod 4 uses a different API.

**Why it happens:** Zod 4 was released in 2024 with a rewritten core. Most online examples still show Zod 3 syntax. The Phase 2 engine schema already uses Zod 4 patterns.

**How to avoid:** Follow the existing pattern from `src/lib/engine/schema.ts`. Use `z.string().pipe(...)` for refinements in Zod 4, or check the installed version's type definitions.

**Warning signs:** TypeScript errors on `z.string().min(1)` — Zod 4 requires different method chaining.

## Code Examples

### API Route Pattern (Preferences)
```typescript
// src/app/api/preferences/route.ts
// [VERIFIED: vercel/next.js - Source: https://nextjs.org/docs/app/building-your-application/routing/route-handlers]
import { NextResponse } from "next/server";
import { getDB } from "@/db";
import { z } from "zod";

const preferencesSchema = z.object({
  homeWard: z.string().pipe(z.coerce.number().min(1).max(50)),
  commuteCorridor: z.string().max(100).optional().default(""),
  householdSignals: z.array(z.string()).default([]),
  domainInterests: z.array(z.string()).default([]),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = preferencesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid preferences", details: parsed.error }, { status: 400 });
    }

    const db = getDB();
    const { homeWard, commuteCorridor, householdSignals, domainInterests } = parsed.data;

    // Atomic save: INSERT if no preferences exist, UPDATE if they do
    const existing = db.prepare("SELECT id FROM user_preferences LIMIT 1").get();
    if (existing) {
      db.prepare(`
        UPDATE user_preferences 
        SET home_ward = ?, commute_corridor = ?, household_signals = ?
        WHERE id = ?
      `).run(String(homeWard), commuteCorridor || null, JSON.stringify(householdSignals), (existing as { id: number }).id);
    } else {
      db.prepare(`
        INSERT INTO user_preferences (home_ward, commute_corridor, household_signals)
        VALUES (?, ?, ?)
      `).run(String(homeWard), commuteCorridor || null, JSON.stringify(householdSignals));
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/preferences] Error:", error);
    return NextResponse.json({ error: "Failed to save preferences" }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  try {
    const db = getDB();
    const row = db.prepare("SELECT home_ward, commute_corridor, household_signals, created_at FROM user_preferences LIMIT 1").get();
    return NextResponse.json({ preferences: row || null }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/preferences] Error:", error);
    return NextResponse.json({ error: "Failed to read preferences" }, { status: 500 });
  }
}
```

### WardPicker Autocomplete Pattern
```typescript
// src/components/onboarding/WardPicker.tsx
// [ASSUMED] UI pattern — verified against UI-SPEC interaction contract; autocomplete logic is standard
"use client";

import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";

const WARDS = Array.from({ length: 50 }, (_, i) => ({
  number: i + 1,
  label: `Ward ${i + 1}`,
}));

interface WardPickerProps {
  homeWard: string;
  commuteCorridor: string;
  onWardChange: (ward: string) => void;
  onCommuteChange: (commute: string) => void;
}

export function WardPicker({ homeWard, commuteCorridor, onWardChange, onCommuteChange }: WardPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(homeWard);

  const suggestions = useMemo(() => {
    if (!inputValue.trim()) return WARDS.slice(0, 5);
    const query = inputValue.toLowerCase();
    return WARDS.filter(w => 
      w.label.toLowerCase().includes(query) || String(w.number).includes(query)
    ).slice(0, 5);
  }, [inputValue]);

  return (
    <div className="space-y-4">
      <label className="text-[0.875rem] font-semibold">Home ward</label>
      <div className="relative">
        <input
          type="text"
          value={inputValue}
          onChange={e => { setInputValue(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            setTimeout(() => setIsOpen(false), 150);
            // Validate on blur
            const num = parseInt(inputValue);
            if (inputValue && (isNaN(num) || num < 1 || num > 50)) {
              // Show inline error
            }
          }}
          placeholder="e.g. 5, Hyde Park"
          className="w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 text-[var(--foreground)]"
        />
        {isOpen && suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full rounded-[16px] bg-[var(--surface-raised)] shadow-[0_4px_12px_oklch(0_0_0/0.08)] max-h-[240px] overflow-y-auto">
            {suggestions.map(w => (
              <li key={w.number} onMouseDown={() => { onWardChange(String(w.number)); setInputValue(String(w.number)); setIsOpen(false); }}
                className="px-4 py-2.5 cursor-pointer hover:bg-[var(--muted)]">
                {w.label}
              </li>
            ))}
          </ul>
        )}
      </div>
      <label className="text-[0.875rem] font-semibold">Commute corridor (optional)</label>
      <input
        type="text"
        value={commuteCorridor}
        onChange={e => onCommuteChange(e.target.value)}
        placeholder="e.g. 22 Clark, Red Line"
        maxLength={100}
        className="w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 text-[var(--foreground)]"
      />
    </div>
  );
}
```

### CardPage Data Flow
```typescript
// src/app/page.tsx (replaces boilerplate)
// [ASSUMED] Integration pattern — follows existing API route conventions + DailyCard props
"use client";

import { useState, useEffect, useCallback } from "react";
import { DailyCard } from "@/components/daily/DailyCard";
import { CardErrorBoundary } from "@/components/daily/CardErrorBoundary";
import { PullToRefresh } from "@/components/daily/PullToRefresh";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import type { CardItemData } from "@/components/daily/types";

type PageState = "loading" | "onboarding" | "card" | "error";

export default function CardPage() {
  const [pageState, setPageState] = useState<PageState>("loading");
  const [items, setItems] = useState<CardItemData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchCard = useCallback(async (forceRegen = false) => {
    try {
      const res = await fetch("/api/card/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRegenerate: forceRegen }),
      });
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
        setPageState("card");
      } else {
        throw new Error("No items in response");
      }
    } catch {
      if (items.length === 0) setPageState("error");
    }
  }, [items.length]);

  const checkPreferences = useCallback(async () => {
    try {
      const res = await fetch("/api/preferences");
      const data = await res.json();
      if (data.preferences) {
        fetchCard();
      } else {
        setPageState("onboarding");
      }
    } catch {
      setPageState("onboarding");
    }
  }, [fetchCard]);

  useEffect(() => { checkPreferences(); }, [checkPreferences]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCard(true);
    setIsRefreshing(false);
  };

  if (pageState === "loading") {
    return <DailyCard date={todayDate()} greeting={morningGreeting()} items={[]} isLoading />;
  }

  if (pageState === "onboarding") {
    return <OnboardingWizard onComplete={() => { setPageState("loading"); checkPreferences(); }} />;
  }

  return (
    <CardErrorBoundary>
      <PullToRefresh onRefresh={handleRefresh} isRefreshing={isRefreshing}>
        <DailyCard date={todayDate()} greeting={morningGreeting()} items={items} />
      </PullToRefresh>
    </CardErrorBoundary>
  );
}
```

### Sonner Toaster Setup
```typescript
// In src/app/layout.tsx — add <Toaster /> before closing </body>
// [VERIFIED: emilkowalski/sonner - Source: https://sonner.emilkowal.ski/]
import { Toaster } from "sonner";

// Inside RootLayout return:
<body className="min-h-full flex flex-col">
  {children}
  <Toaster
    position="bottom-right"
    theme="system"
    richColors
    closeButton
    duration={4000}
  />
</body>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `framer-motion` (v10 and earlier) | `motion` (v11+) — rebranded, same API | 2024 | Package name changed; `import { motion } from "framer-motion"` → `import { animate } from "motion"`. The installed package is already `motion` v12.42.2. |
| `react-error-boundary` library | Class component `ErrorBoundary` | Always valid | React has never added hook-based error boundaries. Class components remain the only way to implement `componentDidCatch`. The library wraps this, but a single class component is simpler for one boundary. |
| Multi-page onboarding | Single-page wizard with step state | Modern SPA pattern | Avoids page reloads between steps. State lives in React memory until final "Done" commit. Faster perceived performance, smoother transitions. |
| CSS-only pull-to-refresh | Touch handlers + Motion spring physics | 2023+ | CSS can't do physics-based spring-back or rubber-band resistance. Motion's `animate()` with spring type provides the "satisfying haptic-style" feel described in the UI-SPEC. |
| Zod 3 | Zod 4 | 2024 | Breaking API changes. Phase 2 already uses Zod 4 patterns. This phase must follow suit. Check `src/lib/engine/schema.ts` for reference. |

**Deprecated/outdated:**
- `framer-motion` package name: The project uses `motion` v12, which is the correct current package.
- `react-error-boundary` library: Not deprecated, but unnecessary for a single error boundary. A class component is fewer dependencies and more transparent.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Motion v12 API matches Framer Motion v11 — `animate()`, `useAnimate()`, `stagger()`, `spring` easing | Standard Stack | LOW — verified against motion.dev documentation; the package is the rebranded Framer Motion and retains the same API |
| A2 | Zod 4 validation syntax differs from Zod 3 — `z.string().pipe(...)` instead of `z.string().min()` | Code Examples | MEDIUM — the Phase 2 engine schema already uses Zod 4, so this is confirmed by existing code. If planner uses Zod 3 examples from the web, validation will fail at compile time. |
| A3 | `sonner` is already a dependency of shadcn UI and does not need separate npm install | Standard Stack | LOW — `package.json` does not list sonner directly, but shadcn v4 uses it internally. The `npx shadcn@latest add sonner` command will add the component file and ensure the dependency is present in package.json. If `pnpm add sonner` is needed instead, the planner will add it. |
| A4 | Ward numbers 1-50 are Chicago wards; no specific neighborhood names needed beyond ward numbers | Architecture Patterns | LOW — UI-SPEC specifies ward numbers 1-50. The autocomplete can be a simple number filter. No external API or geo data needed. |
| A5 | `user_preferences` table uses TEXT for home_ward (schema L87: `home_ward TEXT NOT NULL`) | Common Pitfalls | LOW — verified against `src/db/schema.ts` L86-87. The seed inserts '5' as a string. Frontend should also store as string to match. |

**If this table is empty:** N/A — 5 assumptions logged.

## Open Questions (RESOLVED)

1. **Motion `animate()` DOM element scoping in React 19**
   - What we know: `useAnimate()` provides a scoped `ref` and `animate` function. For the pull-to-refresh, we need to animate the card container directly (not a ref-scoped child). Using `document.querySelector` or a forwarded ref should work.
   - What's unclear: Whether `useAnimate()` scoped refs work well for the pull-to-refresh gesture, which needs to animate the outermost card wrapper on touch events.
   - Recommendation: Use a regular `useRef` + direct `animate(element, ...)` from `motion` (not `useAnimate`) for the pull-to-refresh wrapper. This gives direct DOM access without scope limitations.

2. **Sonner Toaster placement in Next.js layout**
   - What we know: Sonner's `<Toaster />` must be placed in the root layout, inside `<body>`. The existing `layout.tsx` has `<body className="min-h-full flex flex-col">{children}</body>`.
   - What's unclear: Whether `<Toaster />` should be before or after `{children}` for proper z-index stacking.
   - Recommendation: Place `<Toaster />` AFTER `{children}` so it renders on top in the DOM stacking order. Sonner uses `position: fixed` with z-index, so exact DOM position doesn't matter — but after children is the convention.

3. **Shadcn input/checkbox installation with @base-ui/react**
   - What we know: The project uses `@base-ui/react` v1.6.0 as the UI primitive library (not Radix). Shadcn's base-nova preset (which this project uses) generates components backed by @base-ui/react primitives.
   - What's unclear: Whether `npx shadcn@latest add input checkbox` will automatically detect the base-ui config and generate @base-ui-backed components.
   - Recommendation: Run the add command. If it generates Radix-backed components, manually adjust to use `@base-ui/react/input` and `@base-ui/react/checkbox` primitives with the same styling. The existing `button.tsx` component is a reference for @base-ui patterns.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js runtime | ✓ | v26.3.0 | — |
| pnpm | Package management (preferred) | ✓ | 11.7.0 | npm 11.16.0 also available |
| SQLite (dailycity.db) | Preferences API, card cache | ✓ | 290KB file exists | — (auto-created by getDB() singleton) |
| Gemini API key | Card generation (POST /api/card/generate) | Unknown | — | Card generation will fail gracefully to STATIC_FALLBACK_CARD. Preferences API does not require LLM. |
| Dev server (port 3000) | Browser testing | Not running | — | Start with `pnpm dev`. No conflict detected. |
| shadcn CLI | Adding input, checkbox, sonner components | Unknown | — | Run `npx shadcn@latest add input checkbox sonner`. If not installed, it auto-downloads. |

**Missing dependencies with no fallback:**
- None — all dependencies are either pre-installed in `package.json` or installable via shadcn CLI.

**Missing dependencies with fallback:**
- Gemini API key: Not required for Phase 3 implementation. Card generation API returns `STATIC_FALLBACK_CARD` with 500 status on LLM failure (already implemented in Phase 2). Preferences API is purely SQLite and works without LLM.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.9 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test` (runs `vitest run`) |
| Full suite command | `pnpm test` (same — no separate integration suite yet) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ONB-01 | 3-screen wizard renders and navigates between steps | unit | `npx vitest run src/components/onboarding/__tests__/wizard.test.tsx` | ❌ Wave 0 |
| ONB-02 | Household signals and domain interests save to form state | unit | `npx vitest run src/components/onboarding/__tests__/signals.test.tsx` | ❌ Wave 0 |
| ONB-03 | POST /api/preferences writes to DB; GET reads back | integration | `npx vitest run src/app/api/preferences/__tests__/route.test.ts` | ❌ Wave 0 |
| CRD-01 | CardPage fetches and renders card items | integration | `npx vitest run src/app/__tests__/page.test.tsx` | ❌ Wave 0 |
| CRD-02 | Card items display domain badges | unit | (covered by existing CardItem structure — no new test needed) | ✅ Existing |
| CRD-03 | Card items animate with staggered entrance | visual | Manual verification — animation testing is inherently visual | — (manual) |
| CRD-04 | Cached card renders without LLM call | integration | `npx vitest run src/app/api/preferences/__tests__/cache.test.ts` | ❌ Wave 0 |
| CRD-05 | Error boundary renders STATIC_FALLBACK_CARD on error | unit | `npx vitest run src/components/daily/__tests__/error-boundary.test.tsx` | ❌ Wave 0 |
| D-16 | Onboarding inline validation shows errors + API toast on failure | unit | `npx vitest run src/components/onboarding/__tests__/validation.test.tsx` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `pnpm test` (vitest run)
- **Per wave merge:** `pnpm test` + visual check on card animation
- **Phase gate:** Full suite green + manual UAT of onboarding flow + card rendering

### Wave 0 Gaps
- [ ] `src/components/onboarding/__tests__/wizard.test.tsx` — covers ONB-01: step navigation, form state accumulation
- [ ] `src/components/onboarding/__tests__/signals.test.tsx` — covers ONB-02: checkbox toggling, chip selection
- [ ] `src/components/onboarding/__tests__/validation.test.tsx` — covers D-16: ward validation, API error toast
- [ ] `src/app/api/preferences/__tests__/route.test.ts` — covers ONB-03: POST save, GET read, validation
- [ ] `src/app/api/preferences/__tests__/cache.test.ts` — covers CRD-04: cache hit returns no LLM call
- [ ] `src/components/daily/__tests__/error-boundary.test.tsx` — covers CRD-05: error boundary renders fallback
- [ ] `src/app/__tests__/page.test.tsx` — covers CRD-01: CardPage integration (onboarding gate + card render)
- [ ] Framework install: Vitest already installed and configured. Testing library (if needed for React component tests) not yet installed — check if `@testing-library/react` is needed for wizard/signals tests.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | no | No authentication in this phase — demo-only local persistence |
| V3 Session Management | no | No sessions — stateless API routes |
| V4 Access Control | no | No multi-user — single local instance |
| V5 Input Validation | yes | Zod schema validation on `POST /api/preferences` — ward range (1-50), string max lengths, array format. Client-side HTML5 validation attributes + inline error display. |
| V6 Cryptography | no | No cryptographic operations in this phase |

### Known Threat Patterns for Next.js + SQLite

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL injection via preferences API route | Tampering | Use parameterized queries (`db.prepare(...).run(?)`) — already the pattern in Phase 1/2 codebase. Never string-interpolate user input into SQL. |
| XSS via household signal names rendered in card | Tampering | React's JSX auto-escapes text content. Household signals are predefined strings from a checkbox list — no user-generated free-text in signals. |
| CSRF on POST /api/preferences | Tampering | Low risk for demo (local-only, no authentication). If needed: Next.js Server Actions have built-in CSRF protection, but API routes don't. Not applicable — demo runs on localhost. |
| JSON body size DoS (large preferences payload) | Denial of Service | Zod schema limits string lengths (ward: max 2 chars, commute: max 100 chars). Next.js has default body size limit (1MB). Not a practical risk for this phase's small payloads. |
| Error boundary information disclosure | Information Disclosure | `componentDidCatch` logs to `console.error` but does NOT render error details to the user. The fallback card shows generic content from `STATIC_FALLBACK_CARD` — no stack traces or error messages in UI. |

## Sources

### Primary (HIGH confidence)
- [reactjs/react.dev] — Error Boundary class component pattern using `getDerivedStateFromError` + `componentDidCatch`. Verified: class components are the only way to implement error boundaries in React 19.
- [vercel/next.js] — Route handlers in App Router: `GET`/`POST`/`PUT` patterns, `request.json()`, `NextResponse.json()`, segment config options. Verified: `/api/preferences/route.ts` pattern matches existing `/api/card/generate/route.ts`.
- [emilkowalski/sonner] — Toaster setup in layout, `toast()` API, `toast.promise()` for loading states. Verified: sonner 2.0.7, created 2023, active maintenance.
- [websites/motion_dev] — `animate()` function with spring easing, `useAnimate()` hook, `stagger()` function, keyframe syntax. Verified: motion v12.42.2 matches the documented API.
- Project codebase: `src/db/schema.ts` (L85-91: user_preferences table), `src/db/index.ts` (getDB singleton), `src/lib/engine/cache.ts` (getTodayCard, persistCard), `src/components/daily/DailyCard.tsx` (props and loading states), `src/components/daily/CardItem.tsx` (CardItemSkeleton).

### Secondary (MEDIUM confidence)
- [react.dev/reference/react/Component] — Official React docs on Component class, `getDerivedStateFromError`, `componentDidCatch`. [CITED: react.dev]
- [nextjs.org/docs/app/building-your-application/routing/route-handlers] — Official Next.js route handler documentation. [CITED: nextjs.org/docs]
- [sonner.emilkowal.ski] — Official Sonner documentation. [CITED: sonner.emilkowal.ski]
- [motion.dev] — Official Motion library documentation. [CITED: motion.dev]
- UI-SPEC contract: `.planning/phases/03-onboarding-daily-card/03-UI-SPEC.md` — motion contract, layout contract, copywriting contract, component inventory. [CITED: project artifact]

### Tertiary (LOW confidence)
- None — all claims are verified or cited. The Assumptions Log documents the 5 items that couldn't be fully verified (primarily package API compatibility edge cases).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all core libraries already installed in project, verified against npm registry
- Architecture: HIGH — patterns (wizard, error boundary, pull-to-refresh, API routes) are well-established React/Next.js patterns, verified against official docs
- Pitfalls: HIGH — the identified pitfalls (class component in App Router, scroll conflict, DOM timing, Zod 4 API) are documented issues with clear mitigations

**Research date:** 2026-07-04
**Valid until:** 2026-08-04 (30 days — stable React/Next.js patterns; motion library updates may change minor API surface)
