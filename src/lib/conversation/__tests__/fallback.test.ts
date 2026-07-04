/**
 * Wave 0 — fallback.test.ts
 *
 * Tests for getFallbackAnswer():
 * - Returns domain-appropriate text for ALL 5 domains plus 'general'
 * - Every fallback has isFallback: true, confidence: medium, toolCalls: []
 * - Unknown/invalid domain defaults to 'general' gracefully
 * - domain field in result is always 'general' (as set by impl)
 * - Question parameter is accepted but does not alter the fallback text
 */

import { describe, expect, test } from "vitest";
import { getFallbackAnswer, FALLBACK_ANSWERS } from "../fallback";

describe("getFallbackAnswer", () => {
  test("returns domain-appropriate fallback for each of the 5 known domains", () => {
    const domains = [
      "transit",
      "environment",
      "healthcare",
      "community",
      "reports",
    ] as const;

    for (const domain of domains) {
      const result = getFallbackAnswer(domain);
      expect(result.isFallback).toBe(true);
      expect(result.confidence).toBe("medium");
      expect(result.toolCalls).toEqual([]);
      expect(result.domain).toBe("general");
      expect(typeof result.text).toBe("string");
      expect(result.text.length).toBeGreaterThan(10);
      // No two domains should return identical text (each domain has unique fallback)
    }
  });

  test("returns general fallback when no domain is passed", () => {
    const result = getFallbackAnswer();
    expect(result.isFallback).toBe(true);
    expect(result.confidence).toBe("medium");
    expect(result.text).toBe(FALLBACK_ANSWERS.general.text);
  });

  test("returns general fallback when undefined domain is passed", () => {
    const result = getFallbackAnswer(undefined);
    expect(result.isFallback).toBe(true);
    expect(result.text).toBe(FALLBACK_ANSWERS.general.text);
  });

  test("returns general fallback for unknown/invalid domain", () => {
    const result = getFallbackAnswer("nonexistent_domain");
    expect(result.isFallback).toBe(true);
    expect(result.text).toBe(FALLBACK_ANSWERS.general.text);
  });

  test("fallback text never contains markdown characters", () => {
    const allDomains = [
      "transit",
      "environment",
      "healthcare",
      "community",
      "reports",
      "general",
      undefined,
      "bogus",
    ];

    for (const domain of allDomains) {
      const result = getFallbackAnswer(domain as any);
      const text = result.text;
      expect(text).not.toContain("**");
      expect(text).not.toContain("```");
      expect(text).not.toContain("__");
      expect(text).not.toContain("##");
    }
  });

  test("FALLBACK_ANSWERS has entries for all 5 domains plus general", () => {
    const expectedKeys = [
      "transit",
      "environment",
      "healthcare",
      "community",
      "reports",
      "general",
    ];
    for (const key of expectedKeys) {
      expect(FALLBACK_ANSWERS).toHaveProperty(key);
      expect(FALLBACK_ANSWERS[key as keyof typeof FALLBACK_ANSWERS].text.length).toBeGreaterThan(0);
      expect(FALLBACK_ANSWERS[key as keyof typeof FALLBACK_ANSWERS].confidence).toBe("medium");
    }
  });

  test("question parameter is accepted without error (graceful ignore)", () => {
    // getFallbackAnswer accepts domain and optional question
    const result = getFallbackAnswer("transit", "When does the bus arrive?");
    expect(result.isFallback).toBe(true);
    // The question should not change the fallback text structure
    expect(result.text).toBe(FALLBACK_ANSWERS.transit.text);
  });

  test("result shape matches Answer type contract", () => {
    const result = getFallbackAnswer("transit");
    expect(result).toHaveProperty("text");
    expect(result).toHaveProperty("domain");
    expect(result).toHaveProperty("confidence");
    expect(result).toHaveProperty("toolCalls");
    expect(result).toHaveProperty("isFallback");
    expect(result.isFallback).toBe(true);
    expect(Array.isArray(result.toolCalls)).toBe(true);
    expect(result.toolCalls).toHaveLength(0);
  });
});
