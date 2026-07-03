import type * as Database from 'better-sqlite3';
import type { ReportsObservation } from '../types';

export function getReportsByType(db: Database.Database, reportType: string, since: string): ReportsObservation[] {
  return db.prepare(`
    SELECT * FROM reports_observations 
    WHERE report_type = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(reportType, since) as ReportsObservation[];
}

export function getReportsByWard(db: Database.Database, wardId: number, since: string): ReportsObservation[] {
  return db.prepare(`
    SELECT * FROM reports_observations 
    WHERE ward_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(wardId, since) as ReportsObservation[];
}

export function getReportsByStatus(db: Database.Database, status: string, since: string): ReportsObservation[] {
  return db.prepare(`
    SELECT * FROM reports_observations 
    WHERE status = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(status, since) as ReportsObservation[];
}

export function getReportsResolutionStats(
  db: Database.Database, 
  since: string
): Array<{report_type: string, avg_resolution_hours: number, total_count: number, resolved_count: number}> {
  return db.prepare(`
    SELECT 
      report_type,
      AVG(resolution_hours) as avg_resolution_hours,
      COUNT(*) as total_count,
      SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved_count
    FROM reports_observations
    WHERE observed_at >= ?
    GROUP BY report_type
    ORDER BY avg_resolution_hours DESC
  `).all(since) as Array<{report_type: string, avg_resolution_hours: number, total_count: number, resolved_count: number}>;
}
