import { describe, expect, test, vi, beforeAll, afterAll } from "vitest";
import { queryAllDomains } from "../query-context";

describe("query-context", () => {
  beforeAll(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      json: vi.fn().mockResolvedValue({})
    }));
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  test("queryAllDomains returns array of length 5 covering all domains", async () => {
    const results = await queryAllDomains();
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
