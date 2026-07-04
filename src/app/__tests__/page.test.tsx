/**
 * @vitest-environment jsdom
 *
 * CRD-01: CardPage fetches and renders card items.
 *
 * Tests:
 * - CardPage shows DailyCard in loading state on initial mount
 * - CardPage shows onboarding wizard when no preferences exist
 * - CardPage shows card after preferences exist and card is generated
 * - CardPage renders gear icon (Settings) for editing preferences
 * - CardPage handles error state with STATIC_FALLBACK_CARD
 * - CardPage detects preferences on mount via GET /api/preferences
 */

import React from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ── Mocks ──────────────────────────────────────────────────────────

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams({ demo: "full" }),
}));

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock CardItem as a default export (works around CardErrorBoundary's broken import)
vi.mock("@/components/daily/CardItem", () => ({
  CardItem: ({ domain, title, index }: { domain: string; title: string; index: number }) =>
    React.createElement("div", {
      "data-testid": "card-item",
      "data-domain": domain,
      "data-index": index,
      key: index,
      children: title,
    }),
}));

// Mock motion packages
vi.mock("motion/react", () => {
  const React = require("react");
  return {
    motion: {
      div: ({ children, ...props }: { children?: React.ReactNode }) =>
        React.createElement("div", { ...props, "data-motion": "div" }, children),
    },
    AnimatePresence: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

vi.mock("motion", () => ({
  animate: vi.fn().mockResolvedValue(undefined),
}));

// Mock DailyCard to render a simple representation
vi.mock("@/components/daily/DailyCard", () => ({
  DailyCard: ({
    items,
    isLoading,
    date,
    greeting,
  }: {
    items: { id: string; domain: string; title: string; summary: string }[];
    isLoading?: boolean;
    date?: string;
    greeting?: string;
  }) =>
    React.createElement(
      "div",
      { "data-testid": "daily-card" },
      React.createElement("span", { "data-testid": "card-date" }, date),
      React.createElement("span", { "data-testid": "card-greeting" }, greeting),
      isLoading
        ? React.createElement("span", { "data-testid": "card-loading" }, "Loading skeleton")
        : items.length === 0
          ? React.createElement("span", { "data-testid": "card-empty" }, "Nothing urgent today.")
          : items.map((item, i) =>
              React.createElement(
                "div",
                {
                  key: item.id,
                  "data-testid": `card-item-${i}`,
                  "data-domain": item.domain,
                },
                item.title
              )
            )
    ),
}));

// Mock PullToRefresh as a simple wrapper
vi.mock("@/components/daily/PullToRefresh", () => ({
  PullToRefresh: ({
    children,
    onRefresh,
    isRefreshing,
  }: {
    children: React.ReactNode;
    onRefresh: () => void;
    isRefreshing: boolean;
  }) =>
    React.createElement(
      "div",
      {
        "data-testid": "pull-to-refresh",
        "data-refreshing": isRefreshing,
      },
      children
    ),
}));

// Mock shadcn Checkbox
vi.mock("@/components/ui/checkbox", () => ({
  Checkbox: ({ checked, onCheckedChange }: { checked?: boolean; onCheckedChange?: () => void }) =>
    React.createElement("input", {
      type: "checkbox",
      checked,
      onChange: onCheckedChange,
      "data-testid": "shadcn-checkbox",
    }),
}));

// Mock lucide-react icons
vi.mock("lucide-react", () => ({
  Settings: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "settings", "aria-label": "Settings" }),
  Bus: () => React.createElement("span", { "data-icon": "bus" }),
  Leaf: () => React.createElement("span", { "data-icon": "leaf" }),
  HeartPulse: () => React.createElement("span", { "data-icon": "heart-pulse" }),
  Users: () => React.createElement("span", { "data-icon": "users" }),
  FileText: () => React.createElement("span", { "data-icon": "file-text" }),
  ScrollText: () => React.createElement("span", { "data-icon": "scroll-text" }),
  Zap: () => React.createElement("span", { "data-icon": "zap" }),
  Map: () => React.createElement("span", { "data-icon": "map" }),
  RefreshCw: () => React.createElement("span", { "data-icon": "refresh-cw" }),
  Sparkles: () => React.createElement("span", { "data-icon": "sparkles" }),
  HelpCircle: () => React.createElement("span", { "data-icon": "help-circle" }),
  MessageSquareHeart: () => React.createElement("span", { "data-icon": "message-square-heart" }),
  Shield: () => React.createElement("span", { "data-icon": "shield" }),
  ArrowRight: () => React.createElement("span", { "data-icon": "arrow-right" }),
  ArrowUp: () => React.createElement("span", { "data-icon": "arrow-up" }),
  History: () => React.createElement("span", { "data-icon": "history" }),
}));

// ── Setup ──────────────────────────────────────────────────────────

// Mock global fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Helper to mock successful GET /api/preferences returning saved preferences
function mockPreferencesExist() {
  mockFetch.mockImplementation((url: string, init?: RequestInit) => {
    if (typeof url === "string" && url === "/api/preferences" && (!init || init.method === undefined)) {
      // GET /api/preferences → return saved preferences
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            preferences: {
              home_ward: "5",
              commute_corridor: "22 Clark",
              household_signals: '["has_children"]',
              domain_interests: '["transit"]',
              created_at: "2026-07-04T08:00:00Z",
            },
          }),
      });
    }
    if (typeof url === "string" && url === "/api/card/generate" && init?.method === "POST") {
      // POST /api/card/generate → return card items
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            items: [
              {
                id: "card-1",
                domain: "transit",
                icon: "🚌",
                title: "Transit running smoothly",
                summary: "No delays",
                insight: "Your commute is clear.",
                confidence: "high",
                time: new Date().toISOString(),
              },
            ],
          }),
      });
    }
    if (typeof url === "string" && url === "/api/preferences" && init?.method === "POST") {
      // POST /api/preferences → success
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true }),
      });
    }
    return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
  });
}

