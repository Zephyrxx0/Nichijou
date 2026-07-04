/**
 * Wave 0 — api.test.ts
 *
 * Integration tests for POST /api/conversation/ask:
 * - Returns 200 with answer for valid question
 * - Returns 400 when question is missing
 * - Returns 400 when question exceeds 500 characters
 * - Returns 400 when messages have invalid role
 * - Returns 200 with cardItemContext
 * - Returns 500 when engine throws unexpected error
 */

import { describe, expect, test, vi, beforeEach } from "vitest";

// Mock the engine — we test the API layer, not the LLM
vi.mock("@/lib/conversation/engine", () => ({
  handleQuestion: vi.fn(),
}));

import { handleQuestion } from "@/lib/conversation/engine";
import { POST } from "../route";
import type { Answer } from "@/lib/conversation/types";

const mockAnswer: Answer = {
  text: "Bus 22 is running on time.",
  domain: "transit",
  confidence: "high",
  toolCalls: [
    { toolName: "queryTransit", input: { ward: "downtown" } },
  ],
  isFallback: false,
};

describe("POST /api/conversation/ask", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns 200 with answer for valid question", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Is bus 22 delayed?" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.text).toBe("Bus 22 is running on time.");
    expect(body.domain).toBe("transit");
    expect(body.confidence).toBe("high");
    expect(body.isFallback).toBe(false);
    expect(Array.isArray(body.toolCalls)).toBe(true);
    expect(body.toolCalls).toHaveLength(1);
  });

  test("returns 200 with answer including conversation history", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const messages = [
      { role: "user", content: "Hello" },
      { role: "assistant", content: "Hi there!" },
    ];

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Is bus 22 delayed?", messages }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    // Verify handleQuestion was called with messages
    expect(handleQuestion).toHaveBeenCalledWith(
      "Is bus 22 delayed?",
      messages,
      undefined
    );
  });

  test("returns 200 with cardItemContext passed to engine", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const ctx = { domain: "transit", insight: "Bus 22 delayed 10 min" };

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Tell me more", cardItemContext: ctx }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    expect(handleQuestion).toHaveBeenCalledWith("Tell me more", [], ctx);
  });

  test("returns 400 when question field is missing", async () => {
    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid request");
    expect(body.details).toBeDefined();
  });

  test("returns 400 when question is empty string", async () => {
    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid request");
  });

  test("returns 400 when question exceeds 500 characters", async () => {
    const longQuestion = "x".repeat(501);

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: longQuestion }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe("Invalid request");
  });

  test("accepts question exactly at 500 characters", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const exactQuestion = "x".repeat(500);

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: exactQuestion }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
  });

  test("returns 400 when messages contain invalid role", async () => {
    const badMessages = [
      { role: "invalid_role", content: "test" },
    ];

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Hello", messages: badMessages }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  test("returns 400 when cardItemContext has invalid domain", async () => {
    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Test",
        cardItemContext: { domain: "invalid", insight: "test" },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  test("returns 500 when handleQuestion throws unexpected error", async () => {
    (handleQuestion as any).mockRejectedValue(new Error("Boom"));

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Hello" }),
    });

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toBe("Failed to process question");
  });

  test("cardItemContext is optional and defaults to undefined", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Hello" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    expect(handleQuestion).toHaveBeenCalledWith(
      "Hello",
      [],
      undefined
    );
  });

  test("messages is optional and defaults to empty array", async () => {
    (handleQuestion as any).mockResolvedValue(mockAnswer);

    const req = new Request("http://localhost/api/conversation/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Hello" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    expect(handleQuestion).toHaveBeenCalledWith("Hello", [], undefined);
  });
});
