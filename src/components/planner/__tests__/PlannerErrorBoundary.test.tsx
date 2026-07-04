/**
 * @vitest-environment jsdom
 *
 * Nyquist gap validation: PlannerErrorBoundary component.
 *
 * Tests:
 * - Renders children normally
 * - Catches thrown error and renders fallback UI
 * - Fallback shows "Unable to load city signals" message and recovery instructions
 * - Does NOT expose error details to user
 */

import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PlannerErrorBoundary } from "../PlannerErrorBoundary";

describe("PlannerErrorBoundary", () => {
  it("renders children normally when no error occurs", () => {
    const { container } = render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement("div", { "data-testid": "child" }, "Normal content")
      )
    );

    expect(screen.getByTestId("child")).toBeDefined();
    expect(screen.getByText("Normal content")).toBeDefined();
  });

  it("renders fallback UI when a child throws an error", () => {
    const Exploder = () => {
      throw new Error("Simulated render crash");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    consoleSpy.mockRestore();

    // Should show the fallback heading
    expect(screen.getByText("City Pulse")).toBeDefined();
    // Should show the error message
    expect(screen.getByText("Unable to load the city map. Please try refreshing.")).toBeDefined();
  });

  it("fallback heading uses correct CSS tokens and typography", () => {
    const Exploder = () => {
      throw new Error("Simulated render crash");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    consoleSpy.mockRestore();

    const heading = screen.getByText("City Pulse");
    const headingEl = heading.closest("h2");
    expect(headingEl).not.toBeNull();
    expect(headingEl!.className).toContain("text-[1.25rem]");
    expect(headingEl!.className).toContain("text-[var(--foreground)]");
  });

  it("fallback body uses correct CSS tokens and typography", () => {
    const Exploder = () => {
      throw new Error("Simulated render crash");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    consoleSpy.mockRestore();

    const body = screen.getByText("Unable to load the city map. Please try refreshing.");
    expect(body.className).toContain("text-[0.8125rem]");
    expect(body.className).toContain("text-[var(--ink-muted)]");
  });

  it("does NOT expose error details to the user", () => {
    const Exploder = () => {
      throw new Error("SECRET: database password is hunter2");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    consoleSpy.mockRestore();

    const html = container.innerHTML;
    expect(html).not.toContain("SECRET");
    expect(html).not.toContain("hunter2");
    expect(html).not.toContain("Simulated render crash");
    expect(html).not.toContain("database password");
  });

  it("logs error to console via componentDidCatch", () => {
    const Exploder = () => {
      throw new Error("Simulated render crash");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    // Should have both the React error logging and our custom logging
    expect(consoleSpy).toHaveBeenCalled();

    // At least one call should have "[PlannerErrorBoundary] Caught error:"
    const hasCorrectPrefix = consoleSpy.mock.calls.some(
      (call: any[]) =>
        typeof call[0] === "string" &&
        call[0].includes("[PlannerErrorBoundary] Caught error:")
    );
    expect(hasCorrectPrefix).toBe(true);

    consoleSpy.mockRestore();
  });

  it("resets hasError state across different instances (fresh mount = no error)", () => {
    // A fresh mount with children that don't throw should render normally
    const { container } = render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement("div", { "data-testid": "ok" }, "OK")
      )
    );

    expect(screen.getByTestId("ok")).toBeDefined();
    expect(screen.queryByText("City Pulse")).toBeNull();
  });

  it("fallback container has correct max-width constraint", () => {
    const Exploder = () => {
      throw new Error("Simulated render crash");
    };

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(
      React.createElement(
        PlannerErrorBoundary,
        null,
        React.createElement(Exploder, null)
      )
    );

    consoleSpy.mockRestore();

    const rootDiv = container.firstChild as HTMLElement;
    expect(rootDiv.className).toContain("max-w-[640px]");
    expect(rootDiv.className).toContain("bg-[var(--surface)]");
  });
});
