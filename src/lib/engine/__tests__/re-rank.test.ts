import { describe, expect, test } from "vitest";
import { reRankWithEvent } from "../re-rank";
import type { CardItemData } from "@/components/daily/types";
import type { InjectEvent } from "../types";

describe("re-rank", () => {
  const mockItem: CardItemData = {
    id: "1",
    domain: "transit",
    icon: "🚌",
    title: "Test",
    summary: "Test",
    insight: "Test",
    confidence: "high",
    time: "2026-07-04T08:00:00Z"
  };

  test("inserts event item at position 0 and returns array with items.length + 1", () => {
    const event: InjectEvent = { type: "Alert", domain: "environment", description: "AQI Spike", priority: 1 };
    const items = [mockItem, mockItem];
    
    const result = reRankWithEvent(items, event);
    expect(result.length).toBe(3);
    expect(result[0].domain).toBe("environment");
    expect(result[0].title).toBe("AQI Spike");
  });

  test("caps total items at 5", () => {
    const event: InjectEvent = { type: "Alert", domain: "environment", description: "AQI Spike", priority: 1 };
    const items = [mockItem, mockItem, mockItem, mockItem, mockItem]; // 5 items
    
    const result = reRankWithEvent(items, event);
    expect(result.length).toBe(5);
    expect(result[0].title).toBe("AQI Spike");
  });

  test("does not mutate input", () => {
    const event: InjectEvent = { type: "Alert", domain: "environment", description: "AQI Spike", priority: 1 };
    const items = [mockItem];
    
    const result = reRankWithEvent(items, event);
    expect(items.length).toBe(1);
    expect(result.length).toBe(2);
  });
});
