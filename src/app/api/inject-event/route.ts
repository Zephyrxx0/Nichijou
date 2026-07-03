import { NextResponse } from "next/server";
import { runEngine } from "@/lib/engine";
import type { InjectEvent } from "@/lib/engine/types";
import type { Domain } from "@/components/daily/types";

const VALID_DOMAINS = new Set(["transit", "environment", "healthcare", "community", "reports"]);

export async function POST(request: Request): Promise<NextResponse> {
  try {
    let body: { event?: InjectEvent } = {};
    try {
      body = await request.json() as { event?: InjectEvent };
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const event = body.event;
    if (!event || !event.type || !event.domain || !event.description || event.priority === undefined) {
      return NextResponse.json({ error: "Missing required event fields: type, domain, description, priority" }, { status: 400 });
    }

    if (!VALID_DOMAINS.has(event.domain)) {
      return NextResponse.json({ error: `Invalid domain. Must be one of: ${Array.from(VALID_DOMAINS).join(", ")}` }, { status: 400 });
    }

    const items = await runEngine({ injectEvent: event as InjectEvent, forceRegenerate: true });
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/inject-event] Error:", error);
    return NextResponse.json({ error: "Event injection failed" }, { status: 500 });
  }
}
