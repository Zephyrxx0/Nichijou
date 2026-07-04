import type { Domain } from "@/components/daily/types";

export interface InjectEvent {
  type: string;
  domain: Domain;
  description: string;
  priority: number;
}

export interface EngineOptions {
  forceRegenerate?: boolean;
  injectEvent?: InjectEvent;
}

export interface RankedAnomaly {
  domain: Domain;
  type: string;
  description: string;
  z_score: number | null;
  severity: string;
  day: string;
  ward_id?: number;
}

export interface DomainContext {
  domain: Domain;
  summary: string;
  anomalies: RankedAnomaly[];
  stats: Record<string, number>;
}

export interface RetryOptions {
  maxRetries: number;
  baseDelayMs: number;
  onRetry?: (attempt: number, error: Error) => void;
}
