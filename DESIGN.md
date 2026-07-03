# Design

## Color Palette

### Strategy: Committed

A distinct pastel sky-blue family owns the app shell and primary actions (30-40% of visible surface). Four supporting domain pastels serve as tag, icon, and subtle card tints. The palette is Japanese-inspired: sakura warmth, mizu clarity, uguisu calm, fuji softness — but never literal "theme park Japan." Colors are native to the app, not pasted on.

### Base (OKLCH)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `oklch(0.97, 0.005, 250)` | `oklch(0.15, 0.01, 250)` | Page background |
| `--surface` | `oklch(0.93, 0.015, 250)` | `oklch(0.20, 0.015, 250)` | Elevated cards, panels |
| `--surface-raised` | `oklch(0.98, 0.01, 250)` | `oklch(0.24, 0.018, 250)` | Topmost cards, dialogs |
| `--ink` | `oklch(0.25, 0.01, 250)` | `oklch(0.92, 0.005, 250)` | Primary text |
| `--ink-muted` | `oklch(0.52, 0.01, 250)` | `oklch(0.62, 0.008, 250)` | Secondary text, captions |
| `--ink-subtle` | `oklch(0.68, 0.005, 250)` | `oklch(0.40, 0.005, 250)` | Placeholder, disabled |
| `--border` | `oklch(0.88, 0.01, 250)` | `oklch(0.28, 0.012, 250)` | Separators, card edges |
| `--border-strong` | `oklch(0.78, 0.015, 250)` | `oklch(0.38, 0.015, 250)` | Focus rings, active borders |

Background intentionally tinted toward the brand blue (hue 250), not toward warmth — avoiding the cream/sand AI default.

### Brand Accent

| Token | Light | Dark |
|---|---|---|
| `--accent` | `oklch(0.65, 0.14, 250)` | `oklch(0.70, 0.12, 250)` |
| `--accent-hover` | `oklch(0.60, 0.15, 250)` | `oklch(0.66, 0.14, 250)` |
| `--accent-muted` | `oklch(0.90, 0.04, 250)` | `oklch(0.22, 0.05, 250)` |

Soft sky blue. The brand identity color. Used for primary buttons, active nav, focus rings, the status/nav bar tint, and the "ask anything" entry point.

### Domain Colors

One pastel per data domain. Used sparingly as tag backgrounds, icon colors, and subtle card left-edge tints — never full-saturation fills.

| Domain | Light | Dark | Inspiration |
|---|---|---|---|
| `--domain-transit` | `oklch(0.72, 0.10, 200)` | `oklch(0.65, 0.08, 200)` | Mizu (water blue) |
| `--domain-environment` | `oklch(0.73, 0.10, 155)` | `oklch(0.66, 0.08, 155)` | Uguisu (olive green) |
| `--domain-healthcare` | `oklch(0.72, 0.10, 35)` | `oklch(0.66, 0.09, 35)` | Momo (peach) |
| `--domain-community` | `oklch(0.72, 0.10, 300)` | `oklch(0.66, 0.08, 300)` | Fuji (wisteria) |
| `--domain-reports` | `oklch(0.72, 0.10, 270)` | `oklch(0.66, 0.08, 270)` | Sumire (violet) |

### Semantic State Colors

| State | Light | Dark |
|---|---|---|
| `--state-success` | `oklch(0.65, 0.14, 155)` | `oklch(0.70, 0.10, 155)` |
| `--state-warning` | `oklch(0.73, 0.14, 75)` | `oklch(0.75, 0.10, 75)` |
| `--state-error` | `oklch(0.60, 0.18, 20)` | `oklch(0.65, 0.14, 20)` |

Warnings use warm amber, never alarming red. Errors are a soft brick, not neon.

## Typography

### Font Stack

| Role | Family | Weights |
|---|---|---|
| UI text | **Nunito** | 400, 500, 600, 700, 800 |
| Decorative kanji | **Zen Kaku Gothic New** | 400, 500, 700 |

`--font-ui: 'Nunito', 'Zen Kaku Gothic New', system-ui, sans-serif;`
`--font-jp: 'Zen Kaku Gothic New', 'Nunito', sans-serif;`

Nunito carries all UI: headings, labels, body, buttons, card copy, data. Zen Kaku Gothic New is used for decorative kanji moments (the "日常" logotype, section dividers with Japanese characters, the splash/loading state) and any future Japanese locale content. The two share rounded humanist DNA — they feel related, not clashing.

### Scale

Fixed rem scale (product register — no fluid headlines):

| Step | Size | Line-height | Use |
|---|---|---|---|
| `--text-xs` | 0.75rem | 1.4 | Captions, timestamps |
| `--text-sm` | 0.875rem | 1.5 | Supporting text, meta |
| `--text-base` | 1rem | 1.6 | Body, card copy |
| `--text-lg` | 1.125rem | 1.5 | Card item headlines, prominent labels |
| `--text-xl` | 1.25rem | 1.4 | Section headings |
| `--text-2xl` | 1.5rem | 1.3 | Daily Card date/heading |
| `--text-3xl` | 1.875rem | 1.2 | App header, page titles |
| `--text-display` | 2.25rem | 1.1 | Logotype, splash |

Letter-spacing floor: -0.04em. Display heading caps at 2.25rem — no hero sizes in a utility app.

