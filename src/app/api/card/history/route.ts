import { NextResponse } from "next/server";
import { getDB } from "@/db";
import { getCardHistory } from "@/lib/engine/cache";
import type { CardItemData } from "@/components/daily/types";

export async function GET(): Promise<NextResponse> {
  try {
    const db = getDB();
    const records = getCardHistory(db, 14);
    const history = records.map((r) => {
      const items = JSON.parse(r.items_json) as CardItemData[];
      const date = new Date(r.generated_at);
      return {
        id: String(r.id),
        date: date.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        }),
        isoDate: date.toISOString().slice(0, 10),
        generatedAt: r.generated_at,
        triggerEvent: r.trigger_event ?? undefined,
        itemCount: items.length,
        domains: [...new Set(items.map((i) => i.domain))],
        firstTitle: items[0]?.title ?? "",
        firstIcon: items[0]?.icon ?? "",
        items,
      };
    });
    return NextResponse.json({ history }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/card/history] Error:", error);
    return NextResponse.json({ history: [] }, { status: 500 });
  }
}