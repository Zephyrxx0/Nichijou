import { describe, expect, test } from "vitest";
import { STATIC_FALLBACK_CARD } from "../fallback";
import { cardItemSchema } from "../schema";

describe("STATIC_FALLBACK_CARD", () => {
  test("has exactly 5 items", () => {
    expect(STATIC_FALLBACK_CARD).toHaveLength(5);
  });

  test("has one item per domain with no duplicates", () => {
    const domains = STATIC_FALLBACK_CARD.map((item) => item.domain);
    expect(domains).toContain("transit");
    expect(domains).toContain("environment");
    expect(domains).toContain("healthcare");
    expect(domains).toContain("community");
    expect(domains).toContain("reports");
    expect(new Set(domains).size).toBe(5);
  });

  test("every item has all required fields", () => {
    for (const item of STATIC_FALLBACK_CARD) {
      expect(item.domain).toBeTruthy();
      expect(item.icon).toBeTruthy();
      expect(item.title).toBeTruthy();
      expect(item.summary).toBeTruthy();
      expect(item.insight).toBeTruthy();
      expect(item.confidence).toBeTruthy();
      expect(item.time).toBeTruthy();
      expect(item.id).toBeTruthy();
    }
  });

  test("every item passes cardItemSchema.parse", () => {
    for (const item of STATIC_FALLBACK_CARD) {
      expect(() => cardItemSchema.parse(item)).not.toThrow();
    }
  });

  test("no items have empty, null, or undefined fields", () => {
    for (const item of STATIC_FALLBACK_CARD) {
      for (const [key, value] of Object.entries(item)) {
        expect(value).not.toBeNull();
        expect(value).not.toBeUndefined();
        if (typeof value === "string") {
          expect(value.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});
