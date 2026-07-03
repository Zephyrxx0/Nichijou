import Database from 'better-sqlite3';
import path from 'path';
import { createSchema } from './schema';
import { runSeed } from './seed';

const DB_PATH = path.join(process.cwd(), 'dailycity.db');

const globalForDb = globalThis as unknown as {
  _dailycityDb: Database.Database | undefined;
};

function createDatabase(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

function initializeIfNeeded(db: Database.Database): void {
  const stmt = db.prepare(`SELECT count(*) as cnt FROM sqlite_master WHERE type='table' AND name='transit_observations'`);
  const row = stmt.get() as { cnt: number };
  if (row.cnt === 0) {
    createSchema(db);
    runSeed(db);
  }
}

export function getDB(): Database.Database {
  if (!globalForDb._dailycityDb) {
    const db = createDatabase();
    initializeIfNeeded(db);
    globalForDb._dailycityDb = db;
  }
  return globalForDb._dailycityDb;
}
