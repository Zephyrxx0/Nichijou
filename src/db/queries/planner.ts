import type * as Database from 'better-sqlite3';
import { PlannerAggregate } from '../types';

export function queryPlannerAggregates(db: Database.Database): PlannerAggregate[] {
  return db.prepare('SELECT * FROM planner_aggregates ORDER BY ward_id, domain').all() as PlannerAggregate[];
}

export function queryWardAnomalies(db: Database.Database, since: string): Array<{ward_id: number; domain: string; count: number; max_severity: string}> {
  return db.prepare(`
    SELECT ward_id, domain, COUNT(*) as count, MAX(severity) as max_severity
    FROM anomalies
    WHERE detected_at >= ? AND ward_id IS NOT NULL
    GROUP BY ward_id, domain
  `).all(since) as Array<{ward_id: number; domain: string; count: number; max_severity: string}>;
}
