import { describe, expect, test, beforeAll, afterAll, vi } from "vitest";
import { runEngine } from "../index";
import { createSchema } from "@/db/schema";
import { runSeed } from "@/db/seed";
import { cardOutputSchema } from "../schema";
import Database from "better-sqlite3";
import * as dbModule from "@/db";
import type { InjectEvent } from "../types";
import { generateText } from "ai";

vi.mock("ai", async (importOriginal) => {
  const original = await importOriginal<typeof import("ai")>();
  return {
    ...original,
    generateText: vi.fn(),
  };
});

let db: Database.Database;

beforeAll(() => {
  db = new Database(":memory:");
  createSchema(db);
  runSeed(db);
  vi.spyOn(dbModule, "getDB").mockReturnValue(db);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    json: vi.fn().mockResolvedValue({})
  }));
});

afterAll(() => {
  db.close();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("runEngine integration", () => {
  const mockLLMItems = [
    {
      domain: "transit",
      icon: "🚌",
      title: "Expect bus 22 Clark delays",
      summary: "Bus delay",
      insight: "Delayed due to weather",
      confidence: "high",
      time: "2026-07-04T08:00:00Z",
      imageUrl: "https://images.unsplash.com/photo-mock",
      details: ["Detail 1"]
    },
    {
      domain: "environment",
      icon: "🍃",
      title: "Poor air quality today",
      summary: "AQI spike",
      insight: "Mock insight",
      confidence: "high",
      time: "2026-07-04T08:00:00Z",
      imageUrl: "https://images.unsplash.com/photo-mock",
      details: ["Detail 1"]
    },
    {
      domain: "community",
      icon: "📋",
      title: "Community workshop",
      summary: "Workshop",
      insight: "Normal activity",
      confidence: "medium",
      time: "2026-07-04T08:00:00Z",
      imageUrl: "https://images.unsplash.com/photo-mock",
      details: ["Detail 1"]
    },
    {
      domain: "reports",
      icon: "📊",
      title: "Noise complaints down",
      summary: "Noise report",
      insight: "Normal activity",
      confidence: "medium",
      time: "2026-07-04T08:00:00Z",
      imageUrl: "https://images.unsplash.com/photo-mock",
      details: ["Detail 1"]
    }
  ];

  test("runEngine returns 3-5 items", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const items = await runEngine({ forceRegenerate: true });
    expect(items.length).toBeGreaterThanOrEqual(3);
    expect(items.length).toBeLessThanOrEqual(5);
  });

  test("each item matches CardItemData shape", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const items = await runEngine({ forceRegenerate: true });
    const parsed = cardOutputSchema.safeParse({ items: items.map(i => {
      const { id, ...rest } = i;
      return rest;
    }) });
    expect(parsed.success).toBe(true);
    expect(items.every(i => typeof i.id === "string" && i.id.length > 0)).toBe(true);
  });

  test("at least 2 items reflect anomaly detection", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const items = await runEngine({ forceRegenerate: true });
    const anomalyWords = ["bus", "delay", "air quality", "pharmacy", "clinic", "route"];
    const anomalyItems = items.filter(i => 
      anomalyWords.some(w => i.title.toLowerCase().includes(w))
    );
    expect(anomalyItems.length).toBeGreaterThanOrEqual(2);
  });

  test("anomaly items appear before steady-state items", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const items = await runEngine({ forceRegenerate: true });
    expect(items[0].domain).toBe("transit");
    expect(items[1].domain).toBe("environment");
  });

  test("runEngine caches results — second call returns same items without LLM", async () => {
    vi.mocked(generateText).mockClear();
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const items1 = await runEngine({ forceRegenerate: true });
    const items2 = await runEngine(); // no forceRegenerate

    expect(items2).toEqual(items1);
    expect(generateText).toHaveBeenCalledTimes(1);
  });

  test("runEngine with injectEvent reprioritizes items", async () => {
    vi.mocked(generateText).mockResolvedValueOnce({
      output: { items: mockLLMItems }
    } as any);

    const event: InjectEvent = { type: "storm", domain: "transit", description: "Flash flood on route 22", priority: 10 };
    const items = await runEngine({ injectEvent: event, forceRegenerate: true });
    
    expect(items[0].domain).toBe("transit");
    expect(items[0].title).toContain("flood");
  });
});
