/**
 * Wave 0 — format.test.ts
 *
 * Answer format assertions for quality guarantees:
 * - Fallback answers never contain markdown (** _, __, ##, ```)
 * - Fallback answers never contain hedging phrases
 * - Fallback answers are 1-3 sentences
 * - Answers have entity traceability via domain-specific keywords
 * - Confidence is always one of 'high' | 'medium' | 'low'
 * - isFallback is always boolean
 * - toolCalls is always an array
 * - Answer domain is always a valid domain enum value
 */

import { describe, expect, test } from "vitest";
import { getFallbackAnswer, FALLBACK_ANSWERS } from "../fallback";
import { answerSchema } from "../types";
import type { Answer } from "../types";

const ALL_DOMAINS = [
  "transit",
  "environment",
  "healthcare",
  "community",
  "reports",
  "general",
] as const;

const HEDGING_PHRASES = [
  "you should check with",
  "verify with",
  "consult",
  "I think",
  "maybe",
  "perhaps",
  "possibly",
  "I'm not sure",
  "could be",
  "might be",
];

describe("answer format — no markdown", () => {
  test("all fallback answers are free of markdown syntax", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      const text = result.text;

      expect(text).not.toContain("**");
      expect(text).not.toContain("__");
      expect(text).not.toContain("##");
      expect(text).not.toContain("```");
      expect(text).not.toContain("~~");
      expect(text).not.toMatch(/\*\*[^*]+\*\*/);
      expect(text).not.toMatch(/__[^_]+__/);
    }
  });
});

describe("answer format — no hedging phrases", () => {
  test("all fallback answers avoid hedging language", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      const text = result.text.toLowerCase();

      for (const phrase of HEDGING_PHRASES) {
        expect(text).not.toContain(phrase.toLowerCase());
      }
    }
  });
});

describe("answer format — 1-3 sentences", () => {
  test("all fallback answers are 1-3 sentences", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      const sentenceCount = countSentences(result.text);
      expect(sentenceCount).toBeGreaterThanOrEqual(1);
      expect(sentenceCount).toBeLessThanOrEqual(3);
    }
  });

  function countSentences(text: string): number {
    // Split on . ! ? followed by space or end
    const matches = text.match(/[.!?](?:\s|$)/g);
    return matches ? matches.length : 1;
  }
});

describe("answer format — entity traceability", () => {
  test("transit fallback mentions transit-specific concepts", () => {
    const result = getFallbackAnswer("transit");
    const text = result.text.toLowerCase();
    const transitConcepts = ["transit", "route", "delay", "bus", "train", "commute"];
    const found = transitConcepts.some((c) => text.includes(c));
    expect(found).toBe(true);
  });

  test("environment fallback mentions environment-specific concepts", () => {
    const result = getFallbackAnswer("environment");
    const text = result.text.toLowerCase();
    const envConcepts = ["air quality", "aqi", "levels", "reading"];
    const found = envConcepts.some((c) => text.includes(c));
    expect(found).toBe(true);
  });

  test("healthcare fallback mentions healthcare-specific concepts", () => {
    const result = getFallbackAnswer("healthcare");
    const text = result.text.toLowerCase();
    const healthConcepts = ["healthcare", "pharmacy", "clinic", "hospital", "wait"];
    const found = healthConcepts.some((c) => text.includes(c));
    expect(found).toBe(true);
  });

  test("community fallback mentions community-specific concepts", () => {
    const result = getFallbackAnswer("community");
    const text = result.text.toLowerCase();
    const communityConcepts = ["community", "ward", "neighborhood", "program"];
    const found = communityConcepts.some((c) => text.includes(c));
    expect(found).toBe(true);
  });

  test("reports fallback mentions reports-specific concepts", () => {
    const result = getFallbackAnswer("reports");
    const text = result.text.toLowerCase();
    const reportConcepts = ["report", "data", "pattern", "historical"];
    const found = reportConcepts.some((c) => text.includes(c));
    expect(found).toBe(true);
  });
});

describe("answer format — structural constraints", () => {
  test("confidence is always 'high', 'medium', or 'low'", () => {
    const validConfidences = ["high", "medium", "low"];
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      expect(validConfidences).toContain(result.confidence);
    }
  });

  test("isFallback is always boolean true for fallback answers", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      expect(result.isFallback).toBe(true);
    }
  });

  test("toolCalls is always an array (empty for fallbacks)", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      expect(Array.isArray(result.toolCalls)).toBe(true);
      expect(result.toolCalls).toHaveLength(0);
    }
  });

  test("domain field is always a valid enum value", () => {
    const validDomains = [
      "transit",
      "environment",
      "healthcare",
      "community",
      "reports",
      "general",
    ];
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      expect(validDomains).toContain(result.domain);
    }
  });
});

describe("answerSchema validation", () => {
  test("all fallback answers pass answerSchema.parse", () => {
    for (const domain of ALL_DOMAINS) {
      const result = getFallbackAnswer(domain);
      expect(() => answerSchema.parse(result)).not.toThrow();
    }
  });

  test("answerSchema rejects missing text field", () => {
    const badAnswer = {
      domain: "transit",
      confidence: "high",
      isFallback: false,
      toolCalls: [],
    };
    expect(() => answerSchema.parse(badAnswer)).toThrow();
  });

  test("answerSchema rejects invalid confidence value", () => {
    const badAnswer = {
      text: "Everything is fine.",
      domain: "transit",
      confidence: "unknown" as any,
      isFallback: false,
      toolCalls: [],
    };
    expect(() => answerSchema.parse(badAnswer)).toThrow();
  });

  test("answerSchema rejects invalid domain value", () => {
    const badAnswer = {
      text: "Everything is fine.",
      domain: "weather" as any,
      confidence: "high",
      isFallback: false,
      toolCalls: [],
    };
    expect(() => answerSchema.parse(badAnswer)).toThrow();
  });

  test("answerSchema accepts minimal valid answer", () => {
    const minimalAnswer: Answer = {
      text: "Things look normal.",
      domain: "general",
      confidence: "medium",
      toolCalls: [],
      isFallback: false,
    };
    expect(() => answerSchema.parse(minimalAnswer)).not.toThrow();
  });

  test("FALLBACK_ANSWERS constant has no empty texts", () => {
    for (const [key, value] of Object.entries(FALLBACK_ANSWERS)) {
      expect(value.text.trim().length).toBeGreaterThan(0);
    }
  });
});
