import { describe, expect, test, beforeAll, afterAll } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import { runSeed } from "@/db/seed";
import { queryAllDomains } from "../query-context";

describe("query-context", () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(":memory:");
    createSchema(db);
    runSeed(db);
  });

  afterAll(() => {
    db.close();
  });

  test("queryAllDomains returns array of length 5 covering all domains", () => {
    const results = queryAllDomains(db);
    expect(results).toHaveLength(5);
    
    const domains = results.map(r => r.domain).sort();
    expect(domains).toEqual(["community", "environment", "healthcare", "reports", "transit"]);
    
    for (const r of results) {
      expect(typeof r.summary).toBe("string");
      expect(r.summary.length).toBeGreaterThan(0);
      expect(r.anomalies).toEqual([]);
      expect(r.stats).toBeDefined();
    }
  });
});
