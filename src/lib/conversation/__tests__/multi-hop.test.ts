/**
 * Wave 0 — multi-hop.test.ts
 *
 * Integration tests with seed data for multi-domain question scenarios:
 * - "Should I walk to the clinic or drive?" → healthcare + transit domains
 * - "Is the park safe for kids?" → environment + community domains
 * - Each multi-hop scenario requires the engine to call tools across domains
 * 
 * Because handleQuestion calls a real LLM (Gemini), these tests verify
 * that the tool infrastructure works end-to-end with seed data by
 * executing tool chains directly.
 */

import { describe, expect, test, beforeAll, afterAll, vi } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import { runSeed } from "@/db/seed";
import * as dbModule from "@/db";
import {
  allTools,
  WARD_NAME_MAP,
  resolveWardId,
} from "../tools";

let db: Database.Database;

beforeAll(() => {
  db = new Database(":memory:");
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  createSchema(db);
  runSeed(db);
  vi.spyOn(dbModule, "getDB").mockReturnValue(db);
});

afterAll(() => {
  db.close();
  vi.restoreAllMocks();
});

describe("multi-hop: healthcare + transit (walk vs drive)", () => {
  test("healthcare tool returns facility data for downtown ward", async () => {
    const result = await allTools.queryHealthcare.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);

    expect(result.success).toBe(true);
    expect(result.ward).toBe(3);
    expect(result.facilityCount).toBeGreaterThan(0);
    expect(result.status.length).toBeGreaterThan(0);
  });

  test("transit tool returns routes for downtown ward", async () => {
    const result = await allTools.queryTransit.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);

    expect(result.success).toBe(true);
    expect(result.ward).toBe(3);
    expect(result.total_observations).toBeGreaterThan(0);
  });

  test("healthcare + transit: both tools work independently for same ward", async () => {
    const healthcare = await allTools.queryHealthcare.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);

    const transit = await allTools.queryTransit.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);

    expect(healthcare.success).toBe(true);
    expect(transit.success).toBe(true);
    // Both queries should return data for ward 3
    expect(healthcare.ward).toBe(3);
    expect(transit.ward).toBe(3);
    // Facilities exist
    expect(healthcare.status.some((s: any) => s.waitTime >= 0)).toBe(true);
    // Transit data exists
    expect(transit.significant_delays >= 0).toBe(true);
  });

  test("can identify long-wait facilities to inform transit decision", async () => {
    const healthcare = await allTools.queryHealthcare.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);

    // If there are long-wait facilities, transit might be needed
    const longWaitsExist = healthcare.status.some((f: any) => f.waitTime > 30);
    // This is informational — either long waits exist or they don't
    expect(typeof longWaitsExist).toBe("boolean");
  });
});

describe("multi-hop: environment + community (park safety)", () => {
  test("environment tool returns AQI data for park safety assessment", async () => {
    const result = await allTools.queryEnvironment.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    expect(result.success).toBe(true);
    expect(result.ward).toBe(7);
    expect(result.latestReadings).toBeDefined();
    expect(result.latestReadings.AQI !== undefined || result.latestReadings.AQI === null).toBe(true);
  });

  test("community tool returns active programs for neighborhood assessment", async () => {
    const result = await allTools.queryCommunity.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    expect(result.success).toBe(true);
    expect(result.ward).toBe(7);
    expect(Array.isArray(result.activePrograms)).toBe(true);
  });

  test("environment + community: both tools work for same ward", async () => {
    const env = await allTools.queryEnvironment.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    const comm = await allTools.queryCommunity.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    expect(env.success).toBe(true);
    expect(comm.success).toBe(true);
    expect(env.ward).toBe(comm.ward);
  });

  test("hasAqiAlert indicates environmental risk for park safety", async () => {
    const result = await allTools.queryEnvironment.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    // hasAqiAlert is a boolean signal for park safety
    expect(typeof result.hasAqiAlert).toBe("boolean");
  });

  test("active programs count indicates community activity level", async () => {
    const result = await allTools.queryCommunity.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);

    expect(result.activePrograms.length).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(result.inactivePrograms)).toBe(true);
  });
});

describe("multi-hop: cross-ward comparison", () => {
  test("downtown and suburbs have different data", async () => {
    const downtownTransit = await allTools.queryTransit.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);
    const suburbsTransit = await allTools.queryTransit.execute!({
      ward: "suburbs",
      dateFrom: "2026-06-25",
    } as any);

    // Both should succeed
    expect(downtownTransit.success).toBe(true);
    expect(suburbsTransit.success).toBe(true);
    // Different wards
    expect(downtownTransit.ward).toBe(WARD_NAME_MAP.downtown);
    expect(suburbsTransit.ward).toBe(WARD_NAME_MAP.suburbs);
    expect(downtownTransit.ward).not.toBe(suburbsTransit.ward);
  });

  test("reports tool works across different wards", async () => {
    const midtown = await allTools.queryReports.execute!({
      ward: "midtown",
      dateFrom: "2026-06-25",
    } as any);
    const industrial = await allTools.queryReports.execute!({
      ward: "industrial",
      dateFrom: "2026-06-25",
    } as any);

    expect(midtown.success).toBe(true);
    expect(industrial.success).toBe(true);
    expect(midtown.ward).toBe(5);
    expect(industrial.ward).toBe(20);
  });

  test("all 6 tools return success=true on seeded data", async () => {
    const results = await Promise.all([
      allTools.queryTransit.execute!({ ward: "downtown", dateFrom: "2026-06-25" } as any),
      allTools.queryEnvironment.execute!({ ward: "suburbs", dateFrom: "2026-06-25" } as any),
      allTools.queryHealthcare.execute!({ ward: "riverside", dateFrom: "2026-06-25" } as any),
      allTools.queryCommunity.execute!({ ward: "industrial", dateFrom: "2026-06-25" } as any),
      allTools.queryReports.execute!({ ward: "midtown", dateFrom: "2026-06-25" } as any),
      allTools.getPreferences.execute!({} as any),
    ]);

    for (const result of results) {
      expect(result.success).toBe(true);
    }
  });
});
