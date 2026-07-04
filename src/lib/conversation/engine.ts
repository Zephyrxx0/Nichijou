import { generateText, isStepCount, type ModelMessage } from 'ai';
import { googleProvider } from '@/lib/engine/provider';
import { withRetry } from '@/lib/engine/retry';
import { allTools } from './tools';
import { buildInstructions } from './prompts';
import { getFallbackAnswer } from './fallback';
import type { Answer, CardItemContext } from './types';

// Maximum steps for the agent loop
const MAX_STEPS = 5;

export async function handleQuestion(
  userQuestion: string,
  conversationHistory: ModelMessage[],
  cardItemContext?: CardItemContext
): Promise<Answer> {
  const instructions = buildInstructions(cardItemContext);

  const messages: ModelMessage[] = [
    ...conversationHistory,
    { role: 'user' as const, content: userQuestion },
  ];

  try {
    const result = await withRetry(async () => {
      return await generateText({
        model: googleProvider('gemini-2.5-flash-lite'),
        instructions,
        messages,
        tools: allTools,
        stopWhen: isStepCount(MAX_STEPS),
        temperature: 0,
        maxOutputTokens: 2048,
        maxRetries: 0,
      });
    }, { maxRetries: 3, baseDelayMs: 1000 });

    const confidence = inferConfidence(result.steps);
    const domain = result.steps.some(s => s.toolCalls.length > 0)
      ? result.steps.find(s => s.toolCalls.length > 0)?.toolCalls[0].toolName.replace('query', '').toLowerCase() || 'general'
      : 'general';

    const finalAnswerText = result.text.trim() || "I've checked the latest data, but I'm having trouble summarizing it right now. Could you be more specific?";

    return {
      text: finalAnswerText,
      confidence,
      domain: domain as any,
      toolCalls: result.steps
        .filter(s => s.toolCalls.length > 0)
        .flatMap(s => s.toolCalls.map(tc => ({
          toolName: tc.toolName as string,
          input: tc.input as Record<string, unknown>,
        }))),
      isFallback: false,
    };
  } catch (error) {
    console.error('[Conversation] generateText failed:', error instanceof Error ? error.message : error);
    console.error('[Conversation] Full error:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    return getFallbackAnswer(cardItemContext?.domain, userQuestion);
  }
}

function inferConfidence(steps: any[]): "high" | "medium" | "low" {
  const toolErrors = steps.some(s =>
    s.toolResults?.some((r: any) => r.result && typeof r.result === "object" && "error" in r.result)
  );
  if (toolErrors) return "low";
  
  const toolExecuted = steps.some(s => s.toolCalls && s.toolCalls.length > 0);
  if (!toolExecuted) return "medium";
  
  return "high";
}
