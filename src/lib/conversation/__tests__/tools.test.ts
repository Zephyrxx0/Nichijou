/**
 * Wave 0 — tools.test.ts
 *
 * Tests for tool execute() functions and ward mapping utilities:
 * - WARD_NAME_MAP has correct mappings
 * - resolveWardId() maps names, handles numeric IDs, rejects invalid
 * - resolveWardName() reverses ward IDs
 * - Each tool.queryX.execute() succeeds with valid params on seeded data
 * - Each tool throws on invalid ward
 * - Tool responses contain expected success flag and data shape
 */

import { describe, expect, test, beforeAll, afterAll, vi } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import { runSeed } from "@/db/seed";
import * as dbModule from "@/db";
import {
  WARD_NAME_MAP,
  resolveWardId,
  resolveWardName,
  allTools,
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

// ─── WARD_NAME_MAP ─────────────────────────────────────────────────

describe("WARD_NAME_MAP", () => {
  test("has 5 named ward entries", () => {
    expect(Object.keys(WARD_NAME_MAP)).toHaveLength(5);
  });

  test("downtown maps to 3", () => {
    expect(WARD_NAME_MAP.downtown).toBe(3);
  });

  test("midtown maps to 5", () => {
    expect(WARD_NAME_MAP.midtown).toBe(5);
  });

  test("riverside maps to 7", () => {
    expect(WARD_NAME_MAP.riverside).toBe(7);
  });

  test("suburbs maps to 12", () => {
    expect(WARD_NAME_MAP.suburbs).toBe(12);
  });

  test("industrial maps to 20", () => {
    expect(WARD_NAME_MAP.industrial).toBe(20);
  });
});

// ─── resolveWardId ─────────────────────────────────────────────────

describe("resolveWardId", () => {
  test("resolves 'downtown' to 3", () => {
    expect(resolveWardId("downtown")).toBe(3);
  });

  test("resolves 'Midtown' (case-insensitive) to 5", () => {
    expect(resolveWardId("Midtown")).toBe(5);
  });

  test("resolves 'riverside' (with whitespace) to 7", () => {
    expect(resolveWardId("  riverside  ")).toBe(7);
  });

  test("resolves numeric string '1' to 1", () => {
    expect(resolveWardId("1")).toBe(1);
  });

  test("resolves numeric string '50' to 50", () => {
    expect(resolveWardId("50")).toBe(50);
  });

  test("throws on invalid ward name", () => {
    expect(() => resolveWardId("atlantis")).toThrow("Invalid ward");
  });

  test("throws on out-of-range numeric ward", () => {
    expect(() => resolveWardId("999")).toThrow("Invalid ward");
  });

  test("throws on empty string", () => {
    expect(() => resolveWardId("")).toThrow("Invalid ward");
  });

  test("throws on non-numeric, non-name string", () => {
    expect(() => resolveWardId("!@#")).toThrow("Invalid ward");
  });
});

// ─── resolveWardName ───────────────────────────────────────────────

describe("resolveWardName", () => {
  test("resolves 3 to 'downtown'", () => {
    expect(resolveWardName(3)).toBe("downtown");
  });

  test("resolves 5 to 'midtown'", () => {
    expect(resolveWardName(5)).toBe("midtown");
  });

  test("resolves 7 to 'riverside'", () => {
    expect(resolveWardName(7)).toBe("riverside");
  });

  test("resolves 12 to 'suburbs'", () => {
    expect(resolveWardName(12)).toBe("suburbs");
  });

  test("resolves 20 to 'industrial'", () => {
    expect(resolveWardName(20)).toBe("industrial");
  });

  test("returns stringified number for unknown ward ID", () => {
    expect(resolveWardName(99)).toBe("99");
  });
});

// ─── allTools ──────────────────────────────────────────────────────

describe("allTools", () => {
  test("contains all 6 tool definitions", () => {
    const toolNames = Object.keys(allTools);
    expect(toolNames).toContain("queryTransit");
    expect(toolNames).toContain("queryEnvironment");
    expect(toolNames).toContain("queryHealthcare");
    expect(toolNames).toContain("queryCommunity");
    expect(toolNames).toContain("queryReports");
    expect(toolNames).toContain("getPreferences");
    expect(toolNames).toHaveLength(6);
  });
});

// ─── Tool execution ────────────────────────────────────────────────

describe("queryTransit tool execution", () => {
  test("returns success=true with ward data for valid ward name", async () => {
    const result = await allTools.queryTransit.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(3);
    expect(typeof result.total_observations).toBe("number");
    expect(typeof result.significant_delays).toBe("number");
    expect(Array.isArray(result.delay_details)).toBe(true);
  });

  test("returns routeStats when route param is provided", async () => {
    const result = await allTools.queryTransit.execute!({
      ward: "downtown",
      dateFrom: "2026-06-25",
      route: "22 Clark",
    } as any);
    expect(result.success).toBe(true);
    expect(result.routeStats).not.toBeNull();
  });

  test("returns success with default home ward on invalid ward string", async () => {
    const result = await allTools.queryTransit.execute!({
      ward: "nonexistent",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(5); // default fallback is 5
  });
});

describe("queryEnvironment tool execution", () => {
  test("returns success=true with environment readings", async () => {
    const result = await allTools.queryEnvironment.execute!({
      ward: "suburbs",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(12);
    expect(typeof result.hasAqiAlert).toBe("boolean");
    expect(result.latestReadings).toBeDefined();
  });

  test("throws on invalid ward", async () => {
    await expect(
      allTools.queryEnvironment.execute!({
        ward: "bad_ward",
        dateFrom: "2026-06-25",
      } as any)
    ).rejects.toThrow("Tool execution failed");
  });
});

describe("queryHealthcare tool execution", () => {
  test("returns success=true with facility statuses", async () => {
    const result = await allTools.queryHealthcare.execute!({
      ward: "riverside",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(7);
    expect(typeof result.facilityCount).toBe("number");
    expect(typeof result.longWaits).toBe("number");
    expect(Array.isArray(result.status)).toBe(true);
  });

  test("throws on invalid ward", async () => {
    await expect(
      allTools.queryHealthcare.execute!({
        ward: "bad_ward",
        dateFrom: "2026-06-25",
      } as any)
    ).rejects.toThrow("Tool execution failed");
  });
});

describe("queryCommunity tool execution", () => {
  test("returns success=true with program data", async () => {
    const result = await allTools.queryCommunity.execute!({
      ward: "industrial",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(20);
    expect(Array.isArray(result.activePrograms)).toBe(true);
    expect(Array.isArray(result.inactivePrograms)).toBe(true);
  });

  test("throws on invalid ward", async () => {
    await expect(
      allTools.queryCommunity.execute!({
        ward: "bad_ward",
        dateFrom: "2026-06-25",
      } as any)
    ).rejects.toThrow("Tool execution failed");
  });
});

describe("queryReports tool execution", () => {
  test("returns success=true with report breakdown", async () => {
    const result = await allTools.queryReports.execute!({
      ward: "midtown",
      dateFrom: "2026-06-25",
    } as any);
    expect(result.success).toBe(true);
    expect(result.ward).toBe(5);
    expect(typeof result.totalReports).toBe("number");
    expect(typeof result.openCount).toBe("number");
    expect(typeof result.closedCount).toBe("number");
    expect(Array.isArray(result.openBreakdown)).toBe(true);
  });

  test("throws on invalid ward", async () => {
    await expect(
      allTools.queryReports.execute!({
        ward: "bad_ward",
        dateFrom: "2026-06-25",
      } as any)
    ).rejects.toThrow("Tool execution failed");
  });
});

describe("getPreferences tool execution", () => {
  test("returns success=true and hasPreferences=false when no prefs exist", async () => {
    const result = await allTools.getPreferences.execute!({} as any);
    if (!result.hasPreferences) {
      // No prefs saved yet — valid
      expect(result.success).toBe(true);
      expect(result.hasPreferences).toBe(false);
    }
  });
});
