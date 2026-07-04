"use client";

import React, { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class PlannerErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[PlannerErrorBoundary] Caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6 bg-[var(--surface)]">
          <h2 className="text-[1.25rem] font-bold leading-snug text-[var(--foreground)]">
            City Pulse
          </h2>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-pretty">
            Unable to load the city map. Please try refreshing.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
