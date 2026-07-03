# Use Google Gemini as primary LLM provider

We chose Google Gemini 2.0 Flash via `@ai-sdk/google` as the primary model provider for the Vercel AI SDK. Chosen for its genuine free tier (1500 req/day) requiring no credit card, and sufficient tool-calling / structured-output capabilities for the demo's needs.

Gemini handles both Conversation's multi-hop Questions (tool use across Engine data) and Daily Briefing's Card Item generation (structured output via `generateObject`).

Fallback: if tool calling or structured output proves unreliable during build, switch to Groq (`@ai-sdk/openai` compatible endpoint) which also has a free tier. The Vercel AI SDK abstracts this to a one-line provider change.