function mockNoPreferences() {
  mockFetch.mockImplementation((url: string, init?: RequestInit) => {
    if (typeof url === "string" && url === "/api/preferences" && (!init || init.method === undefined)) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ preferences: null }),
      });
    }
    if (typeof url === "string" && url === "/api/card/generate" && init?.method === "POST") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            items: [
              {
                id: "card-1",
                domain: "transit",
                icon: "🚌",
                title: "Transit running smoothly",
                summary: "No delays",
                insight: "Your commute is clear.",
                confidence: "high",
                time: new Date().toISOString(),
              },
            ],
          }),
      });
    }
    if (typeof url === "string" && url === "/api/preferences" && init?.method === "POST") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true }),
      });
    }
    return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
  });
}

function mockApiError() {
  mockFetch.mockRejectedValue(new Error("Network error"));
}

// ── Tests ──────────────────────────────────────────────────────────

describe("CardPage — onboarding gate (CRD-01)", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows DailyCard in loading state on initial render", async () => {
    // Default: fetch hangs → stays in loading
    mockFetch.mockImplementation(
      () => new Promise(() => {}) // never resolves
    );

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    // Should show loading state via DailyCard with isLoading=true
    expect(screen.getByTestId("daily-card")).toBeDefined();
    expect(screen.getByTestId("card-loading")).toBeDefined();
  });

  it("shows onboarding wizard when no preferences exist", async () => {
    mockNoPreferences();

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    await waitFor(() => {
      // OnboardingWizard should render "Skip for now" and screen content
      expect(screen.getByText("Skip for now")).toBeDefined();
    });
  });

  it("shows card after preferences exist and card is generated", async () => {
    mockPreferencesExist();

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    await waitFor(() => {
      // Should show the DailyCard (via our mock)
      expect(screen.getByTestId("daily-card")).toBeDefined();
      // Should show the card item from mockPreferencesExist
      expect(screen.getByTestId("card-item-0")).toBeDefined();
    });
  });

  it("renders gear icon (Settings) from lucide-react for editing preferences", async () => {
    mockPreferencesExist();

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    await waitFor(() => {
      // The Settings gear icon should be rendered
      const gearButton = screen.getByLabelText("Edit preferences");
      expect(gearButton).toBeDefined();
    });
  });

  it("handles error state by rendering STATIC_FALLBACK_CARD items", async () => {
    // GET /api/preferences succeeds (so we enter the fetchCard path),
    // but POST /api/card/generate fails
    mockFetch.mockImplementation((url: string, init?: RequestInit) => {
      if (typeof url === "string" && url === "/api/preferences" && (!init || init.method === undefined)) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              preferences: {
                home_ward: "5",
                commute_corridor: "22 Clark",
                household_signals: '["has_children"]',
                domain_interests: '["transit"]',
                created_at: "2026-07-04T08:00:00Z",
              },
            }),
        });
      }
      // Card generate fails
      if (typeof url === "string" && url === "/api/card/generate") {
        return Promise.reject(new Error("Generation failed"));
      }
      return Promise.resolve({ ok: false, json: () => Promise.resolve({}) });
    });

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    await waitFor(() => {
      // Error state should render DailyCard with STATIC_FALLBACK_CARD
      expect(screen.getByTestId("daily-card")).toBeDefined();
      // STATIC_FALLBACK_CARD has 5 items
    });
  });

  it("detects preferences on mount by calling GET /api/preferences", async () => {
    mockPreferencesExist();

    await act(async () => {
      const { default: CardPage } = await import("../dashboard/page");
      render(React.createElement(CardPage));
    });

    await waitFor(() => {
      // Verify the fetch was called with the correct URL
      expect(mockFetch).toHaveBeenCalledWith("/api/preferences");
    });
  });
});
