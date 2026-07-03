import { getDB } from "@/db";
import { queryAllDomains } from "./query-context";
import { detectAndRankAnomalies } from "./anomaly-detector";
import { generateCardItems } from "./card-generator";
import { persistCard, getTodayCard } from "./cache";
import { reRankWithEvent } from "./re-rank";
import { STATIC_FALLBACK_CARD } from "./fallback";
import type { EngineOptions, RankedAnomaly } from "./types";
import type { CardItemData } from "@/components/daily/types";

function sortAndFill(items: CardItemData[], anomalies: RankedAnomaly[]): CardItemData[] {
  const anomalyDomains = new Set(anomalies.map(a => a.domain));
  
  const sorted = [...items].sort((a, b) => {
    const aIsAnomaly = anomalyDomains.has(a.domain);
    const bIsAnomaly = anomalyDomains.has(b.domain);
    if (aIsAnomaly && !bIsAnomaly) return -1;
    if (!aIsAnomaly && bIsAnomaly) return 1;
    return 0;
  });

  const padded = [...sorted];
  if (padded.length < 3) {
    for (const fb of STATIC_FALLBACK_CARD) {
      if (!padded.some(p => p.domain === fb.domain)) {
        padded.push(fb);
      }
      if (padded.length >= 3) break;
    }
  }

  if (padded.length > 5) {
    return padded.slice(0, 5);
  }
  
  return padded;
}

export async function runEngine(options: EngineOptions = {}): Promise<CardItemData[]> {
  const db = getDB();

  if (!options.forceRegenerate && !options.injectEvent) {
    const cached = getTodayCard(db);
    if (cached) {
      return JSON.parse(cached.items_json) as CardItemData[];
    }
  }

  try {
    const domainData = queryAllDomains(db);
    const anomalies = detectAndRankAnomalies(db);
    
    const items = await generateCardItems(domainData, anomalies);
    
    if (items === STATIC_FALLBACK_CARD) {
      persistCard(db, STATIC_FALLBACK_CARD, true, options.injectEvent?.type);
      return STATIC_FALLBACK_CARD;
    }
    
    let processed = sortAndFill(items, anomalies);
    
    if (options.injectEvent) {
      processed = reRankWithEvent(processed, options.injectEvent);
    }
    
    persistCard(db, processed, false, options.injectEvent?.type);
    
    return processed;
  } catch (error) {
    console.error("[Engine] Card generation failed, serving static fallback:", error);
    persistCard(db, STATIC_FALLBACK_CARD, true, options.injectEvent?.type);
    return STATIC_FALLBACK_CARD;
  }
}
