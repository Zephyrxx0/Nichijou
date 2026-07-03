# Use SQLite (better-sqlite3) for demo data storage

We chose SQLite via `better-sqlite3` over in-memory state or Postgres/Supabase for the MVP demo.

The demo requires (a) multi-day anomaly patterns that "build" over time and (b) live injection of a synthetic event the Engine reacts to. In-memory state cannot survive restarts and makes pattern detection across days artificial. Postgres adds infrastructure overhead that conflicts with the PROJECT.md constraint of "no account infrastructure."

SQLite gives us real time-series anomaly detection on pre-seeded 7-day Observation datasets, plus live synthetic Observation injection during the demo — all without a running database server.
