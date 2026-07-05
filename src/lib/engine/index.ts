import { getDB } from "@/db";
import { queryAllDomains } from "./query-context";
import { detectAndRankAnomalies } from "./anomaly-detector";
import { generateCardItems } from "./card-generator";
import { persistCard, getTodayCard } from "./cache";
import { reRankWithEvent } from "./re-rank";
import { STATIC_FALLBACK_CARD } from "./fallback";
import type { EngineOptions, RankedAnomaly } from "./types";
import type { CardItemData } from "@/components/daily/types";
import { sortAndFill } from "./utils";




export async function runEngine(options: EngineOptions = {}): Promise<CardItemData[]> {
  const db = getDB();

  if (!options.forceRegenerate && !options.injectEvent) {
    const cached = getTodayCard(db);
    if (cached) {
      return JSON.parse(cached.items_json) as CardItemData[];
    }
  }

  try {
    const domainData = await queryAllDomains(db);
    const anomalies = detectAndRankAnomalies(domainData);
    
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
