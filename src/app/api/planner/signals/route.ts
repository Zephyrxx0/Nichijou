import { NextResponse } from "next/server";
import { getDB } from "@/db";
import { queryPlannerAggregates, queryWardAnomalies } from "@/db/queries/planner";

import { seedStartDate } from "@/lib/domain/constants";

export async function GET(): Promise<NextResponse> {
  try {
    const db = getDB();
    const aggregates = queryPlannerAggregates(db);
    const anomalyCounts = queryWardAnomalies(db, seedStartDate());
    return NextResponse.json({ aggregates, anomalyCounts, computedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[GET /api/planner/signals] Error:", error);
    return NextResponse.json({ error: "Failed to load planner signals" }, { status: 500 });
  }
}
