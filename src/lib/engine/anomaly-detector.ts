import type { RankedAnomaly, DomainContext } from "./types";
import type { Domain } from "@/components/daily/types";

export function detectAndRankAnomalies(contexts: DomainContext[]): RankedAnomaly[] {
  const anomalies: RankedAnomaly[] = [];
  const todayStr = new Date().toISOString().split("T")[0];

  for (const ctx of contexts) {
    if (ctx.domain === "environment" && ctx.stats.avg_aqi !== undefined && ctx.stats.avg_aqi > 45) {
      anomalies.push({
        domain: "environment",
        type: "threshold",
        description: `AQI spike on ${todayStr}: ${ctx.stats.avg_aqi.toFixed(1)}`,
        z_score: (ctx.stats.avg_aqi - 30) / 10,
        severity: ctx.stats.avg_aqi > 60 ? "high" : "medium",
        day: todayStr,
      });
    }

    if (ctx.domain === "healthcare" && ctx.stats.avg_wait_minutes !== undefined && ctx.stats.avg_wait_minutes > 40) {
      anomalies.push({
        domain: "healthcare",
        type: "threshold",
        description: `Pharmacy wait creep on ${todayStr}: ${ctx.stats.avg_wait_minutes.toFixed(1)} min`,
        z_score: (ctx.stats.avg_wait_minutes - 20) / 10,
        severity: ctx.stats.avg_wait_minutes > 50 ? "high" : "medium",
        day: todayStr,
      });
    }

    if (ctx.domain === "transit" && ctx.stats.avg_delay_minutes !== undefined && ctx.stats.avg_delay_minutes > 8) {
      anomalies.push({
        domain: "transit",
        type: "threshold",
        description: `Bus delay spike on ${todayStr}: ${ctx.stats.avg_delay_minutes.toFixed(1)} min avg`,
        z_score: (ctx.stats.avg_delay_minutes - 4) / 2,
        severity: "medium",
        day: todayStr,
      });
    }
  }

  // Sort descending by absolute z_score
  return anomalies.sort((a, b) => Math.abs(b.z_score || 0) - Math.abs(a.z_score || 0));
}
