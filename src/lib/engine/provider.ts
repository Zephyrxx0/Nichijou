import { createGoogle } from "@ai-sdk/google";

function createRateLimitedFetch(): typeof fetch {
  return async (input, init) => {
    const response = await fetch(input, init);

    if (response.status === 429) {
      const retryAfter = response.headers.get("retry-after");
      const waitSeconds = retryAfter ? parseInt(retryAfter, 10) : 60;
      console.warn(`[Engine] Gemini rate limited. Waiting ${waitSeconds}s per retry-after header.`);
      
      throw new Error(`RATE_LIMITED:${waitSeconds}`);
    }

    return response;
  };
}

export const googleProvider = createGoogle({
  fetch: createRateLimitedFetch(),
});
