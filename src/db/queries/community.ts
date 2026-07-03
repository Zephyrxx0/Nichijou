import type * as Database from 'better-sqlite3';
import type { CommunityObservation } from '../types';

export function getCommunityByCategory(db: Database.Database, category: string, since: string): CommunityObservation[] {
  return db.prepare(`
    SELECT * FROM community_observations 
    WHERE category = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(category, since) as CommunityObservation[];
}

export function getCommunityByWard(db: Database.Database, wardId: number, since: string): CommunityObservation[] {
  return db.prepare(`
    SELECT * FROM community_observations 
    WHERE ward_id = ? AND observed_at >= ? 
    ORDER BY observed_at ASC
  `).all(wardId, since) as CommunityObservation[];
}

export function getCommunityParticipationStats(
  db: Database.Database, 
  since: string
): Array<{day: string, category: string, total_participants: number, avg_capacity: number, program_count: number}> {
  return db.prepare(`
    SELECT 
      date(observed_at) as day,
      category,
      SUM(participant_count) as total_participants,
      AVG(capacity) as avg_capacity,
      COUNT(*) as program_count
    FROM community_observations
    WHERE observed_at >= ?
    GROUP BY date(observed_at), category
    ORDER BY day ASC, category ASC
  `).all(since) as Array<{day: string, category: string, total_participants: number, avg_capacity: number, program_count: number}>;
}