`text-wrap: balance` on h1-h3. `text-wrap: pretty` on card item body copy.

## Shape & Elevation

### Radius

| Element | Radius |
|---|---|
| Buttons, chips, tags, toggles | `9999px` (pill) |
| Cards | `20px` |
| Inputs, textareas | `16px` |
| Modals, sheets | `24px` |
| Avatar, icons containers | `50%` (circle) |

Card radius at 20px — the upper bound for product, not the 32px+ codex tell. Pill shapes for interactive elements reinforce the soft, approachable Pixel OS feel.

### Elevation

No hard borders + wide box shadows (the "ghost-card" pattern). Pick one per element:

| Level | Method | Use |
|---|---|---|
| Flat | No shadow, no border | Body background |
| Raised | Shadow only: `0 1px 3px oklch(0 0 0 / 0.06)` | Cards on body |
| Floating | Shadow only: `0 4px 12px oklch(0 0 0 / 0.08)` | Modals, sheets |
| Separated | A single `--border` stroke, no shadow | Panels within panels, list dividers |

### Z-Index Scale

Semantic, no 999 or 9999:

```
--z-dropdown: 100
--z-sticky: 200
--z-modal-backdrop: 300
--z-modal: 400
--z-toast: 500
--z-tooltip: 600
```

## Layout

- Mobile-first. The product is designed for phone use — the Daily Card is a single-column scroll. Desktop adaptation adds comfortable max-width and side padding, not multi-column dashboards.
- Daily Card: single column, 3-5 items stacked with generous vertical rhythm (`gap: 1.25rem`).
- Conversation view: chat-style thread, messages left-aligned with avatar, max-width 65ch per message.
- Planner View: full-width map with Pulse list below on mobile; map + side panel on desktop.
- Max content width: `640px` on the card and conversation views. The card shouldn't spread wide on desktop — it's a phone moment, even on desktop.

## Components

Every interactive component ships: default, hover, focus, active, disabled, loading. shadcn/ui provides the Radix foundation; custom components extend for the card, conversation thread, and planner map.

### Card Item

- Rounded card (20px) with soft shadow only
- Left edge tinted with the insight's domain color (a subtle 3px wide strip inside the padding area, not a `border-left`)
- Tappable surface with `:active` scale-down to 0.98 and slight shadow reduction
- Skeleton loader: three stacked rounded rectangles during card generation

### Conversation Thread

- Questions: right-aligned, accent-tinted bubble
- Answers: left-aligned, surface-tinted bubble with a small avatar
- Typing indicator: three animated dots in the answer bubble during reasoning
- Confidence indicator: low-confidence answers include a subtle inline marker (a soft dashed underline or a small info icon)

### Empty States

- "No questions yet" in Conversation: a single kind sentence suggesting what to ask, with one tap-able example
- "Nothing urgent today" when card is all Steady-State Insights: a reassuring message, not an empty void

## Motion

Energy: **expressive**. Motion is not decoration — it's the emotional texture of the app. Every animation feels like the app is calmly responding, never startling.

### Principles

- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo) for entrances, `cubic-bezier(0.33, 0, 0.67, 0)` for exits
- Duration: 200-300ms for micro-interactions, 400-600ms for page transitions and expressive reveals
- All animations respond to `prefers-reduced-motion: reduce` — crossfade or instant, no motion

### Transitions (Motion One)

- **Daily Card entrance**: Items stagger in from below with a soft fade + `translateY(12px → 0)`, 80ms stagger, first item at 0ms. Cards are already visible in static HTML; the animation enhances, doesn't gate.
- **Card Item → Conversation**: The tapped item lifts slightly, then the card surface morphs into the conversation view. A shared-element-like illusion using `layoutId`-style tracking.
- **Page transitions (Card ↔ Conversation ↔ Planner)**: Next.js `layout.tsx` handles route changes. A soft crossfade (200ms) + a subtle shared surface slide. No Barba.js — `View Transitions API` with `view-transition-name` fallback.
- **Tap feedback**: Buttons and tappable surfaces scale to 0.97 on `:active` with a 150ms spring release.

### Expressive Set Pieces (Anime.js)

- **First open / splash**: The "日常" logotype fades in with a soft blur-to-focus effect (800ms), then dissolves into the Daily Card entrance.
- **Anomaly building visualization**: During the demo's "pattern building over days" beat, a small inline visualization animates the anomaly intensity across days — a soft rising curve or pulsing dot, not a chart.
- **Planner Pulse reveal**: During the closing beat, Pulses animate as expanding, fading circles on the ward map — like ripples — before settling into colored ward overlays.

### Loading States

- **Card generation**: Three rounded skeleton rectangles pulse with a soft opacity wave (staggered 150ms).
- **Engine reasoning (Conversation)**: Three dots in a gentle bounce, accent-colored.
- **No spinners** in the middle of content. Skeletons and progressive reveals only.

## Responsive Behavior

- **Mobile (< 640px)**: Full-width card, bottom-anchored "ask anything" entry, single-column Planner pulse list
- **Tablet (640-1024px)**: Centered card at 640px max-width, Planner splits map + list side by side
- **Desktop (> 1024px)**: Same as tablet but with generous side padding. The product doesn't spread — it centers. This is a phone moment, even on a 27" screen.
