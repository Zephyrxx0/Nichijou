import type { CardRecord } from "@/db/types";
import type { CardItemData } from "@/components/daily/types";
import type * as Database from "better-sqlite3";

export function getTodayCard(db: Database.Database): CardRecord | null {
  const today = new Date().toISOString().slice(0, 10);
  const result = db.prepare(`
    SELECT * FROM cards 
    WHERE date(generated_at) = ? AND is_fallback = 0
    ORDER BY generated_at DESC LIMIT 1
  `).get(today) as CardRecord | undefined;
  return result || null;
}

export function getCardHistory(db: Database.Database, limit = 14): CardRecord[] {
  return db.prepare(`
    SELECT * FROM cards
    WHERE is_fallback = 0
    ORDER BY generated_at DESC
    LIMIT ?
  `).all(limit) as CardRecord[];
}

export function persistCard(db: Database.Database, items: CardItemData[], isFallback: boolean = false, triggerEvent?: string): void {
  db.prepare(`
    INSERT INTO cards (generated_at, items_json, is_fallback, trigger_event)
    VALUES (?, ?, ?, ?)
  `).run(
    new Date().toISOString(),
    JSON.stringify(items),
    isFallback ? 1 : 0,
    triggerEvent || null
  );
}
