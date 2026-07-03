# Use Motion One + Anime.js for animation (drop GSAP and Barba.js)

PROJECT.md originally listed four animation libraries. We cut to two:

- **Motion One** (`motion`) — covers card entrance stagger, card-to-Thread expansion, Engine re-flow animations, and all micro-interactions (buttons, toggles, chips). Replaces both GSAP and Barba.js.
- **Anime.js** — reserved for three standalone expressive set pieces: day-1 card first-open reveal, anomaly pattern building across days, and Planner Pulse aggregation animation during the closing beat.

Dropped GSAP because Motion One covers its role with a smaller bundle and the same fluent API. Dropped Barba.js because Next.js App Router natively handles view transitions via `<Link>`, `layout.tsx`, and CSS view-transitions — no page-transition framework needed.
