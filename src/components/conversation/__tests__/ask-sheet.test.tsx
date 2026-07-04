/**
 * @vitest-environment jsdom
 *
 * Wave 0 — ask-sheet.test.tsx
 *
 * Component tests for AskSheet and related conversation UI:
 * - AskSheet renders children when isOpen=true
 * - AskSheet does not render when isOpen=false
 * - AskSheet renders domain badge header when cardItemDomain is provided
 * - AskSheet renders close button
 * - BottomBar renders when visible=true
 * - BottomBar does not render when visible=false
 * - EmptyState renders greeting and suggestion chips
 * - QuestionInput renders input and submit button
 * - QuestionInput submit button disabled when value is empty
 * - QuestionInput submit button disabled when disabled prop is true
 * - ThinkingIndicator renders label text
 * - ChatBubble renders user message with right-alignment
 * - ChatBubble renders assistant message with domain accent bar
 * - ChatBubble renders fallback message with italic disclaimer
 * - ChatBubble hides thinking messages (returns null)
 */

import { describe, expect, test, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";

// jsdom does not implement scrollTo — mock it
HTMLDivElement.prototype.scrollTo = vi.fn() as any;

// Mock motion library for AskSheet animations
vi.mock("motion", () => {
  const createMotionComponent = (tag: string) => {
    const Component = ({ children, className, style, onClick, ...props }: any) =>
      React.createElement(tag, { className, style, onClick, ...props }, children);
    Component.displayName = `motion.${tag}`;
    return Component;
  };

  return {
    motion: {
      div: createMotionComponent("div"),
      button: createMotionComponent("button"),
      span: createMotionComponent("span"),
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

// Mock lucide-react
vi.mock("lucide-react", () => ({
  X: ({ className }: { className?: string }) =>
    React.createElement("span", { className, "aria-hidden": "true" }, "✕"),
  ArrowUp: ({ className }: { className?: string }) =>
    React.createElement("span", { className }, "↑"),
  HelpCircle: () => React.createElement("span", { "data-icon": "help-circle" }),
  MessageSquareHeart: () => React.createElement("span", { "data-icon": "message-square-heart" }),
  Shield: () => React.createElement("span", { "data-icon": "shield" }),
}));

// Mock daily/HourlyData
vi.mock("@/components/daily/HourlyData", () => ({
  morningGreeting: () => "Good morning",
  todayDate: () => "Friday, July 4",
}));

import { AskSheet } from "@/components/conversation/AskSheet";
import { BottomBar } from "@/components/conversation/BottomBar";
import { EmptyState } from "@/components/conversation/EmptyState";
import { QuestionInput } from "@/components/conversation/QuestionInput";
import { ThinkingIndicator } from "@/components/conversation/ThinkingIndicator";
import { ChatBubble } from "@/components/conversation/ChatBubble";
import type { ThreadMessage, ThinkingStatus } from "@/components/conversation/types";

// ─── AskSheet ──────────────────────────────────────────────────────

describe("AskSheet", () => {
  test("renders children when isOpen=true", () => {
    render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose: vi.fn(),
        children: React.createElement("div", { "data-testid": "child" }, "Content"),
      })
    );

    expect(screen.getByTestId("child")).toBeDefined();
    expect(screen.getByText("Content")).toBeDefined();
  });

  test("does not render children when isOpen=false", () => {
    const { container } = render(
      React.createElement(AskSheet, {
        isOpen: false,
        onClose: vi.fn(),
        children: React.createElement("div", { "data-testid": "child" }, "Content"),
      })
    );

    expect(container.querySelector('[data-testid="child"]')).toBeNull();
  });

  test("renders domain badge when cardItemDomain is provided", () => {
    render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose: vi.fn(),
        cardItemDomain: "transit",
        children: React.createElement("div", null, "test"),
      })
    );

    expect(screen.getByText("Transit")).toBeDefined();
  });

  test("does not render domain badge when cardItemDomain is not provided", () => {
    render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose: vi.fn(),
        children: React.createElement("div", null, "test"),
      })
    );

    // Transit text should not appear (no badge)
    expect(() => screen.getByText("Transit")).toThrow();
  });

  test("renders close button with aria-label", () => {
    render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose: vi.fn(),
        children: React.createElement("div", null, "test"),
      })
    );

    const closeBtn = screen.getByLabelText("Close conversation");
    expect(closeBtn).toBeDefined();
  });

  test("calls onClose when backdrop is clicked", () => {
    const onClose = vi.fn();
    const { container } = render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose,
        children: React.createElement("div", null, "test"),
      })
    );

    // Click the backdrop (first div rendered)
    const backdrop = container.querySelector("div");
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("calls onBeforeClose before closing", async () => {
    const onBeforeClose = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      React.createElement(AskSheet, {
        isOpen: true,
        onClose,
        onBeforeClose,
        children: React.createElement("div", null, "test"),
      })
    );

    const closeBtn = screen.getByLabelText("Close conversation");
    fireEvent.click(closeBtn);

    // onBeforeClose should have been called
    expect(onBeforeClose).toHaveBeenCalledTimes(1);
  });
});

