import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import { createSchema } from '../schema';
import { runSeed } from '../seed';
import { getTransitByRoute, getTransitByWard, getTransitStatsByRoute, getTransitRecent } from '../queries/transit';
import { getEnvironmentByMetric, getEnvironmentByWard, getEnvironmentStatsByMetric } from '../queries/environment';
import { getHealthcareByFacility, getHealthcareByWard, getHealthcareStatsByFacility, getHealthcareWaitTimes } from '../queries/healthcare';
import { getCommunityByCategory, getCommunityByWard, getCommunityParticipationStats } from '../queries/community';
import { getReportsByType, getReportsByWard, getReportsByStatus, getReportsResolutionStats } from '../queries/reports';
import { detectAnomaliesZScore, detectAnomaliesMovingAvg } from '../queries/anomalies';

describe('Typed query functions', () => {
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

  describe('Transit', () => {
    test('getTransitByRoute returns correctly typed array', () => {
      const res = getTransitByRoute(db, '22 Clark', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(res[0].route_id).toBe('22 Clark');
      expect(typeof res[0].delay_minutes).toBe('number');
    });

    test('getTransitByWard returns correctly typed array', () => {
      const res = getTransitByWard(db, 5, '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].ward_id).toBe(5);
      }
    });

    test('getTransitStatsByRoute returns aggregated stats', () => {
      const res = getTransitStatsByRoute(db, '22 Clark', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(typeof res[0].day).toBe('string');
      expect(typeof res[0].avg_delay).toBe('number');
      expect(typeof res[0].stddev_delay).toBe('number');
      expect(typeof res[0].obs_count).toBe('number');
    });

    test('getTransitRecent returns recent observations', () => {
      const res = getTransitRecent(db, 1008000);
      expect(Array.isArray(res)).toBe(true);
    });
  });

  describe('Environment', () => {
    test('getEnvironmentByMetric returns correctly typed array', () => {
      const res = getEnvironmentByMetric(db, 'AQI', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(res[0].metric_type).toBe('AQI');
    });

    test('getEnvironmentByWard returns correctly typed array', () => {
      const res = getEnvironmentByWard(db, 5, '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].ward_id).toBe(5);
      }
    });

    test('getEnvironmentStatsByMetric returns stats', () => {
      const res = getEnvironmentStatsByMetric(db, 'AQI', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(typeof res[0].day).toBe('string');
      expect(typeof res[0].max_value).toBe('number');
      expect(typeof res[0].min_value).toBe('number');
    });
  });

  describe('Healthcare', () => {
    test('getHealthcareByFacility returns correctly typed array', () => {
      const res = getHealthcareByFacility(db, 'Cherry Pharmacy', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(res[0].facility_name).toContain('Cherry');
    });

    test('getHealthcareByWard returns correctly typed array', () => {
      const res = getHealthcareByWard(db, 7, '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].ward_id).toBe(7);
      }
    });

    test('getHealthcareStatsByFacility returns stats', () => {
      const res = getHealthcareStatsByFacility(db, 'Cherry Pharmacy', '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      if (res.length >= 7) {
        expect(res[6].avg_wait).toBeGreaterThan(res[0].avg_wait);
      }
    });

    test('getHealthcareWaitTimes returns aggregates by facility', () => {
      const res = getHealthcareWaitTimes(db, '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(typeof res[0].facility_name).toBe('string');
      expect(typeof res[0].avg_wait).toBe('number');
    });
  });

  describe('Community', () => {
    test('getCommunityByCategory returns correctly typed array', () => {
      const res = getCommunityByCategory(db, 'Weekend Cleanup', '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].category).toBe('Weekend Cleanup');
      }
    });

    test('getCommunityByWard returns correctly typed array', () => {
      const res = getCommunityByWard(db, 3, '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].ward_id).toBe(3);
      }
    });

    test('getCommunityParticipationStats returns stats', () => {
      const res = getCommunityParticipationStats(db, '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(res[0].total_participants).toBeGreaterThan(0);
      expect(typeof res[0].category).toBe('string');
    });
  });

  describe('Reports', () => {
    test('getReportsByType returns correctly typed array', () => {
      const res = getReportsByType(db, 'Pothole', '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].report_type).toBe('Pothole');
      }
    });

    test('getReportsByWard returns correctly typed array', () => {
      const res = getReportsByWard(db, 1, '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].ward_id).toBe(1);
      }
    });

    test('getReportsByStatus returns correctly typed array', () => {
      const res = getReportsByStatus(db, 'Resolved', '2026-06-25T00:00:00Z');
      if (res.length > 0) {
        expect(res[0].status).toBe('Resolved');
      }
    });

    test('getReportsResolutionStats returns stats', () => {
      const res = getReportsResolutionStats(db, '2026-06-25T00:00:00Z');
      expect(res.length).toBeGreaterThan(0);
      expect(res[0].resolved_count).toBeLessThanOrEqual(res[0].total_count);
    });
  });

  describe('Anomalies module verification', () => {
    test('detectAnomaliesZScore returns correct shape', () => {
      const res = detectAnomaliesZScore(db, 'transit_observations', 'delay_minutes', 'route_id', '22 Clark');
      expect(res.length).toBeGreaterThan(0);
      expect(typeof res[0].day).toBe('string');
      expect(typeof res[0].day_avg).toBe('number');
      if (res[0].z_score !== null) {
        expect(typeof res[0].z_score).toBe('number');
      }
      expect(typeof res[0].is_anomaly).toBe('number');
    });

    test('detectAnomaliesMovingAvg returns correct shape', () => {
      const res = detectAnomaliesMovingAvg(db, 'healthcare_observations', 'wait_time_minutes', 'source_name', 'Pharmacy Wait Times');
      expect(res.length).toBeGreaterThan(0);
      expect(typeof res[0].day).toBe('string');
      expect(typeof res[0].day_avg).toBe('number');
      expect(typeof res[0].ma_3day).toBe('number');
      expect(typeof res[0].deviation).toBe('number');
      expect(typeof res[0].is_anomaly).toBe('number');
    });
  });
});
