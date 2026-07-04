import type * as Database from "better-sqlite3";
import type { RankedAnomaly } from "./types";
import type { Domain } from "@/components/daily/types";
import { detectAnomaliesZScore, detectAnomaliesMovingAvg } from "@/db/queries/anomalies";

export function detectAndRankAnomalies(db: Database.Database): RankedAnomaly[] {
  const anomalies: RankedAnomaly[] = [];

  // Transit
  const transitResults = detectAnomaliesZScore(db, "transit_observations", "delay_minutes", "route_id", "22 Clark", 1.5);
  for (const r of transitResults) {
    if (r.is_anomaly === 1) {
      anomalies.push({
        domain: "transit" as Domain,
        type: "z-score",
        description: `Bus delay spike on ${r.day}: ${r.day_avg.toFixed(1)} min avg`,
        z_score: r.z_score,
        severity: Math.abs(r.z_score) > 3 ? "high" : "medium",
        day: r.day,
        ward_id: r.ward_id
      });
    }
  }

  // Environment
  const envResults = detectAnomaliesZScore(db, "environment_observations", "metric_value", "metric_type", "AQI", 1.5);
  for (const r of envResults) {
    if (r.is_anomaly === 1) {
      anomalies.push({
        domain: "environment" as Domain,
        type: "z-score",
        description: `AQI spike on ${r.day}: ${r.day_avg.toFixed(1)}`,
        z_score: r.z_score,
        severity: Math.abs(r.z_score) > 3 ? "high" : "medium",
        day: r.day,
        ward_id: r.ward_id
      });
    }
  }

  // Healthcare
  const healthResults = detectAnomaliesMovingAvg(db, "healthcare_observations", "wait_time_minutes", "facility_name", "Cherry Pharmacy", 5.0);
  for (const r of healthResults) {
    if (r.is_anomaly === 1) {
      anomalies.push({
        domain: "healthcare" as Domain,
        type: "moving-avg",
        description: `Pharmacy wait creep on ${r.day}: ${r.day_avg.toFixed(1)} min`,
        z_score: r.deviation, // Using deviation as proxy for ranking
        severity: r.deviation > 10 ? "high" : "medium",
        day: r.day,
        ward_id: r.ward_id
      });
    }
  }

  // Community
  const commResults = detectAnomaliesZScore(db, "community_observations", "participant_count", "category", "Workshop", 1.5);
  for (const r of commResults) {
    if (r.is_anomaly === 1) {
      anomalies.push({
        domain: "community" as Domain,
        type: "z-score",
        description: `Program participation anomaly on ${r.day}: ${r.day_avg.toFixed(1)}`,
        z_score: r.z_score,
        severity: Math.abs(r.z_score) > 3 ? "high" : "medium",
        day: r.day,
        ward_id: r.ward_id
      });
    }
  }

  // Reports
  const reportsResults = detectAnomaliesZScore(db, "reports_observations", "resolution_hours", "report_type", "Noise Complaint", 1.5);
  for (const r of reportsResults) {
    if (r.is_anomaly === 1) {
      anomalies.push({
        domain: "reports" as Domain,
        type: "z-score",
        description: `Noise report resolution anomaly on ${r.day}: ${r.day_avg.toFixed(1)} hrs`,
        z_score: r.z_score,
        severity: Math.abs(r.z_score) > 3 ? "high" : "medium",
        day: r.day,
        ward_id: r.ward_id
      });
    }
  }

  // Sort descending by absolute z_score
  return anomalies.sort((a, b) => Math.abs(b.z_score || 0) - Math.abs(a.z_score || 0));
}
