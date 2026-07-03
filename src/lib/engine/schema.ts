import { z } from "zod";

export const cardItemSchema = z.object({
  domain: z.enum(["transit", "environment", "healthcare", "community", "reports"]).describe("Domain of the item"),
  icon: z.string().describe("Single emoji representing the domain"),
  title: z.string().describe("Decision-phrased headline, e.g. \"Take the 8:15 instead of 8:00\""),
  summary: z.string().describe("One-line supporting detail"),
  insight: z.string().describe("2-3 sentence explanation with reasoning"),
  confidence: z.enum(["high", "medium", "low"]).describe("Confidence level of the insight"),
  time: z.string().describe("ISO 8601 timestamp of the underlying observation"),
});

export const cardOutputSchema = z.object({
  items: z.array(cardItemSchema).min(3).max(5).describe("A set of 3-5 decision-phrased card items"),
});

export type CardOutput = z.infer<typeof cardOutputSchema>;
