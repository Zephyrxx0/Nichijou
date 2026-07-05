import { describe, expect, test } from "vitest";
import { detectAndRankAnomalies } from "../anomaly-detector";
import type { DomainContext } from "../types";

describe("anomaly-detector", () => {
  test("detectAndRankAnomalies finds anomalies based on context stats", () => {
    const mockContexts: DomainContext[] = [
      {
        domain: "environment",
        summary: "Env",
        anomalies: [],
        stats: { avg_aqi: 70 } // anomaly (>45)
      },
      {
        domain: "transit",
        summary: "Transit",
        anomalies: [],
        stats: { avg_delay_minutes: 10 } // anomaly (>8)
      },
      {
        domain: "healthcare",
        summary: "Health",
        anomalies: [],
        stats: { avg_wait_minutes: 55 } // anomaly (>40)
      },
      {
        domain: "community",
        summary: "Comm",
        anomalies: [],
        stats: { avg_participant_count: 50 } // not checked by dynamic logic currently
      }
    ];

    const anomalies = detectAndRankAnomalies(mockContexts);
    
    expect(anomalies.length).toBe(3);
    
    // Check if sorted by absolute z-score descending
    const zScores = anomalies.map(a => Math.abs(a.z_score || 0));
    const sortedZScores = [...zScores].sort((a, b) => b - a);
    expect(zScores).toEqual(sortedZScores);

    // Bus delay
    const transitAnomaly = anomalies.find(a => a.domain === "transit");
    expect(transitAnomaly).toBeDefined();
    
    // AQI spike
    const envAnomaly = anomalies.find(a => a.domain === "environment");
    expect(envAnomaly).toBeDefined();

    // Pharmacy creep
    const healthAnomaly = anomalies.find(a => a.domain === "healthcare");
    expect(healthAnomaly).toBeDefined();
  });
});
