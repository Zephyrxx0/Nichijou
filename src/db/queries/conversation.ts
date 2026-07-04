import type * as Database from 'better-sqlite3';
import type { ConversationThreadRow } from '../types';

export function saveThread(
  db: Database.Database,
  thread: {
    id: string;
    messages_json: string;
    last_question?: string;
    last_answer?: string;
    card_domain?: string;
    card_insight?: string;
  }
): void {
  db.prepare(`
    INSERT INTO conversation_threads (
      id,
      messages_json,
      last_question,
      last_answer,
      card_domain,
      card_insight,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      messages_json = excluded.messages_json,
      last_question = excluded.last_question,
      last_answer = excluded.last_answer,
      card_domain = excluded.card_domain,
      card_insight = excluded.card_insight,
      updated_at = datetime('now')
  `).run(
    thread.id,
    thread.messages_json,
    thread.last_question ?? null,
    thread.last_answer ?? null,
    thread.card_domain ?? null,
    thread.card_insight ?? null
  );
}

export function getLastThread(db: Database.Database): ConversationThreadRow | null {
  const row = db.prepare(`
    SELECT * FROM conversation_threads
    ORDER BY created_at DESC
    LIMIT 1
  `).get() as ConversationThreadRow | undefined;
  
  return row ?? null;
}
