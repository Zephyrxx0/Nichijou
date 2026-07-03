import type * as Database from 'better-sqlite3';
import type { TransitObservation } from '../types';

export function getTransitByRoute(db: Database.Database, routeId: string, since: string): TransitObservation[] {
  return db.prepare(`
    SELECT * FROM transit_observations 
    WHERE route_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(routeId, since) as TransitObservation[];
}

export function getTransitByWard(db: Database.Database, wardId: number, since: string): TransitObservation[] {
  return db.prepare(`
    SELECT * FROM transit_observations 
    WHERE ward_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(wardId, since) as TransitObservation[];
}

export function getTransitStatsByRoute(
  db: Database.Database, 
  routeId: string, 
  since: string
): Array<{day: string, avg_delay: number, stddev_delay: number, obs_count: number}> {
  return db.prepare(`
    SELECT 
      date(observed_at) as day,
      AVG(delay_minutes) as avg_delay,
      SQRT(MAX(0, AVG(delay_minutes * delay_minutes) - AVG(delay_minutes) * AVG(delay_minutes))) as stddev_delay,
      COUNT(*) as obs_count
    FROM transit_observations
    WHERE route_id = ? AND observed_at >= ?
    GROUP BY date(observed_at)
    ORDER BY day ASC
  `).all(routeId, since) as Array<{day: string, avg_delay: number, stddev_delay: number, obs_count: number}>;
}

export function getTransitRecent(db: Database.Database, minutes: number): TransitObservation[] {
  return db.prepare(`
    SELECT * FROM transit_observations 
    WHERE observed_at >= datetime('now', ?) 
    ORDER BY observed_at DESC
  `).all(`-${minutes} minutes`) as TransitObservation[];
}
