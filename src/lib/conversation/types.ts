import { z } from 'zod';
import type { Domain } from '@/components/daily/types';
import type { ConversationThreadRow } from '@/db/types';

export interface CardItemContext {
  domain: Domain;
  insight: string;
}

export const answerSchema = z.object({
  text: z.string().describe('The synthesized answer to the user question, 1-2 sentences.'),
  domain: z.enum(['transit', 'environment', 'healthcare', 'community', 'reports', 'general']).describe('The primary domain of the answer.'),
  confidence: z.enum(['high', 'medium', 'low']).describe('The confidence level of the answer.'),
  toolCalls: z.array(
    z.object({
      toolName: z.string().describe('The name of the tool called.'),
      input: z.record(z.string(), z.unknown()).optional().describe('The input parameters to the tool.')
    })
  ).optional().describe('Any tool calls made to generate the answer.'),
  isFallback: z.boolean().describe('Whether this answer is a fallback.')
});

export type Answer = z.infer<typeof answerSchema>;

export type { ConversationThreadRow };
