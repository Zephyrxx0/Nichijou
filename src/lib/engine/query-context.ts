import type * as Database from "better-sqlite3";
import type { DomainContext } from "./types";
import type { Domain } from "@/components/daily/types";
import { getTransitStatsByRoute } from "@/db/queries/transit";
import { getEnvironmentStatsByMetric } from "@/db/queries/environment";
import { getHealthcareStatsByFacility } from "@/db/queries/healthcare";
import { getCommunityByCategory } from "@/db/queries/community";
import { getReportsByType } from "@/db/queries/reports";

import { seedStartDate } from "@/lib/domain/constants";

export function queryAllDomains(db: Database.Database): DomainContext[] {
  const since = seedStartDate();

  // Transit
  const transitStats = getTransitStatsByRoute(db, "22 Clark", since);
  const transitAvg = transitStats.length > 0
    ? transitStats.reduce((acc, curr) => acc + curr.avg_delay, 0) / transitStats.length
    : 0;

  // Environment
  const envStats = getEnvironmentStatsByMetric(db, "AQI", since);
  const envAvg = envStats.length > 0
    ? envStats.reduce((acc, curr) => acc + curr.avg_value, 0) / envStats.length
    : 0;

  // Healthcare
  const healthStats = getHealthcareStatsByFacility(db, "Cherry Pharmacy", since);
  const healthAvg = healthStats.length > 0
    ? healthStats.reduce((acc, curr) => acc + curr.avg_wait, 0) / healthStats.length
    : 0;

  // Community
  const commObs = getCommunityByCategory(db, "program", since);
  const commAvg = commObs.length > 0
    ? commObs.reduce((acc, curr) => acc + curr.participant_count, 0) / commObs.length
    : 0;

  // Reports
  const reportObs = getReportsByType(db, "noise", since);
  const reportsAvg = reportObs.length > 0
    ? reportObs.reduce((acc, curr) => acc + curr.resolution_hours, 0) / reportObs.length
    : 0;

  return [
    {
      domain: "transit" as Domain,
      summary: `Transit: avg delay ${transitAvg.toFixed(1)} min on route 22 Clark`,
      anomalies: [],
      stats: { avg_delay_minutes: transitAvg }
    },
    {
      domain: "environment" as Domain,
      summary: `Environment: avg AQI ${envAvg.toFixed(1)}`,
      anomalies: [],
      stats: { avg_aqi: envAvg }
    },
    {
      domain: "healthcare" as Domain,
      summary: `Healthcare: avg wait ${healthAvg.toFixed(1)} min at Cherry Pharmacy`,
      anomalies: [],
      stats: { avg_wait_minutes: healthAvg }
    },
    {
      domain: "community" as Domain,
      summary: `Community: avg participants ${commAvg.toFixed(1)} in programs`,
      anomalies: [],
      stats: { avg_participant_count: commAvg }
    },
    {
      domain: "reports" as Domain,
      summary: `Reports: avg noise resolution ${reportsAvg.toFixed(1)} hours`,
      anomalies: [],
      stats: { avg_resolution_hours: reportsAvg }
    }
  ];
}
