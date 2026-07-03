import type { RetryOptions } from "./types";

export async function withRetry<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  let attempt = 1;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= options.maxRetries) {
        throw error;
      }
      if (options.onRetry) {
        options.onRetry(attempt, error as Error);
      }
      
      const jitter = Math.random() * 200 - 100;
      const delay = options.baseDelayMs * Math.pow(2, attempt - 1) + jitter;
      
      console.warn(`[Retry] Attempt ${attempt} failed, retrying in ${Math.round(delay)}ms`);
      
      await new Promise(resolve => setTimeout(resolve, Math.max(0, delay)));
      attempt++;
    }
  }
}
