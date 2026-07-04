/**
 * @vitest-environment jsdom
 *
 * Nyquist gap validation: TabBar component.
 *
 * Tests:
 * - Renders "My Card" and "City Pulse" tabs
 * - "My Card" active by default
 * - Clicking "City Pulse" fires onTabChange
 * - ARIA roles present (role="tablist", role="tab")
 * - Keyboard accessible
 */

import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TabBar } from "../TabBar";

describe("TabBar", () => {
  it("renders 'My Card' and 'City Pulse' tabs", () => {
    render(React.createElement(TabBar, { active: "card", onChange: vi.fn() }));

    expect(screen.getByText("My Card")).toBeDefined();
    expect(screen.getByText("City Pulse")).toBeDefined();
  });

  it("'My Card' is aria-selected when active is 'card'", () => {
    render(React.createElement(TabBar, { active: "card", onChange: vi.fn() }));

    const myCardTab = screen.getByText("My Card").closest('[role="tab"]');
    const cityPulseTab = screen.getByText("City Pulse").closest('[role="tab"]');

    expect(myCardTab!.getAttribute("aria-selected")).toBe("true");
    expect(cityPulseTab!.getAttribute("aria-selected")).toBe("false");
  });

  it("'City Pulse' is aria-selected when active is 'planner'", () => {
    render(React.createElement(TabBar, { active: "planner", onChange: vi.fn() }));

    const myCardTab = screen.getByText("My Card").closest('[role="tab"]');
    const cityPulseTab = screen.getByText("City Pulse").closest('[role="tab"]');

    expect(myCardTab!.getAttribute("aria-selected")).toBe("false");
    expect(cityPulseTab!.getAttribute("aria-selected")).toBe("true");
  });

  it("container has role='tablist'", () => {
    const { container } = render(
      React.createElement(TabBar, { active: "card", onChange: vi.fn() })
    );

    const tablist = container.querySelector('[role="tablist"]');
    expect(tablist).not.toBeNull();
  });

  it("two tab buttons have role='tab'", () => {
    render(React.createElement(TabBar, { active: "card", onChange: vi.fn() }));

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(2);
  });

  it("clicking 'City Pulse' fires onChange with 'planner'", () => {
    const onChange = vi.fn();
    render(React.createElement(TabBar, { active: "card", onChange }));

    const cityPulseTab = screen.getByText("City Pulse").closest("button")!;
    fireEvent.click(cityPulseTab);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("planner");
  });

  it("clicking 'My Card' fires onChange with 'card'", () => {
    const onChange = vi.fn();
    render(React.createElement(TabBar, { active: "planner", onChange }));

    const myCardTab = screen.getByText("My Card").closest("button")!;
    fireEvent.click(myCardTab);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("card");
  });

  it("tabs are native <button> elements (inherently keyboard accessible)", () => {
    render(React.createElement(TabBar, { active: "card", onChange: vi.fn() }));

    const tabs = screen.getAllByRole("tab");
    for (const tab of tabs) {
      // Native <button> elements have implicit keyboard support (Enter, Space)
      expect(tab.tagName).toBe("BUTTON");
    }
  });

  it("uses correct CSS tokens for styling", () => {
    const { container } = render(
      React.createElement(TabBar, { active: "card", onChange: vi.fn() })
    );

    const tablist = container.querySelector('[role="tablist"]')!;
    expect(tablist.className).toContain("z-[var(--z-tab-bar)]");
    expect(tablist.className).toContain("h-14"); // 56px

    const activeTab = screen.getByText("My Card").closest('[role="tab"]')!;
    expect(activeTab.className).toContain("text-[var(--primary)]");
  });

  it("inactive tab uses var(--ink-muted)", () => {
    render(React.createElement(TabBar, { active: "card", onChange: vi.fn() }));

    const inactiveTab = screen.getByText("City Pulse").closest('[role="tab"]')!;
    expect(inactiveTab.className).toContain("text-[var(--ink-muted)]");
  });
});
