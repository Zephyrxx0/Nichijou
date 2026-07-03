import type { CardItemData, Domain } from "@/components/daily/types";
import type { InjectEvent } from "./types";
import crypto from "crypto";

export function reRankWithEvent(items: CardItemData[], event: InjectEvent): CardItemData[] {
  const domainIcons: Record<string, string> = {
    transit: "🚌",
    environment: "🍃",
    healthcare: "💊",
    community: "📋",
    reports: "📊"
  };

  const eventItem: CardItemData = {
    id: crypto.randomUUID(),
    domain: event.domain,
    icon: domainIcons[event.domain] || "🔔",
    title: event.description,
    summary: event.type,
    insight: "This event has been detected and may affect your plans today.",
    confidence: "high",
    time: new Date().toISOString()
  };

  let newItems = [eventItem, ...items];
  
  if (newItems.length > 5) {
    newItems = newItems.slice(0, 5);
  }
  
  return newItems;
}
