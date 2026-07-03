import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import { createSchema } from '../schema';
import { runSeed } from '../seed';
import { detectAnomaliesZScore, detectAnomaliesMovingAvg } from '../queries/anomalies';

describe('Seed anomalies and detectability', () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(':memory:');
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    createSchema(db);
    runSeed(db);
  });

  afterAll(() => {
    db.close();
  });

  test('Bus #22 delay anomaly is z-score detectable on days 4-6', () => {
    const results = detectAnomaliesZScore(db, 'transit_observations', 'delay_minutes', 'route_id', '22 Clark', 1.8);
    const anomalies = results.filter(r => r.is_anomaly === 1);
    expect(anomalies.length).toBeGreaterThanOrEqual(1);

    for (const anomaly of anomalies) {
      expect(anomaly.z_score).toBeGreaterThan(1.8);
      const day = new Date(anomaly.day);
      const diffDays = Math.floor((day.getTime() - new Date('2026-06-25T00:00:00Z').getTime()) / (1000 * 3600 * 24));
      expect(diffDays).toBeGreaterThanOrEqual(3);
    }
  });

  test('Bus #22 baseline days (1-3) are NOT falsely flagged as anomalous', () => {
    const results = detectAnomaliesZScore(db, 'transit_observations', 'delay_minutes', 'route_id', '22 Clark', 1.8);
    const baselines = results.filter(r => {
      const diffDays = Math.floor((new Date(r.day).getTime() - new Date('2026-06-25T00:00:00Z').getTime()) / (1000 * 3600 * 24));
      return diffDays < 3;
    });
    for (const b of baselines) {
      expect(b.is_anomaly).toBe(0);
      expect(Math.abs(b.z_score)).toBeLessThanOrEqual(1.8);
    }
  });

  test('AQI spike on day 5 is z-score detectable', () => {
    const results = detectAnomaliesZScore(db, 'environment_observations', 'metric_value', 'metric_type', 'AQI');
    const day5Results = results.filter(r => {
      const diffDays = Math.floor((new Date(r.day).getTime() - new Date('2026-06-25T00:00:00Z').getTime()) / (1000 * 3600 * 24));
      return diffDays === 4;
    });
    const anomalies = day5Results.filter(r => r.is_anomaly === 1);
    expect(anomalies.length).toBeGreaterThanOrEqual(1);
    for (const anomaly of anomalies) {
      expect(Math.abs(anomaly.z_score)).toBeGreaterThan(2.0);
    }
  });

  test('AQI baseline days are NOT flagged', () => {
    const results = detectAnomaliesZScore(db, 'environment_observations', 'metric_value', 'metric_type', 'AQI');
    const baselines = results.filter(r => {
      const diffDays = Math.floor((new Date(r.day).getTime() - new Date('2026-06-25T00:00:00Z').getTime()) / (1000 * 3600 * 24));
      return diffDays !== 4;
    });
    for (const b of baselines) {
      expect(b.is_anomaly).toBe(0);
    }
  });

  test('Pharmacy wait time creep is moving-average detectable', () => {
    const results = detectAnomaliesMovingAvg(db, 'healthcare_observations', 'wait_time_minutes', 'source_name', 'Pharmacy Wait Times');
    const anomalies = results.filter(r => r.is_anomaly === 1);
    expect(anomalies.length).toBeGreaterThanOrEqual(2);
    
    const earlierDays = results.filter(r => {
      const diffDays = Math.floor((new Date(r.day).getTime() - new Date('2026-06-25T00:00:00Z').getTime()) / (1000 * 3600 * 24));
      return diffDays < 2;
    });
    for (const e of earlierDays) {
      expect(e.is_anomaly).toBe(0);
    }
  });

  test('Community and Reports domains show no false anomalies', () => {
    const commResults = detectAnomaliesZScore(db, 'community_observations', 'participant_count', 'category', 'Weekend Cleanup');
    for (const r of commResults) {
      if (r.z_score !== null) {
        expect(r.is_anomaly).toBe(0);
      }
    }

    const reportResults = detectAnomaliesZScore(db, 'reports_observations', 'resolution_hours', 'report_type', 'Pothole');
    for (const r of reportResults) {
      if (r.z_score !== null) {
        expect(r.is_anomaly).toBe(0);
      }
    }
  });

  test('Seed is deterministic — two runs produce identical row counts', () => {
    const db2 = new Database(':memory:');
    createSchema(db2);
    runSeed(db2);
    
    const count1 = (db.prepare('SELECT count(*) as c FROM transit_observations').get() as { c: number }).c;
    const count2 = (db2.prepare('SELECT count(*) as c FROM transit_observations').get() as { c: number }).c;
    expect(count1).toBe(count2);
    
    db2.close();
  });

  test('Default user profile is present', () => {
    const row = db.prepare('SELECT * FROM user_preferences').get() as any;
    expect(row).toBeDefined();
    expect(row.home_ward).toBe('5');
    expect(row.commute_corridor).toBe('22 Clark');
    expect(row.household_signals).toBe('["has_children"]');
  });
});
