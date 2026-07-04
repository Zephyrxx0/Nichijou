"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CardItem, CardItemSkeleton } from "./CardItem";
import type { DailyCardProps } from "./types";

export function DailyCard({
  date,
  greeting,
  items,
  isLoading = false,
  className,
  onItemClick,
}: DailyCardProps & { onItemClick?: (item: any) => void }) {
  const [animated, setAnimated] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      ref={cardRef}
      className={cn(
        "mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6",
        className
      )}
    >
      <header className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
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

      <div className="flex flex-col gap-5 relative">
        {isLoading ? (
          <>
            <CardItemSkeleton />
            <CardItemSkeleton />
            <CardItemSkeleton />
          </>
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          items.map((item, i) => <CardItem key={item.id} {...item} index={i} onClick={onItemClick ? () => onItemClick(item) : undefined} />)
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-muted)]">
        Nothing urgent today.
      </p>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--ink-subtle)]">
        Your city is running smoothly. Take a breath.
      </p>
    </div>
  );
}
