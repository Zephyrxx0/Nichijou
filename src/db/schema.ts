import type * as Database from 'better-sqlite3';

export function createSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transit_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observed_at TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT 'CTA Bus Tracker',
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      value_numeric REAL NOT NULL,
      route_id TEXT NOT NULL,
      delay_minutes REAL NOT NULL DEFAULT 0,
      vehicle_id TEXT,
      stop_name TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_transit_observed ON transit_observations (observed_at);
    CREATE INDEX IF NOT EXISTS idx_transit_route_time ON transit_observations (route_id, observed_at);
    CREATE INDEX IF NOT EXISTS idx_transit_ward ON transit_observations (ward_id, observed_at);

    CREATE TABLE IF NOT EXISTS environment_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observed_at TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT 'EPA AirNow',
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      value_numeric REAL NOT NULL,
      metric_type TEXT NOT NULL,
      metric_value REAL NOT NULL,
      station_name TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_env_observed ON environment_observations (observed_at);
    CREATE INDEX IF NOT EXISTS idx_env_metric_time ON environment_observations (metric_type, observed_at);
    CREATE INDEX IF NOT EXISTS idx_env_ward ON environment_observations (ward_id, observed_at);

    CREATE TABLE IF NOT EXISTS healthcare_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observed_at TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT 'City Health Dept',
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      value_numeric REAL NOT NULL,
      facility_name TEXT NOT NULL,
      facility_type TEXT NOT NULL,
      wait_time_minutes REAL NOT NULL DEFAULT 0,
      service_available INTEGER NOT NULL DEFAULT 1
    );

    CREATE INDEX IF NOT EXISTS idx_health_observed ON healthcare_observations (observed_at);
    CREATE INDEX IF NOT EXISTS idx_health_facility_time ON healthcare_observations (facility_name, observed_at);
    CREATE INDEX IF NOT EXISTS idx_health_ward ON healthcare_observations (ward_id, observed_at);

    CREATE TABLE IF NOT EXISTS community_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observed_at TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT 'Community Board',
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      value_numeric REAL NOT NULL,
      program_name TEXT NOT NULL,
      category TEXT NOT NULL,
      participant_count INTEGER NOT NULL DEFAULT 0,
      capacity INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Active'
    );

    CREATE INDEX IF NOT EXISTS idx_comm_observed ON community_observations (observed_at);
    CREATE INDEX IF NOT EXISTS idx_comm_category_time ON community_observations (category, observed_at);
    CREATE INDEX IF NOT EXISTS idx_comm_ward ON community_observations (ward_id, observed_at);

    CREATE TABLE IF NOT EXISTS reports_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      observed_at TEXT NOT NULL,
      source_name TEXT NOT NULL DEFAULT '311 Reports',
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      value_numeric REAL NOT NULL,
      report_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      resolution_hours REAL NOT NULL DEFAULT 0,
      description TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_reports_observed ON reports_observations (observed_at);
    CREATE INDEX IF NOT EXISTS idx_reports_type_time ON reports_observations (report_type, observed_at);
    CREATE INDEX IF NOT EXISTS idx_reports_ward ON reports_observations (ward_id, observed_at);

    CREATE TABLE IF NOT EXISTS user_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      home_ward TEXT NOT NULL,
      commute_corridor TEXT,
      household_signals TEXT NOT NULL DEFAULT '[]',
      domain_interests TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS anomalies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      anomaly_type TEXT NOT NULL,
      description TEXT NOT NULL,
      detected_at TEXT NOT NULL,
      z_score REAL,
      severity TEXT NOT NULL DEFAULT 'medium',
      observation_id INTEGER,
      ward_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_anomalies_domain ON anomalies (domain, detected_at);

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      generated_at TEXT NOT NULL,
      items_json TEXT NOT NULL,
      is_fallback INTEGER NOT NULL DEFAULT 0,
      trigger_event TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_cards_generated ON cards (generated_at);

    CREATE TABLE IF NOT EXISTS planner_aggregates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ward_id INTEGER NOT NULL CHECK (ward_id BETWEEN 1 AND 50),
      domain TEXT NOT NULL,
      metric_name TEXT NOT NULL,
      avg_value REAL NOT NULL,
      sample_count INTEGER NOT NULL DEFAULT 0,
      computed_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_planner_ward ON planner_aggregates (ward_id, domain);

    CREATE TABLE IF NOT EXISTS conversation_threads (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      messages_json TEXT NOT NULL,
      last_question TEXT,
      last_answer TEXT,
      card_domain TEXT,
      card_insight TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_threads_created ON conversation_threads (created_at);
  `);
}
