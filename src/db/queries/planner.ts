import type * as Database from 'better-sqlite3';
import { PlannerAggregate } from '../types';

export function queryPlannerAggregates(db: Database.Database): PlannerAggregate[] {
  return db.prepare('SELECT * FROM planner_aggregates ORDER BY ward_id, domain').all() as PlannerAggregate[];
}

export function queryWardAnomalies(db: Database.Database, since: string): Array<{ward_id: number; domain: string; count: number; max_severity: string}> {
  return db.prepare(`
    SELECT obs.ward_id, a.domain, COUNT(*) as count, MAX(a.severity) as max_severity
    FROM anomalies a
    JOIN (
      SELECT observation_id, ward_id FROM transit_observations
      UNION ALL
      SELECT observation_id, ward_id FROM environment_observations
      UNION ALL
      SELECT observation_id, ward_id FROM healthcare_observations
      UNION ALL
      SELECT observation_id, ward_id FROM community_observations
      UNION ALL
      SELECT observation_id, ward_id FROM reports_observations
    ) obs ON a.observation_id = obs.observation_id
    WHERE a.detected_at >= ?
    GROUP BY obs.ward_id, a.domain
  `).all(since) as Array<{ward_id: number; domain: string; count: number; max_severity: string}>;
}
