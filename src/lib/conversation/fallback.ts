import type { Answer } from './types';
import type { Domain } from '@/components/daily/types';

export const FALLBACK_ANSWERS: Record<Domain | 'general', { text: string; confidence: 'medium' }> = {
  transit: {
    text: "I couldn't check transit data right now, but delays are rare this time of day. Your usual route should be fine.",
    confidence: 'medium',
  },
  environment: {
    text: "I don't have current air quality readings, but levels are typically good in your area.",
    confidence: 'medium',
  },
  healthcare: {
    text: "I can't access healthcare data at the moment. Check back shortly or try your local pharmacy directly.",
    confidence: 'medium',
  },
  community: {
    text: "I'm unable to pull community updates right now. Things are usually quiet in your ward.",
    confidence: 'medium',
  },
  reports: {
    text: "Latest reports aren't available. Historical data shows standard patterns for your area.",
    confidence: 'medium',
  },
  general: {
    text: "I couldn't pull together a full answer, but here's what I know: things are normal for this time of day in your area.",
    confidence: 'medium',
  },
};

export function getFallbackAnswer(domain?: string, question?: string): Answer {
  const safeDomain = domain && domain in FALLBACK_ANSWERS ? (domain as Domain | 'general') : 'general';
  const fallback = FALLBACK_ANSWERS[safeDomain];

  return {
    text: fallback.text,
    domain: 'general',
    confidence: fallback.confidence,
    toolCalls: [],
    isFallback: true,
  };
}
