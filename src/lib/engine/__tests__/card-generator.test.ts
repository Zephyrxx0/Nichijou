import { describe, expect, test, vi } from "vitest";
import { generateCardItems } from "../card-generator";
import { STATIC_FALLBACK_CARD } from "../fallback";
import { generateText } from "ai";

vi.mock("ai", async (importOriginal) => {
  const original = await importOriginal<typeof import("ai")>();
  return {
    ...original,
    generateText: vi.fn(),
  };
});

describe("card-generator", () => {
  test("returns CardItemData[] matching cardOutputSchema shape", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: {
        items: [
          {
            domain: "transit",
            icon: "🚌",
            title: "Test",
            summary: "Test",
            insight: "Test",
            confidence: "high",
            time: "2026-07-04T08:00:00Z"
          }
        ]
      }
    } as any);

    const result = await generateCardItems([], []);
    expect(result.length).toBe(1);
    expect(result[0].title).toBe("Test");
    expect(result[0].id).toBeDefined();
  });

  test("returns STATIC_FALLBACK_CARD on NoObjectGeneratedError", async () => {
    const error = new Error("mock error");
    error.name = "NoObjectGeneratedError";
    vi.mocked(generateText).mockRejectedValue(error);

    const result = await generateCardItems([], []);
    expect(result).toBe(STATIC_FALLBACK_CARD);
  });

  test("returns STATIC_FALLBACK_CARD when generateText throws RATE_LIMITED error after retries", async () => {
    vi.useFakeTimers();

    // Clear accumulated call counts from previous tests and set up fresh mock
    vi.mocked(generateText).mockClear();
    vi.mocked(generateText).mockRejectedValue(new Error("RATE_LIMITED:60"));

    const promise = generateCardItems([], []);

    // Flush all fake timers to resolve retry delays
    await vi.runAllTimersAsync();

    const result = await promise;
    expect(result).toBe(STATIC_FALLBACK_CARD);
    // 3 attempts total (maxRetries = 3)
    expect(vi.mocked(generateText)).toHaveBeenCalledTimes(3);

    vi.useRealTimers();
  });
});
