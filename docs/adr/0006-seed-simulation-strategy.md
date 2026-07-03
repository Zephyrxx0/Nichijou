# Pre-seed 7 days of simulated city data with encoded anomaly patterns

The demo requires multi-day patterns that the Engine can genuinely detect. We use a deterministic seed script (`scripts/seed.ts`) that inserts 7 days of Observations across all 5 Domains into SQLite, encoding deliberate anomaly patterns:

- Days 1-3: baseline normalcy
- Days 4-6: bus #22 delay pattern builds (5min → 15min average)
- Day 7 (demo start): two active Anomalies visible on the Daily Card
- Mid-demo: synthetic storm Observation injected live, Engine re-ranks, Planner View reflects Pulse

The seed is deterministic (same inputs → same Anomalies every run). The live injection is a one-line INSERT triggerable during the demo.
