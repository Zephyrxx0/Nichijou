/**
 * Wave 0 — engine.test.ts
 *
 * Tests for handleQuestion() and inferConfidence():
 * - handleQuestion returns Answer shape on successful generateText
 * - handleQuestion calls buildInstructions with context
 * - inferConfidence returns "high" when toolCalls present
 * - inferConfidence returns "medium" when no toolCalls executed
 * - inferConfidence returns "low" when tool errors present
 * - handleQuestion returns fallback on generateText failure
 * - domain is inferred from first tool call
 */

import { describe, expect, test, vi, beforeEach } from "vitest";

// Mock ai module — include 'tool' since tools/ modules import it
vi.mock("ai", () => ({
  generateText: vi.fn(),
  isStepCount: vi.fn(),
  tool: vi.fn((def: any) => def),
}));

// Mock google provider
vi.mock("@/lib/engine/provider", () => ({
  googleProvider: vi.fn().mockReturnValue("gemini-2.5-flash-lite"),
}));

// Mock retry
vi.mock("@/lib/engine/retry", () => ({
  withRetry: vi.fn((fn: () => Promise<any>, _opts: any) => fn()),
}));

import { generateText, isStepCount } from "ai";
import { handleQuestion } from "../engine";
import type { Answer, CardItemContext } from "../types";

describe("handleQuestion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns Answer with high confidence when tools execute successfully", async () => {
    const mockSteps = [
      {
        text: "Looking up transit data...",
        toolCalls: [{ toolName: "queryTransit", input: { ward: "downtown" } }],
        toolResults: [{ result: { success: true, ward: 3 } }],
      },
      {
        text: "Bus 22 is running 5 minutes late in downtown.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Bus 22 is running 5 minutes late in downtown.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("Is bus 22 delayed?", []);

    expect(result.text).toBe("Bus 22 is running 5 minutes late in downtown.");
    expect(result.confidence).toBe("high");
    expect(result.domain).toBe("transit");
    expect(result.isFallback).toBe(false);
    expect(result.toolCalls).toHaveLength(1);
    expect(Array.isArray(result.toolCalls)).toBe(true);
  });

  test("returns medium confidence when no tools execute", async () => {
    const mockSteps = [
      {
        text: "Everything looks normal.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Everything looks normal.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("What's happening?", []);

    expect(result.confidence).toBe("medium");
    expect(result.domain).toBe("general");
    expect(result.isFallback).toBe(false);
    expect(result.toolCalls).toEqual([]);
  });

  test("returns low confidence when tool errors occur", async () => {
    const mockSteps = [
      {
        text: "Trying to look up data...",
        toolCalls: [{ toolName: "queryTransit", input: { ward: "bad" } }],
        toolResults: [{ result: { error: "Invalid ward" } }],
      },
      {
        text: "I couldn't check transit data right now.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "I couldn't check transit data right now.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("Bus status?", []);

    expect(result.confidence).toBe("low");
    expect(result.isFallback).toBe(false);
  });

  test("returns fallback answer when generateText throws", async () => {
    (generateText as any).mockRejectedValue(new Error("API error"));

    const result = await handleQuestion("Bus status?", []);

    expect(result.isFallback).toBe(true);
    expect(result.confidence).toBe("medium");
    expect(result.domain).toBe("general");
    expect(typeof result.text).toBe("string");
    expect(result.text.length).toBeGreaterThan(5);
  });

  test("passes cardItemContext through to buildInstructions", async () => {
    const mockSteps = [
      {
        text: "Looking up transit...",
        toolCalls: [{ toolName: "queryTransit", input: { ward: "downtown" } }],
        toolResults: [{ result: { success: true } }],
      },
      {
        text: "Bus 22 has minor delays.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Bus 22 has minor delays.",
      steps: mockSteps,
      responseMessages: [],
    });

    const ctx: CardItemContext = {
      domain: "transit",
      insight: "Bus 22 delayed 10 minutes",
    };

    const result = await handleQuestion("Tell me more", [], ctx);

    expect(result.domain).toBe("transit");
    expect(result.isFallback).toBe(false);

    // Verify instructions include card context (checking generateText call)
    const callArgs = (generateText as any).mock.calls[0][0];
    expect(callArgs.instructions).toContain("queryTransit");
    expect(callArgs.instructions).toContain("Bus 22 delayed 10 minutes");
  });

  test("environment tool returns 'environment' domain", async () => {
    const mockSteps = [
      {
        text: "Checking air quality...",
        toolCalls: [{ toolName: "queryEnvironment", input: { ward: "suburbs" } }],
        toolResults: [{ result: { success: true, hasAqiAlert: false } }],
      },
      {
        text: "Air quality is good today.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Air quality is good today.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("Air quality?", []);

    expect(result.domain).toBe("environment");
    expect(result.confidence).toBe("high");
  });

  test("without context, tool call returns its name minus 'query' prefix as domain", async () => {
    const mockSteps = [
      {
        text: "Checking reports...",
        toolCalls: [{ toolName: "queryReports", input: { ward: "midtown" } }],
        toolResults: [{ result: { success: true } }],
      },
      {
        text: "3 open reports in your area.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "3 open reports in your area.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("Any open reports?", []);

    expect(result.domain).toBe("reports");
  });

  test("answer shape matches Answer type contract", async () => {
    const mockSteps = [
      {
        text: "Done.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Everything is normal.",
      steps: mockSteps,
      responseMessages: [],
    });

    const result = await handleQuestion("status?", []);

    expect(result).toHaveProperty("text");
    expect(result).toHaveProperty("domain");
    expect(result).toHaveProperty("confidence");
    expect(result).toHaveProperty("toolCalls");
    expect(result).toHaveProperty("isFallback");
    expect(typeof result.text).toBe("string");
    expect(typeof result.isFallback).toBe("boolean");
    expect(Array.isArray(result.toolCalls)).toBe(true);
  });

  test("handleQuestion passes conversation history to generateText", async () => {
    const mockSteps = [
      {
        text: "Ok.",
        toolCalls: [],
        toolResults: [],
      },
    ];

    (generateText as any).mockResolvedValue({
      text: "Ok.",
      steps: mockSteps,
      responseMessages: [],
    });

    const history = [
      { role: "user" as const, content: "Hello" },
      { role: "assistant" as const, content: "Hi there!" },
    ];

    await handleQuestion("What about transit?", history);

    const callArgs = (generateText as any).mock.calls[0][0];
    const messages = callArgs.messages;
    expect(messages[0]).toEqual(history[0]);
    expect(messages[1]).toEqual(history[1]);
    expect(messages[2].role).toBe("user");
    expect(messages[2].content).toBe("What about transit?");
  });
});
