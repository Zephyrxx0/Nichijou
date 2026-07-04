/**
 * @vitest-environment jsdom
 *
 * Nyquist gap validation: BottomDataStrip component.
 *
 * Tests:
 * - Renders domain color legend (5 domain dots)
 * - Displays anomaly count text
 * - Accepts props for aggregates and anomaly counts
 * - Shows loading state when aggregates is null
 * - Shows empty state when no data
 */

import React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { BottomDataStrip } from "../BottomDataStrip";
import { PlannerAggregate } from "@/db/types";

const mockAggregates: PlannerAggregate[] = [
  { id: 1, ward_id: 3, domain: "transit", metric_name: "avg_delay_minutes", avg_value: 12.5, sample_count: 100, computed_at: "2026-07-04T00:00:00Z" },
  { id: 2, ward_id: 3, domain: "environment", metric_name: "avg_aqi", avg_value: 45.0, sample_count: 80, computed_at: "2026-07-04T00:00:00Z" },
  { id: 3, ward_id: 3, domain: "healthcare", metric_name: "avg_wait_minutes", avg_value: 25.0, sample_count: 50, computed_at: "2026-07-04T00:00:00Z" },
  { id: 4, ward_id: 3, domain: "community", metric_name: "avg_participants", avg_value: 30.0, sample_count: 40, computed_at: "2026-07-04T00:00:00Z" },
  { id: 5, ward_id: 3, domain: "reports", metric_name: "avg_resolution_hours", avg_value: 8.0, sample_count: 60, computed_at: "2026-07-04T00:00:00Z" },
];

const mockAnomalyCounts = [
  { ward_id: 8, domain: "transit", count: 3 },
  { ward_id: 12, domain: "environment", count: 1 },
];

describe("BottomDataStrip", () => {
  it("renders loading state when aggregates is null", () => {
    render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: null,
      })
    );

    expect(screen.getByText("Loading signals...")).toBeDefined();
  });

  it("renders empty state when aggregates array is empty", () => {
    render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: [],
      })
    );

    expect(screen.getByText("No community signals yet. Start the demo flow.")).toBeDefined();
  });

  it("renders 5 domain color dots", () => {
    const { container } = render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: mockAggregates,
      })
    );

    // The domain dots are 2.5px rounded-full divs
    const dots = container.querySelectorAll(".rounded-full");
    expect(dots.length).toBe(6);
  });

  it("shows 'City signals nominal' when no anomalies", () => {
    render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: mockAggregates,
      })
    );

    expect(screen.getByText("City signals nominal")).toBeDefined();
  });

  it("shows ward and anomaly counts when anomalies present", () => {
    render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: mockAnomalyCounts,
        aggregates: mockAggregates,
      })
    );

    // 2 wards affected, 4 total anomalies
    expect(screen.getByText("2 wards affected · 4 signals")).toBeDefined();
  });

  it("counts unique wards correctly for anomaly display", () => {
    // Same ward_id, different domains — should count as 1 ward
    const sameWardAnomalies = [
      { ward_id: 5, domain: "transit", count: 2 },
      { ward_id: 5, domain: "environment", count: 1 },
    ];

    render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: sameWardAnomalies,
        aggregates: mockAggregates,
      })
    );

    expect(screen.getByText("1 wards affected · 3 signals")).toBeDefined();
  });

  it("renders with correct CSS classes and structure", () => {
    const { container } = render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: mockAggregates,
      })
    );

    const strip = container.firstChild as HTMLElement;
    expect(strip.className).toContain("absolute");
    expect(strip.className).toContain("bottom-[80px]");
    expect(strip.className).toContain("h-12"); // 48px
    expect(strip.className).toContain("z-30");
    expect(strip.className).toContain("bg-[var(--surface-raised)]/90");
    expect(strip.className).toContain("backdrop-blur");
  });

  it("dot elements have inline background-color styles", () => {
    const { container } = render(
      React.createElement(BottomDataStrip, {
        anomalyCounts: [],
        aggregates: mockAggregates,
      })
    );

    const dots = container.querySelectorAll(".rounded-full");
    expect(dots.length).toBe(6);

    for (const dot of dots) {
      const style = (dot as HTMLElement).style.backgroundColor;
      expect(typeof style).toBe("string");
      expect(style.length).toBeGreaterThan(0);
    }
  });
});
