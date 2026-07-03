import type { CardItemData } from "@/components/daily/types";

export const STATIC_FALLBACK_CARD: CardItemData[] = [
  {
    id: "fallback-transit",
    domain: "transit",
    icon: "🚌",
    title: "CTA buses running on schedule",
    summary: "No major delays reported",
    insight: "Your regular transit lines are operating normally this morning. No weather or traffic impacts expected.",
    confidence: "high",
    time: new Date().toISOString()
  },
  {
    id: "fallback-environment",
    domain: "environment",
    icon: "🍃",
    title: "Air quality at typical levels",
    summary: "Good conditions for outdoor activities",
    insight: "No environmental alerts in your area. Particulate levels remain within the standard range for the season.",
    confidence: "high",
    time: new Date().toISOString()
  },
  {
    id: "fallback-healthcare",
    domain: "healthcare",
    icon: "💊",
    title: "Local pharmacies open regular hours",
    summary: "Standard healthcare availability",
    insight: "No unusual wait times or closures reported at clinics in your ward.",
    confidence: "high",
    time: new Date().toISOString()
  },
  {
    id: "fallback-community",
    domain: "community",
    icon: "📋",
    title: "Neighborhood activities continuing",
    summary: "Community centers open",
    insight: "Regular programming at local community centers is proceeding as scheduled.",
    confidence: "medium",
    time: new Date().toISOString()
  },
  {
    id: "fallback-reports",
    domain: "reports",
    icon: "📊",
    title: "City services operating normally",
    summary: "Standard response times",
    insight: "311 request processing is proceeding at typical rates for your ward.",
    confidence: "medium",
    time: new Date().toISOString()
  }
];
