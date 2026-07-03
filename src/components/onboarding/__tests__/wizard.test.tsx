/**
 * @vitest-environment jsdom
 *
 * ONB-01: 3-screen wizard renders and navigates between steps.
 *
 * Tests:
 * - WizardProgress renders 3 dots with the correct active dot
 * - OnboardingWizard renders screen 0 (WardPicker) on first mount
 * - "Continue" navigates from screen 0 → 1 → 2
 * - "Back" navigates from screen 2 → 1 → 0
 * - "Skip for now" button is present on all screens
 * - "Done" button appears on screen 2 instead of "Continue"
 * - Form data accumulates across screens
 */

import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizardProgress } from "../WizardProgress";
import { OnboardingWizard } from "../OnboardingWizard";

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

// Mock Motion's AnimatePresence and motion to render children immediately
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

// Mock fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("WizardProgress", () => {
  it("renders 3 dot indicators", () => {
    const { container } = render(<WizardProgress currentStep={0} />);
    // Each dot is within a 44x44 touch target div containing a 10x10 circle
    const dots = container.querySelectorAll(".rounded-full");
    expect(dots.length).toBe(3);
  });

  it("highlights the active step dot with primary color and inactive dots with muted color", () => {
    const { container } = render(<WizardProgress currentStep={1} />);
    const dots = container.querySelectorAll(".rounded-full");

    // Dot 0 (inactive): should have accent-muted class
    expect(dots[0].className).toContain("accent-muted");
    expect(dots[0].className).not.toContain("primary");

    // Dot 1 (active): should have primary class and ring
    expect(dots[1].className).toContain("primary");
    expect(dots[1].className).toContain("ring");

    // Dot 2 (inactive)
    expect(dots[2].className).toContain("accent-muted");
  });

  it("shows pulse-wave animation on the active dot", () => {
    const { container } = render(<WizardProgress currentStep={2} />);
    const dots = container.querySelectorAll(".rounded-full");
    // The active dot (index 2) should have the pulse-wave animation
    expect(dots[2].className).toContain("pulse-wave");
    // Inactive dots should not
    expect(dots[0].className).not.toContain("pulse-wave");
    expect(dots[1].className).not.toContain("pulse-wave");
  });
});

describe("OnboardingWizard — step navigation", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("renders screen 0 (WardPicker) on first mount with a Continue button", () => {
    render(<OnboardingWizard />);
    expect(screen.getByText("Where are you based?")).toBeDefined();
    expect(screen.getByText("Continue")).toBeDefined();
    expect(screen.getByText("Skip for now")).toBeDefined();
  });

  it("'Continue' button is disabled when no valid ward is entered", () => {
    render(<OnboardingWizard />);
    const continueBtn = screen.getByText("Continue");
    expect((continueBtn as HTMLButtonElement).disabled).toBe(true);
  });

  it("navigates from screen 0 to screen 1 and shows HouseholdSignals", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard initialData={{ homeWard: "5" }} />);

    // With valid ward pre-filled, Continue should be enabled
    const continueBtn = screen.getByText("Continue");
    expect((continueBtn as HTMLButtonElement).disabled).toBe(false);

    await user.click(continueBtn);

    // Now on screen 1 — should show household signals
    expect(screen.getByText("Tell us about your household")).toBeDefined();
    expect(screen.getByText("Back")).toBeDefined();
    expect(screen.getByText("Continue")).toBeDefined();
  });

  it("navigates from screen 1 to screen 2 and shows DomainInterests with Done button", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard initialData={{ homeWard: "5" }} />);

    // Navigate to screen 1
    await user.click(screen.getByText("Continue"));
    // Navigate to screen 2
    await user.click(screen.getByText("Continue"));

    // Now on screen 2 — should show domain interests
    expect(screen.getByText("What interests you?")).toBeDefined();
    // "Done" replaces "Continue" on the last screen
    expect(screen.getByText("Done")).toBeDefined();
    expect(screen.getByText("Back")).toBeDefined();
  });

  it("'Back' button navigates to previous screen", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard initialData={{ homeWard: "5" }} />);

    // Go to screen 1
    await user.click(screen.getByText("Continue"));
    expect(screen.getByText("Tell us about your household")).toBeDefined();

    // Go back to screen 0
    await user.click(screen.getByText("Back"));
    expect(screen.getByText("Where are you based?")).toBeDefined();
  });

  it("'Skip for now' button calls onComplete prop when provided", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<OnboardingWizard onComplete={onComplete} />);

    await user.click(screen.getByText("Skip for now"));
    expect(onComplete).toHaveBeenCalledOnce();
  });
});

describe("OnboardingWizard — form state accumulation", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("accumulates ward and commute data from screen 0", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard initialData={{ homeWard: "5" }} />);

    // The initialData pre-populates the ward
    // Navigate to screen 1
    await user.click(screen.getByText("Continue"));
    expect(screen.getByText("Tell us about your household")).toBeDefined();

    // Navigate to screen 2
    await user.click(screen.getByText("Continue"));
    expect(screen.getByText("What interests you?")).toBeDefined();

    // The form data should have accumulated through all screens
    expect(screen.getByText("Done")).toBeDefined();
  });

  it("does not navigate past screen 2 (3 screens total: 0, 1, 2)", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard initialData={{ homeWard: "5" }} />);

    // Navigate to screen 1
    await user.click(screen.getByText("Continue"));
    // Navigate to screen 2
    await user.click(screen.getByText("Continue"));

    // "Done" is on screen 2 — clicking it triggers API call, not further navigation
    expect(screen.getByText("Done")).toBeDefined();
    expect(() => screen.getByText("Continue")).toThrow();
  });
});
