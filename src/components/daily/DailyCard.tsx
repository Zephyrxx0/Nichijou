"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CardStack } from "./CardStack";
import { CardItemSkeleton } from "./CardItem";
import type { DailyCardProps } from "./types";

export function DailyCard({
  date,
  greeting,
  items,
  isLoading = false,
  className,
}: DailyCardProps) {
  const [animated, setAnimated] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Only render header if greeting/date are non-empty
  const showHeader = (greeting && greeting.length > 0) || (date && date.length > 0);

  return (
    <div
      ref={cardRef}
      className={cn("mx-auto w-full", className)}
    >
      {showHeader && (
        <header className="mb-5 hidden items-end justify-between">
          <div>
            <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-balance">
              {greeting}
            </p>
            <h2 className="mt-0.5 text-[1.25rem] font-bold leading-snug text-[var(--foreground)] text-wrap-balance">
              {date}
            </h2>
          </div>
          <span
            className="font-jp select-none text-[1.75rem] leading-none tracking-tight text-[var(--ink-subtle)]"
            aria-hidden="true"
            style={{
              fontFamily: "var(--font-jp), serif",
              opacity: animated ? 1 : 0,
              transition: "opacity 600ms ease-out-expo",
            }}
          >
            日常
          </span>
        </header>
      )}

      {isLoading ? (
        <div className="flex flex-col gap-5 relative">
          <div style={{ animationDelay: "0ms" }} className="animate-card-enter"><CardItemSkeleton /></div>
          <div style={{ animationDelay: "80ms" }} className="animate-card-enter"><CardItemSkeleton /></div>
          <div style={{ animationDelay: "160ms" }} className="animate-card-enter"><CardItemSkeleton /></div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <CardStack items={items} />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-muted)]">
        Nothing urgent today.
      </p>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--ink-subtle)] text-wrap-pretty">
        Your city is running smoothly. Take a breath.
      </p>
    </div>
  );
}