import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import { createSchema } from '../schema';

describe('Schema — DDL runtime verification', () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(':memory:');
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    createSchema(db);
  });

  afterAll(() => {
    db.close();
  });

  // ─── DATA-01: All 9 tables exist ───────────────────────────────────

  const expectedTables = [
    'transit_observations',
    'environment_observations',
    'healthcare_observations',
    'community_observations',
    'reports_observations',
    'user_preferences',
    'anomalies',
    'cards',
    'planner_aggregates',
  ];

  test('all 9 tables exist in sqlite_master', () => {
    const rows = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
      .all() as Array<{ name: string }>;
    const tableNames = rows.map((r) => r.name);
    for (const expected of expectedTables) {
      expect(tableNames).toContain(expected);
    }
    expect(tableNames.length).toBeGreaterThanOrEqual(9);
  });

  // ─── DATA-01: Column schemas for key tables ────────────────────────

  test('transit_observations has correct columns', () => {
    const cols = db.pragma('table_info(transit_observations)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'observed_at',
      'source_name',
      'ward_id',
      'value_numeric',
      'route_id',
      'delay_minutes',
      'vehicle_id',
      'stop_name',
    ].forEach((col) => {
      expect(names).toContain(col);
    });

    // ward_id has CHECK constraint (BETWEEN 1 AND 50) — type should be INTEGER
    const wardCol = cols.find((c) => c.name === 'ward_id');
    expect(wardCol).toBeDefined();
    expect(wardCol!.type.toUpperCase()).toContain('INT');

    // delay_minutes should not be nullable
    const delayCol = cols.find((c) => c.name === 'delay_minutes');
    expect(delayCol).toBeDefined();
    expect(delayCol!.notnull).toBe(1);
  });

  test('environment_observations has correct columns', () => {
    const cols = db.pragma('table_info(environment_observations)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'observed_at',
      'source_name',
      'ward_id',
      'value_numeric',
      'metric_type',
      'metric_value',
      'station_name',
    ].forEach((col) => {
      expect(names).toContain(col);
    });

    // metric_type is NOT NULL
    const mtCol = cols.find((c) => c.name === 'metric_type');
    expect(mtCol).toBeDefined();
    expect(mtCol!.notnull).toBe(1);
  });

  test('healthcare_observations has correct columns', () => {
    const cols = db.pragma('table_info(healthcare_observations)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'observed_at',
      'source_name',
      'ward_id',
      'value_numeric',
      'facility_name',
      'facility_type',
      'wait_time_minutes',
      'service_available',
    ].forEach((col) => {
      expect(names).toContain(col);
    });
  });

  test('community_observations has correct columns', () => {
    const cols = db.pragma('table_info(community_observations)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'observed_at',
      'source_name',
      'ward_id',
      'value_numeric',
      'program_name',
      'category',
      'participant_count',
      'capacity',
      'status',
    ].forEach((col) => {
      expect(names).toContain(col);
    });
  });

  test('reports_observations has correct columns', () => {
    const cols = db.pragma('table_info(reports_observations)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'observed_at',
      'source_name',
      'ward_id',
      'value_numeric',
      'report_type',
      'status',
      'resolution_hours',
      'description',
    ].forEach((col) => {
      expect(names).toContain(col);
    });
  });

  test('user_preferences has correct columns', () => {
    const cols = db.pragma('table_info(user_preferences)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    ['id', 'home_ward', 'commute_corridor', 'household_signals', 'created_at'].forEach(
      (col) => {
        expect(names).toContain(col);
      },
    );

    // commute_corridor should be nullable (TEXT, not NOT NULL)
    const ccCol = cols.find((c) => c.name === 'commute_corridor');
    expect(ccCol).toBeDefined();
    expect(ccCol!.notnull).toBe(0);
  });

  test('anomalies table has correct columns', () => {
    const cols = db.pragma('table_info(anomalies)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'domain',
      'anomaly_type',
      'description',
      'detected_at',
      'z_score',
      'severity',
      'observation_id',
      'created_at',
    ].forEach((col) => {
      expect(names).toContain(col);
    });

    // z_score should be nullable (REAL, not NOT NULL)
    const zCol = cols.find((c) => c.name === 'z_score');
    expect(zCol).toBeDefined();
    expect(zCol!.notnull).toBe(0);
  });

  test('cards table has correct columns', () => {
    const cols = db.pragma('table_info(cards)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    ['id', 'generated_at', 'items_json', 'is_fallback', 'trigger_event', 'created_at'].forEach(
      (col) => {
        expect(names).toContain(col);
      },
    );

    // trigger_event should be nullable
    const teCol = cols.find((c) => c.name === 'trigger_event');
    expect(teCol).toBeDefined();
    expect(teCol!.notnull).toBe(0);
  });

  test('planner_aggregates table has correct columns', () => {
    const cols = db.pragma('table_info(planner_aggregates)') as Array<{
      cid: number;
      name: string;
      type: string;
      notnull: number;
      dflt_value: string | null;
      pk: number;
    }>;
    const names = cols.map((c) => c.name);
    [
      'id',
      'ward_id',
      'domain',
      'metric_name',
      'avg_value',
      'sample_count',
      'computed_at',
    ].forEach((col) => {
      expect(names).toContain(col);
    });
  });

  // ─── DATA-04: Composite index existence ────────────────────────────

  test('transit_observations has expected composite indexes', () => {
    const idxList = db.pragma('index_list(transit_observations)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const idxNames = idxList.map((i) => i.name);
    expect(idxNames).toContain('idx_transit_observed');
    expect(idxNames).toContain('idx_transit_route_time');
    expect(idxNames).toContain('idx_transit_ward');
    expect(idxList.length).toBeGreaterThanOrEqual(3);
  });

  test('idx_transit_route_time is a composite index on (route_id, observed_at)', () => {
    const info = db.pragma('index_info(idx_transit_route_time)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('route_id');
    expect(colNames[1]).toBe('observed_at');
  });

  test('idx_transit_ward is a composite index on (ward_id, observed_at)', () => {
    const info = db.pragma('index_info(idx_transit_ward)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('ward_id');
    expect(colNames[1]).toBe('observed_at');
  });

  test('environment_observations has expected composite indexes', () => {
    const idxList = db.pragma('index_list(environment_observations)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const idxNames = idxList.map((i) => i.name);
    expect(idxNames).toContain('idx_env_observed');
    expect(idxNames).toContain('idx_env_metric_time');
    expect(idxNames).toContain('idx_env_ward');
    expect(idxList.length).toBeGreaterThanOrEqual(3);
  });

  test('idx_env_metric_time is a composite index on (metric_type, observed_at)', () => {
    const info = db.pragma('index_info(idx_env_metric_time)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('metric_type');
    expect(colNames[1]).toBe('observed_at');
  });

  test('healthcare_observations has expected composite indexes', () => {
    const idxList = db.pragma('index_list(healthcare_observations)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const idxNames = idxList.map((i) => i.name);
    expect(idxNames).toContain('idx_health_observed');
    expect(idxNames).toContain('idx_health_facility_time');
    expect(idxNames).toContain('idx_health_ward');
    expect(idxList.length).toBeGreaterThanOrEqual(3);
  });

  test('idx_health_facility_time is a composite index on (facility_name, observed_at)', () => {
    const info = db.pragma('index_info(idx_health_facility_time)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('facility_name');
    expect(colNames[1]).toBe('observed_at');
  });

  test('community_observations has expected composite indexes', () => {
    const idxList = db.pragma('index_list(community_observations)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const idxNames = idxList.map((i) => i.name);
    expect(idxNames).toContain('idx_comm_observed');
    expect(idxNames).toContain('idx_comm_category_time');
    expect(idxNames).toContain('idx_comm_ward');
    expect(idxList.length).toBeGreaterThanOrEqual(3);
  });

  test('idx_comm_category_time is a composite index on (category, observed_at)', () => {
    const info = db.pragma('index_info(idx_comm_category_time)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('category');
    expect(colNames[1]).toBe('observed_at');
  });

  test('reports_observations has expected composite indexes', () => {
    const idxList = db.pragma('index_list(reports_observations)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const idxNames = idxList.map((i) => i.name);
    expect(idxNames).toContain('idx_reports_observed');
    expect(idxNames).toContain('idx_reports_type_time');
    expect(idxNames).toContain('idx_reports_ward');
    expect(idxList.length).toBeGreaterThanOrEqual(3);
  });

  test('idx_reports_type_time is a composite index on (report_type, observed_at)', () => {
    const info = db.pragma('index_info(idx_reports_type_time)') as Array<{
      seqno: number;
      cid: number;
      name: string;
    }>;
    const colNames = info.map((i) => i.name);
    expect(colNames[0]).toBe('report_type');
    expect(colNames[1]).toBe('observed_at');
  });

  test('non-observation tables have expected indexes', () => {
    // anomalies: idx_anomalies_domain
    const anomalyIdx = db.pragma('index_list(anomalies)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const anomalyNames = anomalyIdx.map((i) => i.name);
    expect(anomalyNames).toContain('idx_anomalies_domain');

    // cards: idx_cards_generated
    const cardIdx = db.pragma('index_list(cards)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const cardNames = cardIdx.map((i) => i.name);
    expect(cardNames).toContain('idx_cards_generated');

    // planner_aggregates: idx_planner_ward
    const plannerIdx = db.pragma('index_list(planner_aggregates)') as Array<{
      seq: number;
      name: string;
      unique: number;
      origin: string;
      partial: number;
    }>;
    const plannerNames = plannerIdx.map((i) => i.name);
    expect(plannerNames).toContain('idx_planner_ward');
  });

  // ─── DATA-01: Ward CHECK constraint verification (via insert) ─────

  test('ward_id CHECK constraint rejects out-of-range inserts', () => {
    // ward_id 0 should be rejected (valid range is 1-50)
    expect(() => {
      db.prepare(
        `INSERT INTO transit_observations (observed_at, ward_id, value_numeric, route_id, delay_minutes)
         VALUES ('2026-06-25T00:00:00Z', 0, 1.0, '22 Clark', 0.0)`,
      ).run();
    }).toThrow();

    // ward_id 51 should be rejected
    expect(() => {
      db.prepare(
        `INSERT INTO transit_observations (observed_at, ward_id, value_numeric, route_id, delay_minutes)
         VALUES ('2026-06-25T00:00:00Z', 51, 1.0, '22 Clark', 0.0)`,
      ).run();
    }).toThrow();
  });

  test('ward_id CHECK constraint accepts in-range inserts', () => {
    // ward_id 1 should be accepted
    const result = db
      .prepare(
        `INSERT INTO transit_observations (observed_at, ward_id, value_numeric, route_id, delay_minutes)
         VALUES ('2026-06-25T00:00:00Z', 1, 1.0, '22 Clark', 0.0)`,
      )
      .run();
    expect(result.changes).toBe(1);

    // ward_id 50 should be accepted
    const result2 = db
      .prepare(
        `INSERT INTO transit_observations (observed_at, ward_id, value_numeric, route_id, delay_minutes)
         VALUES ('2026-06-25T00:00:00Z', 50, 1.0, '22 Clark', 0.0)`,
      )
      .run();
    expect(result2.changes).toBe(1);
  });

  // ─── Total index count assertion ───────────────────────────────────

  test('schema creates exactly 18 indexes total', () => {
    const allIdx = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='index' ORDER BY name",
    ).all() as Array<{ name: string }>;
    const names = allIdx.map((i) => i.name);

    // 15 observation-table indexes + 3 non-observation = 18
    // Exclude any auto-created sqlite_autoindex (for PRIMARY KEY)
    const manualIdx = names.filter((n) => !n.startsWith('sqlite_autoindex'));
    expect(manualIdx.length).toBe(18);

    // Verify all expected index name prefixes
    const expectedPrefixes = [
      'idx_transit_',
      'idx_env_',
      'idx_health_',
      'idx_comm_',
      'idx_reports_',
      'idx_anomalies_',
      'idx_cards_',
      'idx_planner_',
    ];
    for (const prefix of expectedPrefixes) {
      expect(manualIdx.some((n) => n.startsWith(prefix))).toBe(true);
    }
  });
});
