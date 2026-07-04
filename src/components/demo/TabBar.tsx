"use client";

import React from "react";
import { ScrollText, Map as MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "card" | "planner";

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <div
      role="tablist"
      className="fixed bottom-0 left-0 right-0 z-[var(--z-tab-bar)] h-14 border-t border-[var(--border)] bg-[var(--surface-raised)]"
    >
      <div className="mx-auto flex h-full max-w-[640px] items-center">
        <button
          role="tab"
          aria-selected={active === "card"}
          onClick={() => onChange("card")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1 active:scale-[0.97]",
            active === "card"
              ? "text-[var(--primary)] bg-[var(--accent-muted)]/30"
              : "text-[var(--ink-muted)] hover:bg-[var(--accent-muted)]/10"
          )}
        >
          <ScrollText size={16} />
          <span className="text-[10px] font-medium leading-none">My Card</span>
        </button>
        <button
          role="tab"
          aria-selected={active === "planner"}
          onClick={() => onChange("planner")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1 active:scale-[0.97]",
            active === "planner"
              ? "text-[var(--primary)] bg-[var(--accent-muted)]/30"
              : "text-[var(--ink-muted)] hover:bg-[var(--accent-muted)]/10"
          )}
        >
          <MapIcon size={16} />
          <span className="text-[10px] font-medium leading-none">City Pulse</span>
        </button>
      </div>
    </div>
  );
}
