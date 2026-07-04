import { NextResponse } from 'next/server';
import { z } from 'zod';
import { handleQuestion } from '@/lib/conversation/engine';

const askRequestSchema = z.object({
  question: z.string().min(1).max(500),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system', 'tool']),
      content: z.union([z.string(), z.array(z.any())]),
    })
  ).optional().default([]),
  cardItemContext: z.object({
    domain: z.enum(['transit', 'environment', 'healthcare', 'community', 'reports']),
    insight: z.string(),
  }).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = askRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: result.error.format() },
        { status: 400 }
      );
    }

    const { question, messages, cardItemContext } = result.data;

    const answer = await handleQuestion(question, messages as any, cardItemContext);

    return NextResponse.json(answer);
  } catch (error) {
    console.error('[POST /api/conversation/ask] error:', error);
    return NextResponse.json(
      { error: 'Failed to process question' },
      { status: 500 }
    );
  }
}
