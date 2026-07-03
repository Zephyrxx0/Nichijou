import { NextResponse } from "next/server";
import { runEngine } from "@/lib/engine";
import { getDB } from "@/db";
import { getTodayCard } from "@/lib/engine/cache";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";
import type { CardItemData } from "@/components/daily/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: { forceRegenerate?: boolean } = {};
    try {
      body = await request.json() as { forceRegenerate?: boolean };
    } catch {
      return NextResponse.json({ error: "Invalid JSON body", items: STATIC_FALLBACK_CARD }, { status: 400 });
    }

    if (!body.forceRegenerate) {
      const db = getDB();
      const cached = getTodayCard(db);
      if (cached) {
        return NextResponse.json({ items: JSON.parse(cached.items_json) as CardItemData[] }, { status: 200 });
      }
    }

    const items = await runEngine({ forceRegenerate: body.forceRegenerate ?? false });
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/card/generate] Error:", error);
    return NextResponse.json({ error: "Card generation failed", items: STATIC_FALLBACK_CARD }, { status: 500 });
  }
}
