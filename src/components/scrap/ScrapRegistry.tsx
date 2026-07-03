import type { ComponentType } from "react";

export interface ScrapEntry {
  name: string;
  description: string;
  Component: ComponentType;
  tags?: string[];
  width?: "sm" | "md" | "lg" | "full";
}

const scrapEntries: ScrapEntry[] = [];

import { DailyCardDemo } from "./DailyCardDemo";

registerScrapEntry({
  name: "DailyCard",
  description: "Morning briefing card with 5 domain items — transit, environment, healthcare, community, reports. Stagger enter animation, skeleton loading, empty state.",
  Component: DailyCardDemo,
  tags: ["card", "daily"],
  width: "lg",
});

export function getScrapEntries(): ScrapEntry[] {
  return scrapEntries;
}

export function registerScrapEntry(entry: ScrapEntry): void {
  const exists = scrapEntries.find((e) => e.name === entry.name);
  if (exists) {
    Object.assign(exists, entry);
  } else {
    scrapEntries.push(entry);
  }
}
