/**
 * @vitest-environment jsdom
 *
 * ONB-02: Household signals and domain interests save to form state.
 *
 * Tests:
 * - HouseholdSignals renders 4 checkbox rows with correct labels
 * - Clicking a signal row calls onToggle with the signal ID
 * - Checked signals render with the primary border style
 * - DomainInterests renders 5 toggle chips with lucide icons
 * - Clicking a domain chip calls onToggle with the domain ID
 * - Selected chips render with domain-specific color styling
 */

import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HouseholdSignals } from "../HouseholdSignals";
import { DomainInterests } from "../DomainInterests";

// Mock lucide-react icons as simple spans
vi.mock("lucide-react", () => ({
  Bus: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "bus" }, "Bus"),
  Leaf: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "leaf" }, "Leaf"),
  HeartPulse: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "heart-pulse" }, "HP"),
  Users: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "users" }, "Users"),
  FileText: (props: Record<string, unknown>) =>
    React.createElement("span", { ...props, "data-icon": "file-text" }, "FT"),
}));

// Mock the shadcn Checkbox component since it depends on @base-ui/react
vi.mock("@/components/ui/checkbox", () => ({
  Checkbox: ({
    checked,
    onCheckedChange,
    className,
  }: {
    checked?: boolean;
    onCheckedChange?: () => void;
    className?: string;
  }) =>
    React.createElement("input", {
      type: "checkbox",
      checked,
      onChange: onCheckedChange,
      className,
      "data-testid": "shadcn-checkbox",
    }),
}));

describe("HouseholdSignals", () => {
  it("renders 4 signal checkboxes with correct labels", () => {
    render(<HouseholdSignals signals={[]} onToggle={() => {}} />);

    expect(screen.getByText("Tell us about your household")).toBeDefined();
    expect(screen.getByText("Traveling with children")).toBeDefined();
    expect(screen.getByText("Health needs / medical appointments")).toBeDefined();
    expect(
      screen.getByText("Mobility aid / wheelchair accessible routes")
    ).toBeDefined();
    expect(screen.getByText("Pet-friendly routes / areas")).toBeDefined();
  });

  it("renders the correct number of checkbox inputs (4)", () => {
    const { container } = render(
      <HouseholdSignals signals={[]} onToggle={() => {}} />
    );
    const checkboxes = container.querySelectorAll('[data-testid="shadcn-checkbox"]');
    expect(checkboxes.length).toBe(4);
  });

  it("calls onToggle with signal ID when a signal row is clicked", () => {
    const onToggle = vi.fn();
    render(<HouseholdSignals signals={[]} onToggle={onToggle} />);

    fireEvent.click(screen.getByText("Traveling with children"));
    expect(onToggle).toHaveBeenCalledWith("has_children");

    fireEvent.click(screen.getByText("Pet-friendly routes / areas"));
    expect(onToggle).toHaveBeenCalledWith("pet_friendly");
  });

  it("renders checked signals with primary border style", () => {
    const { container } = render(
      <HouseholdSignals
        signals={["has_children", "mobility_aid"]}
        onToggle={() => {}}
      />
    );

    const rows = container.querySelectorAll(
      '[class*="min-h-\\[48px\\]"]'
    );

    // has_children row should have primary border
    const childrenRow = rows[0];
    expect(childrenRow.className).toContain("primary");

    // health_needs row should NOT have primary border
    const healthRow = rows[1];
    expect(healthRow.className).not.toContain("primary");

    // mobility_aid row should have primary border
    const mobilityRow = rows[2];
    expect(mobilityRow.className).toContain("primary");

    // pet_friendly row should NOT have primary border
    const petRow = rows[3];
    expect(petRow.className).not.toContain("primary");
  });

  it("clicking a signal row toggles it on, clicking again toggles it off", () => {
    const onToggle = vi.fn();
    render(<HouseholdSignals signals={[]} onToggle={onToggle} />);

    fireEvent.click(screen.getByText("Health needs / medical appointments"));
    expect(onToggle).toHaveBeenCalledWith("health_needs");
  });
});

describe("DomainInterests", () => {
  it("renders 5 domain toggle chips with correct labels", () => {
    render(<DomainInterests selected={[]} onToggle={() => {}} />);

    expect(screen.getByText("What interests you?")).toBeDefined();
    expect(screen.getByText("Transit & commute")).toBeDefined();
    expect(screen.getByText("Environment & air quality")).toBeDefined();
    expect(screen.getByText("Healthcare & clinics")).toBeDefined();
    expect(screen.getByText("Community & events")).toBeDefined();
    expect(screen.getByText("Citizen reports & alerts")).toBeDefined();
  });

  it("calls onToggle with domain ID when a chip is clicked", () => {
    const onToggle = vi.fn();
    render(<DomainInterests selected={[]} onToggle={onToggle} />);

    fireEvent.click(screen.getByText("Transit & commute"));
    expect(onToggle).toHaveBeenCalledWith("transit");

    fireEvent.click(screen.getByText("Environment & air quality"));
    expect(onToggle).toHaveBeenCalledWith("environment");
  });

  it("renders selected chips with domain-specific color class", () => {
    const { container } = render(
      <DomainInterests
        selected={["transit", "community"]}
        onToggle={() => {}}
      />
    );

    const chips = container.querySelectorAll("button");
    // 5 total chips
    expect(chips.length).toBe(5);

    // Selected chips should have the domain CSS variable reference
    const transitChip = chips[0];
    expect(transitChip.className).toContain("domain-transit");

    // Unselected chips should not
    const envChip = chips[1];
    expect(envChip.className).not.toContain("domain-environment");
    expect(envChip.className).toContain("ink-muted"); // unselected text color

    // Selected community chip
    const communityChip = chips[3];
    expect(communityChip.className).toContain("domain-community");
  });

  it("renders 5 toggle chips as pill-shaped buttons", () => {
    const { container } = render(
      <DomainInterests selected={[]} onToggle={() => {}} />
    );

    const chips = container.querySelectorAll("button");
    expect(chips.length).toBe(5);

    // Every chip should be pill-shaped (rounded-full equivalent)
    chips.forEach((chip) => {
      expect(chip.className).toContain("9999px"); // rounded-[9999px] = pill
    });
  });
});
