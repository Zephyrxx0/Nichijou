import { generateText, Output, NoObjectGeneratedError, JSONParseError, TypeValidationError } from "ai";
import type { RepairTextFunction } from "ai";
import { googleProvider } from "./provider";
import { cardOutputSchema } from "./schema";
import { FEW_SHOT_SYSTEM_PROMPT, buildContextPrompt } from "./prompt";
import { STATIC_FALLBACK_CARD } from "./fallback";
import { withRetry } from "./retry";
import { pickDomainImage } from "@/lib/domain/images";
import type { DomainContext, RankedAnomaly } from "./types";
import type { CardItemData } from "@/components/daily/types";
import crypto from "crypto";

const repairText: RepairTextFunction = async ({ text, error }) => {
  if (JSONParseError.isInstance(error)) {
    const braceCount = (text.match(/{/g) || []).length;
    const closeCount = (text.match(/}/g) || []).length;
    if (braceCount > closeCount) {
      return text + '}'.repeat(braceCount - closeCount);
    }
    return null;
  }
  
  if (TypeValidationError.isInstance(error)) {
    let repaired = text
      .replace(/"confidence":\s*"high-confidence"/g, '"confidence":"high"')
      .replace(/"confidence":\s*"medium-confidence"/g, '"confidence":"medium"')
      .replace(/"domain":\s*"Transit"/g, '"domain":"transit"')
      .replace(/"domain":\s*"Environment"/g, '"domain":"environment"');
    return repaired !== text ? repaired : null;
  }
  
  return null;
};

export async function generateCardItems(context: DomainContext[], anomalies: RankedAnomaly[]): Promise<CardItemData[]> {
  const contextJSON = JSON.stringify({
    anomalies,
    domain_summaries: context.map(c => ({ domain: c.domain, summary: c.summary }))
  });

  const userProfileString = "Default User";
  const userPrompt = buildContextPrompt(context, userProfileString);

  try {
    return await withRetry(async () => {
      try {
        const { output } = await generateText({
          model: googleProvider("gemini-2.5-flash-lite"),
          output: Output.object({
            schema: cardOutputSchema,
            name: "DailyCard",
            description: "A set of 3-5 decision-phrased card items"
          }),
          system: FEW_SHOT_SYSTEM_PROMPT,
          prompt: contextJSON + "\n" + userPrompt,
          temperature: 0,
          maxRetries: 0,
          maxOutputTokens: 4096,
          // @ts-ignore - experimental_repairText removed from types in AI SDK v7
          experimental_repairText: repairText
        });

        if (!output || !output.items) {
            throw new Error("No items generated");
        }

        return output.items.slice(0, 5).map((item: any) => {
          const id = crypto.randomUUID();
          const imageUrl = (typeof item.imageUrl === "string" && item.imageUrl.startsWith("http"))
            ? item.imageUrl
            : pickDomainImage(item.domain, id);
          return {
            ...item,
            id,
            imageUrl,
            details: Array.isArray(item.details) ? item.details.filter((d: unknown) => typeof d === "string" && d.trim()) : undefined,
          };
        });
      } catch (error) {
        if (error && typeof error === 'object' && 'name' in error && error.name === 'NoObjectGeneratedError') {
          console.warn("[CardGenerator] NoObjectGeneratedError caught", error);
        }
        throw error;
      }
    }, { maxRetries: 3, baseDelayMs: 1000 });
  } catch (error) {
    console.error("[CardGenerator] All retries exhausted or fatal error:", error);
    return STATIC_FALLBACK_CARD;
  }
}
