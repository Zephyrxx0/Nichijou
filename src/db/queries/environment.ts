import type * as Database from 'better-sqlite3';
import type { EnvironmentObservation } from '../types';

export function getEnvironmentByMetric(db: Database.Database, metricType: string, since: string): EnvironmentObservation[] {
  return db.prepare(`
    SELECT * FROM environment_observations 
    WHERE metric_type = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(metricType, since) as EnvironmentObservation[];
}

export function getEnvironmentByWard(db: Database.Database, wardId: number, since: string): EnvironmentObservation[] {
  return db.prepare(`
    SELECT * FROM environment_observations 
    WHERE ward_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(wardId, since) as EnvironmentObservation[];
}

export function getEnvironmentStatsByMetric(
  db: Database.Database, 
  metricType: string, 
  since: string
): Array<{day: string, avg_value: number, max_value: number, min_value: number, obs_count: number}> {
  return db.prepare(`
    SELECT 
      date(observed_at) as day,
      AVG(metric_value) as avg_value,
      MAX(metric_value) as max_value,
      MIN(metric_value) as min_value,
      COUNT(*) as obs_count
    FROM environment_observations
    WHERE metric_type = ? AND observed_at >= ?
    GROUP BY date(observed_at)
    ORDER BY day ASC
  `).all(metricType, since) as Array<{day: string, avg_value: number, max_value: number, min_value: number, obs_count: number}>;
}
