# Use Vercel AI SDK as the LLM integration layer

We chose Vercel AI SDK (`ai` + provider package) to connect the Engine and Conversation contexts to an LLM, rather than calling model APIs directly or using a heavier framework like LangChain.

The SDK is a thin wrapper over fetch — it adds streaming, structured output (`generateObject`), and tool use (`generateText` with tool definitions) without adding abstraction debt. Conversation uses `generateText` with Engine-data tools for multi-hop reasoning. Daily Card generation uses `generateObject` for structured Insight phrasing.

Provider choice (Gemini, OpenAI, Anthropic, Ollama) is a one-line config swap. For the MVP we target Google Gemini's free tier (1500 req/day). No other AI framework provides equivalent provider-agnostic tool calling with zero-cost entry.
