import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { getTodayCard, persistCard } from "../cache";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import type { CardItemData } from "@/components/daily/types";

describe("cache.ts", () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(":memory:");
    createSchema(db);
  });

  afterAll(() => {
    db.close();
  });

  it("getTodayCard returns null when cards table is empty", () => {
    const result = getTodayCard(db);
    expect(result).toBeNull();
  });

  it("persistCard writes a row and getTodayCard returns it", () => {
    const items: CardItemData[] = [
      {
        id: "1",
        domain: "transit",
        icon: "🚌",
        title: "Test",
        summary: "Test",
        insight: "Test",
        confidence: "high",
        time: "2026-07-04T08:00:00Z"
      }
    ];

    persistCard(db, items, false, "test-event");
    
    const result = getTodayCard(db);
    expect(result).not.toBeNull();
    expect(result?.is_fallback).toBe(0);
    expect(result?.trigger_event).toBe("test-event");
    
    const parsedItems = JSON.parse(result?.items_json || "[]");
    expect(parsedItems).toHaveLength(1);
    expect(parsedItems[0].title).toBe("Test");
  });
});
