/**
 * Wave 0 — prompts.test.ts
 *
 * Tests for buildInstructions():
 * - Base prompt is returned when no cardItemContext
 * - Card item context adds domain-specific tool hint
 * - Each of the 5 known domains maps to the correct tool name
 * - Unknown domain falls back to base instructions
 * - Card insight text is included verbatim
 * - Base instructions include all required keyword constraints:
 *   - No hedging phrases
 *   - No fabricated data
 *   - 1-2 sentence limit
 *   - Available domains list
 *   - getPreferences tool mention
 *   - Date range (June 25 to July 2, 2026)
 */

import { describe, expect, test } from "vitest";
import { buildInstructions } from "../prompts";
import type { CardItemContext } from "../types";

describe("buildInstructions", () => {
  test("returns base instructions when no cardItemContext is provided", () => {
    const result = buildInstructions();
    expect(result).toContain("DailyCity");
    expect(result).toContain("transit, environment, healthcare, community, reports");
    expect(result).toContain("getPreferences");
  });

  test("returns base instructions for undefined cardItemContext", () => {
    const result = buildInstructions(undefined);
    expect(result).toContain("DailyCity");
  });

  test("includes domain-specific tool hint for transit card item", () => {
    const ctx: CardItemContext = {
      domain: "transit",
      insight: "Bus 22 is delayed 15 minutes",
    };
    const result = buildInstructions(ctx);
    expect(result).toContain("queryTransit");
    expect(result).toContain('"Bus 22 is delayed 15 minutes"');
    expect(result).toContain("The user tapped a card item about transit");
    expect(result).toContain("All other tools remain available");
  });

  test("includes domain-specific tool hint for environment card item", () => {
    const ctx: CardItemContext = {
      domain: "environment",
      insight: "AQI is high today",
    };
    const result = buildInstructions(ctx);
    expect(result).toContain("queryEnvironment");
    expect(result).toContain('"AQI is high today"');
  });

  test("includes domain-specific tool hint for healthcare card item", () => {
    const ctx: CardItemContext = {
      domain: "healthcare",
      insight: "Wait times exceed 30 minutes",
    };
    const result = buildInstructions(ctx);
    expect(result).toContain("queryHealthcare");
    expect(result).toContain('"Wait times exceed 30 minutes"');
  });

  test("includes domain-specific tool hint for community card item", () => {
    const ctx: CardItemContext = {
      domain: "community",
      insight: "3 active programs in your ward",
    };
    const result = buildInstructions(ctx);
    expect(result).toContain("queryCommunity");
    expect(result).toContain('"3 active programs in your ward"');
  });

  test("includes domain-specific tool hint for reports card item", () => {
    const ctx: CardItemContext = {
      domain: "reports",
      insight: "Pothole reported on Main St",
    };
    const result = buildInstructions(ctx);
    expect(result).toContain("queryReports");
    expect(result).toContain('"Pothole reported on Main St"');
  });

  test("falls back to base instructions for unknown domain", () => {
    const ctx = {
      domain: "bogus" as any,
      insight: "Something happened",
    };
    const result = buildInstructions(ctx);
    // Should return base instructions without any domain hint
    expect(result).toBe(buildInstructions());
  });

  test("base instructions contain no-hedging constraint", () => {
    const result = buildInstructions();
    expect(result).toContain("Never hedge");
  });

  test("base instructions contain 1-2 sentence limit", () => {
    const result = buildInstructions();
    expect(result).toContain("1-2 sentences");
  });

  test("base instructions contain date range acknowledgment", () => {
    const result = buildInstructions();
    expect(result).toContain("June 25 to July 2, 2026");
  });

  test("base instructions contain no-fabrication rule", () => {
    const result = buildInstructions();
    expect(result).toContain("Do not fabricate data");
  });

  test("base instructions contain entity traceability requirement", () => {
    const result = buildInstructions();
    expect(result).toContain("Every entity");
    expect(result).toContain("must come from a tool result");
  });

  test("base instructions contain error retry guidance", () => {
    const result = buildInstructions();
    expect(result).toContain("If a tool returns an error");
    expect(result).toContain("retry with corrected parameters");
  });
});
