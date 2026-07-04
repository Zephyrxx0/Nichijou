import type * as Database from 'better-sqlite3';

const ALLOWED_TABLES = new Set([
  'transit_observations',
  'environment_observations',
  'healthcare_observations',
  'community_observations',
  'reports_observations'
]);

const ALLOWED_COLUMNS = new Set([
  'delay_minutes',
  'metric_value',
  'wait_time_minutes',
  'participant_count',
  'capacity',
  'resolution_hours',
  'route_id',
  'metric_type',
  'facility_name',
  'category',
  'report_type',
  'source_name'
]);

export function detectAnomaliesZScore(
  db: Database.Database,
  tableName: string,
  valueColumn: string,
  filterColumn: string,
  filterValue: string,
  threshold: number = 2.0
): Array<{day: string, day_avg: number, z_score: number, is_anomaly: number, ward_id: number}> {
  if (!ALLOWED_TABLES.has(tableName)) throw new Error(`Invalid table name: ${tableName}`);
  if (!ALLOWED_COLUMNS.has(valueColumn)) throw new Error(`Invalid value column: ${valueColumn}`);
  if (!ALLOWED_COLUMNS.has(filterColumn)) throw new Error(`Invalid filter column: ${filterColumn}`);

  return db.prepare(`
    WITH daily_stats AS (
      SELECT 
        date(observed_at) as day,
        AVG(${valueColumn}) as day_avg,
        MAX(ward_id) as ward_id
      FROM ${tableName}
      WHERE ${filterColumn} = ?
      GROUP BY date(observed_at)
    ),
    global_stats AS (
      SELECT 
        AVG(day_avg) as global_avg,
        SQRT(MAX(0, AVG(day_avg * day_avg) - AVG(day_avg) * AVG(day_avg))) as global_stddev
      FROM daily_stats
    )
    SELECT 
      d.day,
      d.day_avg,
      (d.day_avg - g.global_avg) / NULLIF(g.global_stddev, 0) as z_score,
      CASE WHEN ABS((d.day_avg - g.global_avg) / NULLIF(g.global_stddev, 0)) > ? THEN 1 ELSE 0 END as is_anomaly,
      d.ward_id
    FROM daily_stats d
    CROSS JOIN global_stats g
    ORDER BY d.day ASC
  `).all(filterValue, threshold) as Array<{day: string, day_avg: number, z_score: number, is_anomaly: number, ward_id: number}>;
}

export function detectAnomaliesMovingAvg(
  db: Database.Database,
  tableName: string,
  valueColumn: string,
  filterColumn: string,
  filterValue: string,
  deviationThreshold: number = 5.0
): Array<{day: string, day_avg: number, ma_3day: number, deviation: number, is_anomaly: number, ward_id: number}> {
  if (!ALLOWED_TABLES.has(tableName)) throw new Error(`Invalid table name: ${tableName}`);
  if (!ALLOWED_COLUMNS.has(valueColumn)) throw new Error(`Invalid value column: ${valueColumn}`);
  if (!ALLOWED_COLUMNS.has(filterColumn)) throw new Error(`Invalid filter column: ${filterColumn}`);

  return db.prepare(`
    WITH daily_stats AS (
      SELECT 
        date(observed_at) as day,
        AVG(${valueColumn}) as day_avg,
        MAX(ward_id) as ward_id
      FROM ${tableName}
      WHERE ${filterColumn} = ?
      GROUP BY date(observed_at)
    ),
    moving_stats AS (
      SELECT 
        day,
        day_avg,
        ward_id,
        AVG(day_avg) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) as ma_3day,
        ROW_NUMBER() OVER (ORDER BY day) as rn
      FROM daily_stats
    )
    SELECT 
      day,
      day_avg,
      ma_3day,
      (day_avg - ma_3day) as deviation,
      CASE WHEN (day_avg - ma_3day) > ? AND rn >= 3 THEN 1 ELSE 0 END as is_anomaly,
      ward_id
    FROM moving_stats
    ORDER BY day ASC
  `).all(filterValue, deviationThreshold) as Array<{day: string, day_avg: number, ma_3day: number, deviation: number, is_anomaly: number, ward_id: number}>;
}
