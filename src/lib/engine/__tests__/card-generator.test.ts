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
});
