"use client";

import React, { Component, type ReactNode } from "react";
import { CardItem } from "./CardItem";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";
import { todayDate } from "./HourlyData";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class CardErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[CardErrorBoundary] Caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6 bg-[var(--surface)]">
          <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
            Good morning,
          </p>
          <h2 className="mt-0.5 text-[1.25rem] font-bold leading-snug text-[var(--foreground)] text-wrap-balance">
            {todayDate()}
          </h2>
          <span
            className="font-jp select-none text-[1.75rem] leading-none tracking-tight text-[var(--ink-subtle)]"
            aria-hidden="true"
            style={{ fontFamily: "var(--font-jp), serif", opacity: 0.3 }}
          >
            日常
          </span>

          <div className="flex flex-col gap-5 relative mt-6">
            {STATIC_FALLBACK_CARD.map((item, i) => (
              <CardItem
                key={item.id}
                domain={item.domain}
                icon={item.icon}
                title={item.title}
                summary={item.summary}
                insight={item.insight}
                confidence={item.confidence}
                time={item.time}
                index={i}
              />
            ))}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
