import { describe, expect, test, vi } from "vitest";

// vi.hoisted() ensures the variable is accessible from the hoisted vi.mock factory.
// Without this, the vi.mock factory runs before `let capturedRateLimitedFetch` is
// initialized, causing a "Cannot access before initialization" ReferenceError.
const captured = vi.hoisted(() => ({ fetch: null as typeof fetch | null }));

vi.mock("@ai-sdk/google", () => ({
  createGoogle: vi.fn((config: { fetch: typeof fetch }) => {
    captured.fetch = config.fetch;
    // Return a model factory that produces mock model objects
    return vi.fn((modelId: string) => ({
      specificationVersion: "v1",
      provider: "google",
      modelId,
    }));
  }),
}));

import { googleProvider } from "../provider";

describe("provider", () => {
  test("googleProvider is exported and is a function", () => {
    expect(googleProvider).toBeDefined();
    expect(typeof googleProvider).toBe("function");
  });

  test("googleProvider returns a model object when called with model ID", () => {
    const model = googleProvider("gemini-2.5-flash-lite");
    expect(model).toBeDefined();
    expect(model.provider).toBe("google");
    expect(model.modelId).toBe("gemini-2.5-flash-lite");
  });

  test("rate-limited fetch passes through non-429 responses", async () => {
    expect(captured.fetch).not.toBeNull();

    const mockResponse = { status: 200, ok: true } as Response;
    const mockFetch = vi.fn().mockResolvedValue(mockResponse);
    vi.stubGlobal("fetch", mockFetch);

    const result = await captured.fetch!("https://example.com/api", {});
    expect(result).toBe(mockResponse);
    expect(mockFetch).toHaveBeenCalledWith("https://example.com/api", {});

    vi.unstubAllGlobals();
  });

  test("rate-limited fetch throws RATE_LIMITED on 429 with retry-after header", async () => {
    expect(captured.fetch).not.toBeNull();

    const mockResponse = {
      status: 429,
      headers: new Headers({ "retry-after": "42" }),
    };
    const mockFetch = vi.fn().mockResolvedValue(mockResponse);
    vi.stubGlobal("fetch", mockFetch);

    await expect(
      captured.fetch!("https://example.com/api", {})
    ).rejects.toThrow("RATE_LIMITED:42");

    vi.unstubAllGlobals();
  });

  test("rate-limited fetch defaults to 60 when retry-after header is absent", async () => {
    expect(captured.fetch).not.toBeNull();

    const mockResponse = {
      status: 429,
      headers: new Headers(),
    };
    const mockFetch = vi.fn().mockResolvedValue(mockResponse);
    vi.stubGlobal("fetch", mockFetch);

    await expect(
      captured.fetch!("https://example.com/api", {})
    ).rejects.toThrow("RATE_LIMITED:60");

    vi.unstubAllGlobals();
  });
});