// ─── BottomBar ──────────────────────────────────────────────────────

describe("BottomBar", () => {
  test("renders when visible=true", () => {
    render(
      React.createElement(BottomBar, {
        visible: true,
        onOpen: vi.fn(),
      })
    );

    expect(screen.getByText("Ask anything about your city...")).toBeDefined();
  });

  test("returns null when visible=false", () => {
    const { container } = render(
      React.createElement(BottomBar, {
        visible: false,
        onOpen: vi.fn(),
      })
    );

    expect(container.textContent).toBe("");
  });

  test("calls onOpen when clicked", () => {
    const onOpen = vi.fn();
    render(
      React.createElement(BottomBar, {
        visible: true,
        onOpen,
      })
    );

    fireEvent.click(screen.getByText("Ask anything about your city..."));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

// ─── EmptyState ────────────────────────────────────────────────────

describe("EmptyState", () => {
  test("renders morning greeting", () => {
    render(
      React.createElement(EmptyState, {
        onSuggestionSelect: vi.fn(),
      })
    );

    expect(screen.getByText("Good morning")).toBeDefined();
  });

  test("renders 3 suggestion chips", () => {
    const { container } = render(
      React.createElement(EmptyState, {
        onSuggestionSelect: vi.fn(),
      })
    );

    const buttons = container.querySelectorAll("button");
    expect(buttons.length).toBe(3);
  });

  test("calls onSuggestionSelect when a suggestion chip is clicked", () => {
    const onSelect = vi.fn();
    render(
      React.createElement(EmptyState, {
        onSuggestionSelect: onSelect,
      })
    );

    fireEvent.click(screen.getByText("How's my commute this morning?"));
    expect(onSelect).toHaveBeenCalledWith("How's my commute this morning?");
  });

  test("renders subtitle text", () => {
    render(
      React.createElement(EmptyState, {
        onSuggestionSelect: vi.fn(),
      })
    );

    expect(screen.getByText(/Ask me anything about your city/)).toBeDefined();
  });
});

// ─── QuestionInput ─────────────────────────────────────────────────

describe("QuestionInput", () => {
  test("renders input with placeholder", () => {
    render(
      React.createElement(QuestionInput, {
        value: "",
        onChange: vi.fn(),
        onSubmit: vi.fn(),
        disabled: false,
      })
    );

    const input = screen.getByPlaceholderText("Ask about your city...");
    expect(input).toBeDefined();
  });

  test("renders send button", () => {
    render(
      React.createElement(QuestionInput, {
        value: "",
        onChange: vi.fn(),
        onSubmit: vi.fn(),
        disabled: false,
      })
    );

    const button = screen.getByLabelText("Send question");
    expect(button).toBeDefined();
  });

  test("send button is disabled when value is empty", () => {
    render(
      React.createElement(QuestionInput, {
        value: "",
        onChange: vi.fn(),
        onSubmit: vi.fn(),
        disabled: false,
      })
    );

    const button = screen.getByLabelText("Send question") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  test("send button is enabled when value is not empty and not disabled", () => {
    render(
      React.createElement(QuestionInput, {
        value: "Hello",
        onChange: vi.fn(),
        onSubmit: vi.fn(),
        disabled: false,
      })
    );

    const button = screen.getByLabelText("Send question") as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });

  test("send button is disabled when disabled prop is true", () => {
    render(
      React.createElement(QuestionInput, {
        value: "Hello",
        onChange: vi.fn(),
        onSubmit: vi.fn(),
        disabled: true,
      })
    );

    const button = screen.getByLabelText("Send question") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  test("calls onChange when user types", () => {
    const onChange = vi.fn();
    render(
      React.createElement(QuestionInput, {
        value: "",
        onChange,
        onSubmit: vi.fn(),
        disabled: false,
      })
    );

    const input = screen.getByPlaceholderText("Ask about your city...");
    fireEvent.change(input, { target: { value: "Hello" } });
    expect(onChange).toHaveBeenCalledWith("Hello");
  });

  test("calls onSubmit on Enter key", () => {
    const onSubmit = vi.fn();
    render(
      React.createElement(QuestionInput, {
        value: "Hello",
        onChange: vi.fn(),
        onSubmit,
        disabled: false,
      })
    );

    const input = screen.getByPlaceholderText("Ask about your city...");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("does not call onSubmit on Enter when disabled", () => {
    const onSubmit = vi.fn();
    render(
      React.createElement(QuestionInput, {
        value: "Hello",
        onChange: vi.fn(),
        onSubmit,
        disabled: true,
      })
    );

    const input = screen.getByPlaceholderText("Ask about your city...");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

// ─── ThinkingIndicator ─────────────────────────────────────────────

describe("ThinkingIndicator", () => {
  test("renders status label text", () => {
    const status: ThinkingStatus = {
      toolName: "queryTransit",
      label: "Checking transit delays...",
      status: "running",
    };

    render(React.createElement(ThinkingIndicator, { status }));

    expect(screen.getByText("Checking transit delays...")).toBeDefined();
  });

  test("renders pulsing dot for any status", () => {
    const status: ThinkingStatus = {
      toolName: "queryEnvironment",
      label: "Reading air quality...",
      status: "running",
    };

    const { container } = render(React.createElement(ThinkingIndicator, { status }));

    // The pulsing dot should have the animate-pulse-dot class
    const dot = container.querySelector(".animate-pulse-dot");
    expect(dot).not.toBeNull();
  });
});

// ─── ChatBubble ────────────────────────────────────────────────────

describe("ChatBubble", () => {
  const userMessage: ThreadMessage = {
    id: "1",
    role: "user",
    content: "Is bus 22 delayed?",
    timestamp: "2026-07-04T08:00:00Z",
  };

  const assistantMessage: ThreadMessage = {
    id: "2",
    role: "assistant",
    content: "Bus 22 is running 5 minutes late.",
    timestamp: "2026-07-04T08:00:01Z",
    domain: "transit",
    confidence: "high",
    isFallback: false,
  };

  const fallbackMessage: ThreadMessage = {
    id: "3",
    role: "assistant",
    content: "Couldn't check transit data.",
    timestamp: "2026-07-04T08:00:02Z",
    domain: "transit",
    confidence: "medium",
    isFallback: true,
  };

  const thinkingMessage: ThreadMessage = {
    id: "4",
    role: "thinking",
    content: "Looking up transit...",
    timestamp: "2026-07-04T08:00:00Z",
  };

  test("renders user message content", () => {
    render(
      React.createElement(ChatBubble, { message: userMessage, index: 0 })
    );

    expect(screen.getByText("Is bus 22 delayed?")).toBeDefined();
  });

  test("renders assistant message content", () => {
    render(
      React.createElement(ChatBubble, { message: assistantMessage, index: 1 })
    );

    expect(screen.getByText("Bus 22 is running 5 minutes late.")).toBeDefined();
  });

  test("renders domain label badge on assistant message", () => {
    render(
      React.createElement(ChatBubble, { message: assistantMessage, index: 1 })
    );

    expect(screen.getByText("Transit")).toBeDefined();
  });

  test("assistant message has left accent bar", () => {
    const { container } = render(
      React.createElement(ChatBubble, { message: assistantMessage, index: 1 })
    );

    const accentBar = container.querySelector('[aria-hidden="true"]');
    expect(accentBar).not.toBeNull();
    // Accent bar should have rounded-r-full class
    expect(accentBar?.className).toContain("rounded-r-full");
  });

  test("fallback message shows italic disclaimer", () => {
    render(
      React.createElement(ChatBubble, { message: fallbackMessage, index: 2 })
    );

    expect(screen.getByText(/Couldn't fetch live data/)).toBeDefined();
  });

  test("non-fallback medium confidence shows 'Based on recent data'", () => {
    const mediumMsg: ThreadMessage = {
      ...assistantMessage,
      confidence: "medium",
      isFallback: false,
    };

    render(
      React.createElement(ChatBubble, { message: mediumMsg, index: 1 })
    );

    expect(screen.getByText("Based on recent data")).toBeDefined();
  });

  test("low confidence non-fallback shows 'Limited data available'", () => {
    const lowMsg: ThreadMessage = {
      ...assistantMessage,
      confidence: "low",
      isFallback: false,
    };

    render(
      React.createElement(ChatBubble, { message: lowMsg, index: 1 })
    );

    expect(screen.getByText("Limited data available")).toBeDefined();
  });

  test("thinking messages return null", () => {
    const { container } = render(
      React.createElement(ChatBubble, { message: thinkingMessage, index: 0 })
    );

    // Should render nothing
    expect(container.textContent).toBe("");
  });

  test("user message has ml-auto for right alignment", () => {
    const { container } = render(
      React.createElement(ChatBubble, { message: userMessage, index: 0 })
    );

    const article = container.querySelector("article");
    expect(article?.className).toContain("ml-auto");
  });

  test("assistant message has ml-2 for left alignment", () => {
    const { container } = render(
      React.createElement(ChatBubble, { message: assistantMessage, index: 1 })
    );

    const article = container.querySelector("article");
    expect(article?.className).toContain("ml-2");
  });

  test("renders timestamp in assistant message", () => {
    const { container } = render(
      React.createElement(ChatBubble, { message: assistantMessage, index: 1 })
    );

    const time = container.querySelector("time");
    expect(time).not.toBeNull();
    expect(time?.textContent).toBeTruthy();
  });
});
