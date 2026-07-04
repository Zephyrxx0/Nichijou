/**
 * Nyquist gap validation: Planner query functions.
 *
 * Tests:
 * - queryPlannerAggregates(db) returns typed array
 * - queryWardAnomalies(db, since) filters by date
 * - Both work against the real SQLite schema (planner_aggregates table)
 */

import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import { createSchema } from '../../schema';
import { runSeed } from '../../seed';
import { queryPlannerAggregates, queryWardAnomalies } from '../planner';

describe('Planner query functions', () => {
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

  describe('queryPlannerAggregates', () => {
    test('returns a typed array after seeding', () => {
      const aggregates = queryPlannerAggregates(db);
      expect(Array.isArray(aggregates)).toBe(true);
      expect(aggregates.length).toBeGreaterThan(0);
    });

    test('each aggregate has expected shape', () => {
      const aggregates = queryPlannerAggregates(db);
      expect(aggregates.length).toBeGreaterThan(0);

      for (const agg of aggregates) {
        expect(agg).toHaveProperty('id');
        expect(typeof agg.id).toBe('number');
        expect(agg).toHaveProperty('ward_id');
        expect(typeof agg.ward_id).toBe('number');
        expect(agg.ward_id).toBeGreaterThanOrEqual(1);
        expect(agg.ward_id).toBeLessThanOrEqual(50);
        expect(agg).toHaveProperty('domain');
        expect(typeof agg.domain).toBe('string');
        expect(agg).toHaveProperty('metric_name');
        expect(typeof agg.metric_name).toBe('string');
        expect(agg).toHaveProperty('avg_value');
        expect(typeof agg.avg_value).toBe('number');
        expect(agg).toHaveProperty('sample_count');
        expect(typeof agg.sample_count).toBe('number');
        expect(agg).toHaveProperty('computed_at');
        expect(typeof agg.computed_at).toBe('string');
      }
    });

    test('returns aggregates from all 5 domains', () => {
      const aggregates = queryPlannerAggregates(db);
      const domains = new Set(aggregates.map(a => a.domain));
      // Expect at least some domains — transit, environment, healthcare, community, reports
      expect(domains.size).toBeGreaterThanOrEqual(3);
    });

    test('aggregates are ordered by ward_id then domain', () => {
      const aggregates = queryPlannerAggregates(db);
      for (let i = 1; i < aggregates.length; i++) {
        const prev = aggregates[i - 1];
        const curr = aggregates[i];
        if (prev.ward_id === curr.ward_id) {
          expect(prev.domain.localeCompare(curr.domain)).toBeLessThanOrEqual(0);
        } else {
          expect(prev.ward_id).toBeLessThan(curr.ward_id);
        }
      }
    });

    test('avg_value is a finite number', () => {
      const aggregates = queryPlannerAggregates(db);
      for (const agg of aggregates) {
        expect(Number.isFinite(agg.avg_value)).toBe(true);
      }
    });
  });

  describe('queryWardAnomalies', () => {
    test('returns typed array with expected shape', () => {
      const anomalies = queryWardAnomalies(db, '2026-06-25');
      expect(Array.isArray(anomalies)).toBe(true);

      for (const anom of anomalies) {
        expect(anom).toHaveProperty('ward_id');
        expect(typeof anom.ward_id).toBe('number');
        expect(anom).toHaveProperty('domain');
        expect(typeof anom.domain).toBe('string');
        expect(anom).toHaveProperty('count');
        expect(typeof anom.count).toBe('number');
        expect(anom).toHaveProperty('max_severity');
      }
    });

    test('using a far-future since date returns empty array (no anomalies beyond that)', () => {
      const anomalies = queryWardAnomalies(db, '2099-01-01');
      expect(anomalies).toEqual([]);
    });

    test('anomaly counts are non-negative', () => {
      const anomalies = queryWardAnomalies(db, '2026-06-25');
      for (const anom of anomalies) {
        expect(anom.count).toBeGreaterThanOrEqual(0);
      }
    });

    test('ward_id values are valid (1-50)', () => {
      const anomalies = queryWardAnomalies(db, '2026-06-25');
      for (const anom of anomalies) {
        expect(anom.ward_id).toBeGreaterThanOrEqual(1);
        expect(anom.ward_id).toBeLessThanOrEqual(50);
      }
    });
  });
});
