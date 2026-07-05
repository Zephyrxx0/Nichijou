import type * as Database from "better-sqlite3";
import type { RankedAnomaly } from "./types";
import type { Domain } from "@/components/daily/types";
import { detectAnomaliesZScore, detectAnomaliesMovingAvg } from "@/db/queries/anomalies";

export function detectAndRankAnomalies(db: Database.Database): RankedAnomaly[] {
  const anomalies: RankedAnomaly[] = [];

  const addAnomalies = (
    results: any[],
    domain: Domain,
    type: string,
    descFn: (r: any) => string,
    zScoreKey: string = "z_score",
    severityFn: (r: any) => string = (r) => Math.abs(r[zScoreKey] || 0) > 3 ? "high" : "medium"
  ) => {
    for (const r of results) {
      if (r.is_anomaly === 1) {
        anomalies.push({
          domain,
          type,
          description: descFn(r),
          z_score: r[zScoreKey],
          severity: severityFn(r),
          day: r.day,
          ward_id: r.ward_id
        });
      }
    }
  };

  // Transit
  addAnomalies(
    detectAnomaliesZScore(db, "transit_observations", "delay_minutes", "route_id", "22 Clark", 1.5),
    "transit", "z-score",
    (r) => `Bus delay spike on ${r.day}: ${r.day_avg.toFixed(1)} min avg`
  );

  // Environment
  addAnomalies(
    detectAnomaliesZScore(db, "environment_observations", "metric_value", "metric_type", "AQI", 1.5),
    "environment", "z-score",
    (r) => `AQI spike on ${r.day}: ${r.day_avg.toFixed(1)}`
  );

  // Healthcare
  addAnomalies(
    detectAnomaliesMovingAvg(db, "healthcare_observations", "wait_time_minutes", "facility_name", "Cherry Pharmacy", 5.0),
    "healthcare", "moving-avg",
    (r) => `Pharmacy wait creep on ${r.day}: ${r.day_avg.toFixed(1)} min`,
    "deviation",
    (r) => r.deviation > 10 ? "high" : "medium"
  );

  // Community
  addAnomalies(
    detectAnomaliesZScore(db, "community_observations", "participant_count", "category", "Workshop", 1.5),
    "community", "z-score",
    (r) => `Program participation anomaly on ${r.day}: ${r.day_avg.toFixed(1)}`
  );

  // Reports
  addAnomalies(
    detectAnomaliesZScore(db, "reports_observations", "resolution_hours", "report_type", "Noise Complaint", 1.5),
    "reports", "z-score",
    (r) => `Noise report resolution anomaly on ${r.day}: ${r.day_avg.toFixed(1)} hrs`
  );

  // Sort descending by absolute z_score
  return anomalies.sort((a, b) => Math.abs(b.z_score || 0) - Math.abs(a.z_score || 0));
}
