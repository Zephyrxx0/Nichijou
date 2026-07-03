import { describe, expect, test, beforeAll, afterAll } from "vitest";
import Database from "better-sqlite3";
import { createSchema } from "@/db/schema";
import { runSeed } from "@/db/seed";
import { detectAndRankAnomalies } from "../anomaly-detector";

describe("anomaly-detector", () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(":memory:");
    createSchema(db);
    runSeed(db);
  });

  afterAll(() => {
    db.close();
  });

  test("detectAndRankAnomalies finds all seeded anomalies", () => {
    const anomalies = detectAndRankAnomalies(db);
    
    expect(anomalies.length).toBeGreaterThan(0);
    
    // Check if sorted by absolute z-score descending
    const zScores = anomalies.map(a => Math.abs(a.z_score || 0));
    const sortedZScores = [...zScores].sort((a, b) => b - a);
    expect(zScores).toEqual(sortedZScores);

    // Bus delay
    const transitAnomaly = anomalies.find(a => a.domain === "transit" && a.description.includes("Bus delay"));
    expect(transitAnomaly).toBeDefined();
    
    // AQI spike
    const envAnomaly = anomalies.find(a => a.domain === "environment" && a.description.includes("AQI spike"));
    expect(envAnomaly).toBeDefined();

    // Pharmacy creep
    const healthAnomaly = anomalies.find(a => a.domain === "healthcare" && a.description.includes("Pharmacy wait creep"));
    expect(healthAnomaly).toBeDefined();
  });
});
