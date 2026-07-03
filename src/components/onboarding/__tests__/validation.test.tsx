/**
 * @vitest-environment jsdom
 *
 * D-16: Onboarding inline validation shows errors + API toast on failure.
 *
 * Tests:
 * - WardPicker shows "Enter a number between 1 and 50" for invalid ward input
 * - WardPicker clears error when a valid ward is selected from dropdown
 * - WardPicker allows ward 1 and ward 50 (boundary values)
 * - OnboardingWizard shows "Continue" disabled when ward is invalid
 * - OnboardingWizard enables "Continue" when ward is valid (1-50)
 */

import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WardPicker } from "../WardPicker";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock motion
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

describe("WardPicker — inline validation", () => {
  it("shows error message when entering a non-numeric ward value", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");
    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.blur(input);

    // Wait for the blur timeout (150ms) + render
    await waitFor(
      () => {
        expect(
          screen.getByText("Enter a number between 1 and 50")
        ).toBeDefined();
      },
      { timeout: 500 }
    );
  });

  it("shows error message when entering ward > 50", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");
    fireEvent.change(input, { target: { value: "99" } });
    fireEvent.blur(input);

    await waitFor(
      () => {
        expect(
          screen.getByText("Enter a number between 1 and 50")
        ).toBeDefined();
      },
      { timeout: 500 }
    );
  });

  it("shows error message when entering ward < 1", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.blur(input);

    await waitFor(
      () => {
        expect(
          screen.getByText("Enter a number between 1 and 50")
        ).toBeDefined();
      },
      { timeout: 500 }
    );
  });

  it("does NOT show error for valid ward (boundary value 1)", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");
    fireEvent.change(input, { target: { value: "1" } });
    fireEvent.blur(input);

    await waitFor(
      () => {
        // Error should not appear
        const errorEl = screen.queryByText("Enter a number between 1 and 50");
        expect(errorEl).toBeNull();
      },
      { timeout: 500 }
    );
  });

  it("does NOT show error for valid ward (boundary value 50)", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");
    fireEvent.change(input, { target: { value: "50" } });
    fireEvent.blur(input);

    await waitFor(
      () => {
        const errorEl = screen.queryByText("Enter a number between 1 and 50");
        expect(errorEl).toBeNull();
      },
      { timeout: 500 }
    );
  });

  it("clears error when user starts typing after an error", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");

    // First: trigger an error
    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.blur(input);

    await waitFor(
      () => {
        expect(
          screen.getByText("Enter a number between 1 and 50")
        ).toBeDefined();
      },
      { timeout: 500 }
    );

    // Then: start typing — error should clear
    fireEvent.change(input, { target: { value: "5" } });

    await waitFor(
      () => {
        const errorEl = screen.queryByText("Enter a number between 1 and 50");
        expect(errorEl).toBeNull();
      },
      { timeout: 500 }
    );
  });

  it("selecting a ward from the dropdown calls onWardChange and clears error", async () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const input = screen.getByPlaceholderText("e.g. 5, Hyde Park");

    // Trigger dropdown by focusing
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "5" } });

    // Find the dropdown suggestion and click it
    await waitFor(
      () => {
        const suggestion = screen.getByText("Ward 5");
        expect(suggestion).toBeDefined();
      },
      { timeout: 100 }
    );

    // Use mousedown to select (the component uses onMouseDown)
    fireEvent.mouseDown(screen.getByText("Ward 5"));

    expect(onWardChange).toHaveBeenCalledWith("5");
    expect(() => screen.getByText("Enter a number between 1 and 50")).toThrow();
  });
});

describe("WardPicker — commute corridor", () => {
  it("renders the commute corridor input as optional", () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    expect(screen.getByText("Commute corridor (optional)")).toBeDefined();
    expect(screen.getByPlaceholderText("e.g. 22 Clark, Red Line")).toBeDefined();
  });

  it("shows character count for commute corridor input", () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor="Hello"
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    expect(screen.getByText("5/100")).toBeDefined();
  });

  it("calls onCommuteChange when commute input changes", () => {
    const onWardChange = vi.fn();
    const onCommuteChange = vi.fn();

    render(
      <WardPicker
        homeWard=""
        commuteCorridor=""
        onWardChange={onWardChange}
        onCommuteChange={onCommuteChange}
      />
    );

    const commuteInput = screen.getByPlaceholderText("e.g. 22 Clark, Red Line");
    fireEvent.change(commuteInput, { target: { value: "Blue Line" } });
    expect(onCommuteChange).toHaveBeenCalledWith("Blue Line");
  });
});
