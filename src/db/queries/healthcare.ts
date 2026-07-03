import type * as Database from 'better-sqlite3';
import type { HealthcareObservation } from '../types';

export function getHealthcareByFacility(db: Database.Database, facilityName: string, since: string): HealthcareObservation[] {
  return db.prepare(`
    SELECT * FROM healthcare_observations 
    WHERE facility_name = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(facilityName, since) as HealthcareObservation[];
}

export function getHealthcareByWard(db: Database.Database, wardId: number, since: string): HealthcareObservation[] {
  return db.prepare(`
    SELECT * FROM healthcare_observations 
    WHERE ward_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(wardId, since) as HealthcareObservation[];
}

export function getHealthcareStatsByFacility(
  db: Database.Database, 
  facilityName: string, 
  since: string
): Array<{day: string, avg_wait: number, facility_type: string, obs_count: number}> {
  return db.prepare(`
    SELECT 
      date(observed_at) as day,
      AVG(wait_time_minutes) as avg_wait,
      MAX(facility_type) as facility_type,
      COUNT(*) as obs_count
    FROM healthcare_observations
    WHERE facility_name = ? AND observed_at >= ?
    GROUP BY date(observed_at)
    ORDER BY day ASC
  `).all(facilityName, since) as Array<{day: string, avg_wait: number, facility_type: string, obs_count: number}>;
}

export function getHealthcareWaitTimes(
  db: Database.Database, 
  since: string
): Array<{facility_name: string, facility_type: string, avg_wait: number, obs_count: number}> {
  return db.prepare(`
    SELECT 
      facility_name,
      MAX(facility_type) as facility_type,
      AVG(wait_time_minutes) as avg_wait,
      COUNT(*) as obs_count
    FROM healthcare_observations
    WHERE observed_at >= ?
    GROUP BY facility_name
    ORDER BY avg_wait DESC
  `).all(since) as Array<{facility_name: string, facility_type: string, avg_wait: number, obs_count: number}>;
}
