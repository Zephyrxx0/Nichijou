/**
 * CRD-04: Cached card renders without LLM call.
 *
 * This test verifies the card caching behavior in the engine's cache layer.
 * When a card exists in the SQLite `cards` table for today, `getTodayCard()`
 * returns it immediately without any LLM invocation (no API key needed).
 *
 * Tests:
 * - getTodayCard returns null when no cached card exists
 * - persistCard writes a card that getTodayCard can retrieve
 * - getTodayCard returns the most recent cached card for today
 * - Cache hit means no fallback card is needed
 */

import { describe, expect, it, beforeAll, afterAll } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import { getTodayCard, persistCard } from "@/lib/engine/cache";
import type { CardItemData } from "@/components/daily/types";

describe("Card cache (CRD-04)", () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    createSchema(db);
  });

  afterAll(() => {
    db.close();
  });

  it("getTodayCard returns null when cards table is empty (cache miss)", () => {
    const result = getTodayCard(db);
    expect(result).toBeNull();
  });

  it("persistCard writes a card and getTodayCard returns it (cache hit, no LLM call needed)", () => {
    const items: CardItemData[] = [
      {
        id: "cached-1",
        domain: "transit",
        icon: "🚌",
        title: "Cached transit update",
        summary: "This came from cache",
        insight: "No LLM was called to generate this.",
        confidence: "high",
        time: new Date().toISOString(),
      },
      {
        id: "cached-2",
        domain: "environment",
        icon: "🍃",
        title: "Cached environment update",
        summary: "From SQLite cache",
        insight: "Cache-first architecture means zero-latency reads.",
        confidence: "medium",
        time: new Date().toISOString(),
      },
    ];

    persistCard(db, items, false, "scheduled");

    const result = getTodayCard(db);
    expect(result).not.toBeNull();
    expect(result!.is_fallback).toBe(0);

    // Verify the card content is intact
    const parsedItems = JSON.parse(result!.items_json) as CardItemData[];
    expect(parsedItems).toHaveLength(2);
    expect(parsedItems[0].domain).toBe("transit");
    expect(parsedItems[0].title).toBe("Cached transit update");
    expect(parsedItems[1].domain).toBe("environment");
  });

  it("getTodayCard returns the most recent card for today", () => {
    const items1: CardItemData[] = [
      {
        id: "first-card",
        domain: "transit",
        icon: "🚌",
        title: "First card",
        summary: "First",
        insight: "Old data",
        confidence: "medium",
        time: new Date().toISOString(),
      },
    ];

    const items2: CardItemData[] = [
      {
        id: "second-card",
        domain: "community",
        icon: "📋",
        title: "Second card",
        summary: "Second",
        insight: "New data",
        confidence: "high",
        time: new Date().toISOString(),
      },
    ];

    persistCard(db, items1, false, "first");
    persistCard(db, items2, false, "second");

    const result = getTodayCard(db);
    expect(result).not.toBeNull();
    // getTodayCard should return the latest card for today
    const parsedItems = JSON.parse(result!.items_json) as CardItemData[];
    expect(parsedItems[0].title).toBe("Second card");
  });

  it("persistCard with is_fallback=true marks the card as a fallback", () => {
    const items: CardItemData[] = [
      {
        id: "fallback-card",
        domain: "reports",
        icon: "📊",
        title: "Fallback card",
        summary: "Fallback",
        insight: "Generated as fallback",
        confidence: "low",
        time: new Date().toISOString(),
      },
    ];

    persistCard(db, items, true, "error-recovery");

    // getTodayCard only returns is_fallback=0 cards (cache-first design),
    // so we query directly to verify the fallback flag was set correctly
    const fallbackRow = db.prepare(
      `SELECT * FROM cards WHERE trigger_event = ? AND is_fallback = 1`
    ).get("error-recovery") as { is_fallback: number } | undefined;

    expect(fallbackRow).not.toBeUndefined();
    expect(fallbackRow!.is_fallback).toBe(1);
  });
});
