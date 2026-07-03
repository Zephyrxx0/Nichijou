import type { CardItemData } from "./types";

export const demoItems: CardItemData[] = [
  {
    id: "1",
    domain: "transit",
    icon: "🚌",
    title: "Bus 42 is running 8 min late",
    summary: "Pine Street → Central Station",
    insight:
      "Your usual 8:15 is now estimated at 8:23. Departure board shows a signal delay at Junction Square — no need to rush, you'll still make it.",
    confidence: "medium",
    time: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: "2",
    domain: "environment",
    icon: "🍃",
    title: "Air quality is good today",
    summary: "AQI 42 · PM2.5 at 8 µg/m³",
    insight:
      "Levels are well within the healthy range for your neighborhood. The light rain overnight helped clear particulates. A great morning for an open window.",
    confidence: "high",
    time: new Date(Date.now() - 45 * 60000).toISOString(),
  },
  {
    id: "3",
    domain: "healthcare",
    icon: "💊",
    title: "Cherry Pharmacy now accepts walk-ins",
    summary: "2 blocks from you · 8 AM–8 PM",
    insight:
      "Starting this week, they've expanded hours and added a walk-in clinic. Your medication refill should be ready for pickup this afternoon.",
    confidence: "high",
    time: new Date(Date.now() - 120 * 60000).toISOString(),
  },
  {
    id: "4",
    domain: "community",
    icon: "📋",
    title: "Neighborhood cleanup this Saturday",
    summary: "Sakura Park · 9 AM–noon",
    insight:
      "Looks like 34 people from your ward have already signed up. It's a short walk from your place — gloves and bags provided by the council.",
    confidence: "high",
    time: new Date(Date.now() - 180 * 60000).toISOString(),
  },
  {
    id: "5",
    domain: "reports",
    icon: "📊",
    title: "Noise complaint resolution rate up",
    summary: "Ward 7 · Last 30 days",
    insight:
      "Reported noise issues in your ward have been resolved 22% faster this month compared to last. The new mediation program seems to be working.",
    confidence: "medium",
    time: new Date(Date.now() - 360 * 60000).toISOString(),
  },
];

export function todayDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function morningGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return "Good early morning,";
  if (hour < 12) return "Good morning,";
  if (hour < 17) return "Good afternoon,";
  return "Good evening,";
}
