export type Domain =
  | "transit"
  | "environment"
  | "healthcare"
  | "community"
  | "reports"
  | "general";

export type Confidence = "high" | "medium" | "low";

export interface CardItemData {
  id: string;
  domain: Domain;
  icon: string;
  title: string;
  summary: string;
  insight: string;
  confidence: Confidence;
  time: string;
  imageUrl?: string;
  details?: string[];
}

export interface DailyCardProps {
  date: string;
  greeting: string;
  items: CardItemData[];
  isLoading?: boolean;
  className?: string;
}
