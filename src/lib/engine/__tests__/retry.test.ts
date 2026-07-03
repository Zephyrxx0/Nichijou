import { describe, expect, it, vi, beforeAll, afterAll } from "vitest";
import { withRetry } from "../retry";

describe("retry.ts", () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it("succeeds on first attempt", async () => {
    const fn = vi.fn().mockResolvedValue("success");
    const result = await withRetry(fn, { maxRetries: 3, baseDelayMs: 1000 });
    expect(result).toBe("success");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries on failure and succeeds on attempt 3", async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error("fail 1"))
      .mockRejectedValueOnce(new Error("fail 2"))
      .mockResolvedValueOnce("success");
    const onRetry = vi.fn();
    
    const promise = withRetry(fn, { maxRetries: 3, baseDelayMs: 1000, onRetry });
    
    await vi.runAllTimersAsync();
    
    const result = await promise;
    expect(result).toBe("success");
    expect(fn).toHaveBeenCalledTimes(3);
    expect(onRetry).toHaveBeenCalledTimes(2);
    expect(onRetry).toHaveBeenNthCalledWith(1, 1, expect.any(Error));
    expect(onRetry).toHaveBeenNthCalledWith(2, 2, expect.any(Error));
  });

  it("throws after exhausting retries", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("fatal error"));
    const onRetry = vi.fn();
    
    let caughtError: Error | undefined;
    const promise = withRetry(fn, { maxRetries: 3, baseDelayMs: 10, onRetry }).catch(e => { caughtError = e; });
    
    await vi.runAllTimersAsync();
    await promise;
    
    expect(caughtError?.message).toBe("fatal error");
    expect(fn).toHaveBeenCalledTimes(3);
    expect(onRetry).toHaveBeenCalledTimes(2); // Retries are for attempts 1 and 2
  });
});
