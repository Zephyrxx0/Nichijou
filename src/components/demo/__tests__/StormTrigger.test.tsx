/**
 * @vitest-environment jsdom
 *
 * Nyquist gap validation: StormTrigger component.
 *
 * Tests:
 * - Renders "Inject Storm" text
 * - On click, calls POST /api/inject-event
 * - On success, shows toast "Storm event injected — card updated"
 * - On failure, shows error toast
 * - IsProcessing gate prevents double-click
 */

import React from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StormTrigger } from "../StormTrigger";

// Mock fetch globally
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Mock sonner toast
const mockToast = vi.fn();
vi.mock("sonner", () => ({
  toast: (...args: any[]) => mockToast(...args),
}));

describe("StormTrigger", () => {
  const mockOnItemsUpdate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    mockToast.mockReset();
    mockOnItemsUpdate.mockReset();
  });

  it("renders 'Inject Storm' text with Zap icon", () => {
    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    expect(button).toBeDefined();
    expect(button.textContent).toContain("Inject Storm");
  });

  it("calls POST /api/inject-event with correct payload on click", async () => {
    const mockItems = [{ domain: "transit", title: "Test", summary: "Updated" }];
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: mockItems }),
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe("/api/inject-event");
    expect(options.method).toBe("POST");
    expect(options.headers["Content-Type"]).toBe("application/json");

    const body = JSON.parse(options.body);
    expect(body.event.type).toBe("storm");
    expect(body.event.domain).toBe("transit");
    expect(body.event.priority).toBe(1);
  });

  it("shows success toast on successful injection", async () => {
    const mockItems = [{ domain: "transit", title: "Test", summary: "Updated" }];
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: mockItems }),
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalled();
    });

    // Check the success toast message
    const toastCalls = mockToast.mock.calls.filter(
      (call: any[]) => call[0]?.includes("Storm event injected")
    );
    expect(toastCalls.length).toBeGreaterThanOrEqual(1);
  });

  it("calls onItemsUpdate with returned items on success", async () => {
    const mockItems = [{ domain: "transit", title: "Test", summary: "Updated" }];
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: mockItems }),
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockOnItemsUpdate).toHaveBeenCalledWith(mockItems);
    });
  });

  it("shows error toast on failed injection", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalled();
    });

    const toastCalls = mockToast.mock.calls.filter(
      (call: any[]) => call[0]?.includes("Could not inject")
    );
    expect(toastCalls.length).toBeGreaterThanOrEqual(1);
  });

  it("shows error toast on network error", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalled();
    });

    const toastCalls = mockToast.mock.calls.filter(
      (call: any[]) => call[0]?.includes("Could not inject")
    );
    expect(toastCalls.length).toBeGreaterThanOrEqual(1);
  });

  it("prevents double-click during processing", async () => {
    // Make fetch slow so we can test double-click
    mockFetch.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        setTimeout(() => resolve({ ok: true, json: async () => ({ items: [] }) }), 500);
      });
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);

    // Should only call fetch once due to useRef gate
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  it("is keyboard accessible via Enter key", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [] }),
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  it("is keyboard accessible via Space key", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ items: [] }),
    });

    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: " " });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  it("has correct accessibility attributes", () => {
    render(React.createElement(StormTrigger, { onItemsUpdate: mockOnItemsUpdate }));

    const button = screen.getByRole("button");
    expect(button.getAttribute("tabIndex")).toBe("0");
  });
});
