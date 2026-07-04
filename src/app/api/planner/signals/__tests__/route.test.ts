/**
 * Nyquist gap validation: GET /api/planner/signals route.
 *
 * Tests:
 * - Returns 200 with { aggregates, anomalyCounts, computedAt }
 * - Returns 500 on DB error
 * - Proper response shape
 */

import { describe, expect, test, vi, beforeEach } from "vitest";

// Mock getDB and query functions
const mockAggregates = [
  { id: 1, ward_id: 3, domain: "transit", metric_name: "avg_delay_minutes", avg_value: 12.5, sample_count: 100, computed_at: "2026-07-04T00:00:00Z" },
  { id: 2, ward_id: 3, domain: "environment", metric_name: "avg_aqi", avg_value: 45.0, sample_count: 80, computed_at: "2026-07-04T00:00:00Z" },
];

const mockAnomalyCounts = [
  { ward_id: 8, domain: "transit", count: 3, max_severity: "high" },
  { ward_id: 12, domain: "environment", count: 1, max_severity: "medium" },
];

const mockQueryPlannerAggregates = vi.fn();
const mockQueryWardAnomalies = vi.fn();

vi.mock("@/db", () => ({
  getDB: vi.fn(() => ({})),
}));

vi.mock("@/db/queries/planner", () => ({
  queryPlannerAggregates: (...args: any[]) => mockQueryPlannerAggregates(...args),
  queryWardAnomalies: (...args: any[]) => mockQueryWardAnomalies(...args),
}));

import { GET } from "../route";

describe("GET /api/planner/signals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQueryPlannerAggregates.mockReturnValue(mockAggregates);
    mockQueryWardAnomalies.mockReturnValue(mockAnomalyCounts);
  });

  test("returns 200 with aggregates, anomalyCounts, and computedAt", async () => {
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toHaveProperty("aggregates");
    expect(body).toHaveProperty("anomalyCounts");
    expect(body).toHaveProperty("computedAt");

    expect(Array.isArray(body.aggregates)).toBe(true);
    expect(body.aggregates).toEqual(mockAggregates);

    expect(Array.isArray(body.anomalyCounts)).toBe(true);
    expect(body.anomalyCounts).toEqual(mockAnomalyCounts);

    expect(typeof body.computedAt).toBe("string");
    // Should be a valid ISO date
    expect(new Date(body.computedAt).toISOString()).toBe(body.computedAt);
  });

  test("calls queryPlannerAggregates and queryWardAnomalies with correct parameters", async () => {
    await GET();

    expect(mockQueryPlannerAggregates).toHaveBeenCalledTimes(1);
    expect(mockQueryWardAnomalies).toHaveBeenCalledTimes(1);
    // Second arg to queryWardAnomalies should be the hardcoded since date
    expect(mockQueryWardAnomalies).toHaveBeenCalledWith(expect.anything(), "2026-06-25");
  });

  test("returns empty anomalyCounts array when no anomalies", async () => {
    mockQueryWardAnomalies.mockReturnValue([]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.anomalyCounts).toEqual([]);
    expect(body.aggregates.length).toBeGreaterThan(0);
  });

  test("returns 500 with error message when queryPlannerAggregates throws", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockQueryPlannerAggregates.mockImplementation(() => {
      throw new Error("DB connection failed");
    });

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toHaveProperty("error");
    expect(body.error).toBe("Failed to load planner signals");

    consoleSpy.mockRestore();
  });

  test("returns 500 with error message when queryWardAnomalies throws", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockQueryPlannerAggregates.mockReturnValue(mockAggregates);
    mockQueryWardAnomalies.mockImplementation(() => {
      throw new Error("Table missing");
    });

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Failed to load planner signals");

    consoleSpy.mockRestore();
  });

  test("console.error is called with correct prefix on error", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockQueryPlannerAggregates.mockImplementation(() => {
      throw new Error("Boom");
    });

    await GET();

    expect(consoleSpy).toHaveBeenCalledWith(
      "[GET /api/planner/signals] Error:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});
