import { NextResponse } from "next/server";
import { getDB } from "@/db";
import { z } from "zod";

const preferencesSchema = z.object({
  homeWard: z.string(),
  commuteCorridor: z.string().max(100).optional().default(""),
  householdSignals: z.array(z.string()).default([]),
  domainInterests: z.array(z.string()).default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = preferencesSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid preferences", details: parsed.error },
        { status: 400 }
      );
    }

    const { homeWard, commuteCorridor, householdSignals, domainInterests } = parsed.data;

    const wardNum = parseInt(homeWard, 10);
    if (isNaN(wardNum) || wardNum < 1 || wardNum > 50) {
      return NextResponse.json(
        { error: "Invalid preferences", details: "homeWard must be a number between 1 and 50" },
        { status: 400 }
      );
    }

    const db = getDB();
    
    const existing = db.prepare(`SELECT id FROM user_preferences LIMIT 1`).get() as { id: number } | undefined;

    if (existing) {
      db.prepare(`
        UPDATE user_preferences 
        SET home_ward = ?, commute_corridor = ?, household_signals = ?, domain_interests = ? 
        WHERE id = ?
      `).run(
        String(homeWard),
        commuteCorridor || null,
        JSON.stringify(householdSignals),
        JSON.stringify(domainInterests),
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO user_preferences (home_ward, commute_corridor, household_signals, domain_interests) 
        VALUES (?, ?, ?, ?)
      `).run(
        String(homeWard),
        commuteCorridor || null,
        JSON.stringify(householdSignals),
        JSON.stringify(domainInterests)
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/preferences] Error saving preferences:", error);
    return NextResponse.json(
      { error: "Failed to save preferences" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const db = getDB();
    const row = db.prepare(`
      SELECT home_ward, commute_corridor, household_signals, domain_interests, created_at 
      FROM user_preferences 
      LIMIT 1
    `).get();

    return NextResponse.json({ preferences: row || null }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/preferences] Error reading preferences:", error);
    return NextResponse.json(
      { error: "Failed to read preferences" },
      { status: 500 }
    );
  }
}
