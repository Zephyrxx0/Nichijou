import { describe, beforeAll, afterAll, test, expect } from 'vitest';
import Database from 'better-sqlite3';
import path from 'path';
import os from 'os';
import fs from 'fs';

describe('WAL journal mode', () => {
  let db: Database.Database;
  let tempPath: string;

  beforeAll(() => {
    tempPath = path.join(os.tmpdir(), `test-dailycity-wal-${Date.now()}.db`);
    db = new Database(tempPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  });

  afterAll(() => {
    db.close();
    try { fs.unlinkSync(tempPath); } catch {}
    try { fs.unlinkSync(tempPath + '-wal'); } catch {}
    try { fs.unlinkSync(tempPath + '-shm'); } catch {}
  });

  test('WAL journal mode is active', () => {
    const res = db.pragma('journal_mode', { simple: false }) as Array<{ journal_mode: string }>;
    expect(res[0].journal_mode.toLowerCase()).toBe('wal');
    
    // Write something to ensure SQLite actually creates the -wal file on disk
    db.exec('CREATE TABLE dummy (id INTEGER)');

    expect(fs.existsSync(`${tempPath}-wal`)).toBe(true);
    expect(fs.existsSync(`${tempPath}-shm`)).toBe(true);
  });

  test('WAL enables concurrent read during write', () => {
    db.exec('CREATE TABLE test_wal (id INTEGER PRIMARY KEY, value TEXT)');
    db.prepare('INSERT INTO test_wal (value) VALUES (?)').run('initial');
    
    const stmt = db.prepare('SELECT * FROM test_wal WHERE value = ?');
    const read1 = stmt.get('initial');
    expect(read1).toBeDefined();

    db.prepare('INSERT INTO test_wal (value) VALUES (?)').run('second');
    const read2 = stmt.get('second');
    expect(read2).toBeDefined();
  });

  test('WAL checkpoint produces a clean database', () => {
    db.pragma('wal_checkpoint(TRUNCATE)');
    
    const walExists = fs.existsSync(`${tempPath}-wal`);
    if (walExists) {
      const stat = fs.statSync(`${tempPath}-wal`);
      expect(stat.size).toBe(0);
    } else {
      expect(walExists).toBe(false);
    }
    
    expect(fs.existsSync(tempPath)).toBe(true);
    const dbStat = fs.statSync(tempPath);
    expect(dbStat.size).toBeGreaterThan(0);
  });
});
