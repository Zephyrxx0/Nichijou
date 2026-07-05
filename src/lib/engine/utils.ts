import type { CardItemData } from "@/components/daily/types";
import type { RankedAnomaly } from "./types";
import { STATIC_FALLBACK_CARD } from "./fallback";

export function sortAndFill(items: CardItemData[], anomalies: RankedAnomaly[]): CardItemData[] {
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
