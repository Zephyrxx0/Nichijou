import { describe, expect, it } from "vitest";
import { cardItemSchema, cardOutputSchema } from "../schema";

describe("cardItemSchema", () => {
  it("accepts a valid CardItemData-shaped object", () => {
    const validItem = {
      domain: "transit",
      icon: "🚌",
      title: "Take the 8:15 instead of 8:00",
      summary: "Bus #22 is delayed",
      insight: "Traffic is heavy today",
      confidence: "high",
      time: "2026-07-04T08:00:00Z",
      imageUrl: "https://images.unsplash.com/photo-123?w=600&q=80",
      details: ["Detail 1", "Detail 2"],
    };
    expect(() => cardItemSchema.parse(validItem)).not.toThrow();
  });

  it("rejects an object with invalid domain", () => {
    const invalidItem = {
      domain: "transportation",
      icon: "🚌",
      title: "Take the 8:15",
      summary: "Delay",
      insight: "Traffic",
      confidence: "high",
      time: "2026-07-04T08:00:00Z",
    };
    expect(() => cardItemSchema.parse(invalidItem)).toThrow();
  });
});

describe("cardOutputSchema", () => {
  const validItem = {
    domain: "transit",
    icon: "🚌",
    title: "Take the 8:15 instead of 8:00",
    summary: "Bus #22 is delayed",
    insight: "Traffic is heavy today",
    confidence: "high",
    time: "2026-07-04T08:00:00Z",
    imageUrl: "https://images.unsplash.com/photo-123?w=600&q=80",
    details: ["Detail 1", "Detail 2"],
  };

  it("accepts an object with 3 items", () => {
    expect(() => cardOutputSchema.parse({ items: [validItem, validItem, validItem] })).not.toThrow();
  });

  it("rejects an object with 2 items", () => {
    expect(() => cardOutputSchema.parse({ items: [validItem, validItem] })).toThrow();
  });

  it("rejects an object with 6 items", () => {
    const items = Array(6).fill(validItem);
    expect(() => cardOutputSchema.parse({ items })).toThrow();
  });
});
