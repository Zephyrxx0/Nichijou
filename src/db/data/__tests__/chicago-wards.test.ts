/**
 * Nyquist gap validation: Chicago wards data integrity.
 *
 * Tests:
 * - CHICAGO_WARDS exports array of 50 entries
 * - Each entry has ward_id (1-50), name (string), lat (number), lng (number)
 * - All coordinates are valid Chicago area (~41.7-42.0 lat, ~-87.9 to -87.5 lng)
 * - getWardLocation works correctly
 */

import { describe, test, expect } from 'vitest';
import { CHICAGO_WARDS, getWardLocation, WardLocation } from '../chicago-wards';

const CHICAGO_LAT_MIN = 41.6;
const CHICAGO_LAT_MAX = 42.1;
const CHICAGO_LNG_MIN = -88.0;
const CHICAGO_LNG_MAX = -87.4;

describe('CHICAGO_WARDS', () => {
  test('exports array of exactly 50 wards', () => {
    expect(Array.isArray(CHICAGO_WARDS)).toBe(true);
    expect(CHICAGO_WARDS).toHaveLength(50);
  });

  test('each ward has correct shape: ward_id (number), name (string), lat (number), lng (number)', () => {
    for (const ward of CHICAGO_WARDS) {
      expect(ward).toHaveProperty('ward_id');
      expect(typeof ward.ward_id).toBe('number');
      expect(ward).toHaveProperty('name');
      expect(typeof ward.name).toBe('string');
      expect(ward.name.length).toBeGreaterThan(0);
      expect(ward).toHaveProperty('lat');
      expect(typeof ward.lat).toBe('number');
      expect(ward).toHaveProperty('lng');
      expect(typeof ward.lng).toBe('number');
    }
  });

  test('ward_id values are unique and in range 1-50', () => {
    const ids = CHICAGO_WARDS.map(w => w.ward_id);
    const uniqueIds = new Set(ids);

    expect(uniqueIds.size).toBe(50);
    for (const id of ids) {
      expect(id).toBeGreaterThanOrEqual(1);
      expect(id).toBeLessThanOrEqual(50);
    }
  });

  test('all coordinates are within valid Chicago bounds', () => {
    for (const ward of CHICAGO_WARDS) {
      expect(ward.lat).toBeGreaterThanOrEqual(CHICAGO_LAT_MIN);
      expect(ward.lat).toBeLessThanOrEqual(CHICAGO_LAT_MAX);
      expect(ward.lng).toBeGreaterThanOrEqual(CHICAGO_LNG_MIN);
      expect(ward.lng).toBeLessThanOrEqual(CHICAGO_LNG_MAX);
    }
  });

  test('getWardLocation returns correct ward for valid ID', () => {
    const ward = getWardLocation(3);
    expect(ward).toBeDefined();
    expect(ward!.ward_id).toBe(3);
    expect(ward!.name).toBe('Bronzeville');
  });

  test('getWardLocation returns undefined for invalid ID', () => {
    expect(getWardLocation(0)).toBeUndefined();
    expect(getWardLocation(51)).toBeUndefined();
    expect(getWardLocation(99)).toBeUndefined();
    expect(getWardLocation(-1)).toBeUndefined();
  });
});
