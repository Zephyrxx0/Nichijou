"use client";

import React from "react";
import { ScrollText, Map as MapIcon, History, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "card" | "planner" | "history" | "help";

interface TabBarProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <div
      role="tablist"
      className="fixed bottom-0 left-0 right-0 z-[var(--z-tab-bar)] h-[80px] bg-[var(--surface-raised)] border-t border-[var(--border)] pb-safe"
    >
      <div className="mx-auto flex h-full max-w-[640px] items-center px-4">
        <button
          role="tab"
          aria-selected={active === "card"}
          onClick={() => onChange("card")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1.5 active:scale-[0.96] transition-transform",
            active === "card"
              ? "text-[var(--foreground)] font-semibold"
              : "text-[var(--ink-muted)] hover:text-[var(--foreground)] font-medium"
          )}
        >
          <div className={cn(
            "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-300",
            active === "card" ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-transparent"
          )}>
            <ScrollText size={20} className={cn(active === "card" && "fill-current/20")} />
          </div>
          <span className="text-[11px] leading-none">Cards</span>
        </button>
        <button
          role="tab"
          aria-selected={active === "history"}
          onClick={() => onChange("history")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1.5 active:scale-[0.96] transition-transform",
            active === "history"
              ? "text-[var(--foreground)] font-semibold"
              : "text-[var(--ink-muted)] hover:text-[var(--foreground)] font-medium"
          )}
        >
          <div className={cn(
            "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-300",
            active === "history" ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-transparent"
          )}>
            <History size={20} className={cn(active === "history" && "fill-current/20")} />
          </div>
          <span className="text-[11px] leading-none">History</span>
        </button>
        <button
          role="tab"
          aria-selected={active === "planner"}
          onClick={() => onChange("planner")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1.5 active:scale-[0.96] transition-transform",
            active === "planner"
              ? "text-[var(--foreground)] font-semibold"
              : "text-[var(--ink-muted)] hover:text-[var(--foreground)] font-medium"
          )}
        >
          <div className={cn(
            "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-300",
            active === "planner" ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-transparent"
          )}>
            <MapIcon size={20} className={cn(active === "planner" && "fill-current/20")} />
          </div>
          <span className="text-[11px] leading-none">Pulse</span>
        </button>
        <button
          role="tab"
          aria-selected={active === "help"}
          onClick={() => onChange("help")}
          className={cn(
            "flex h-full flex-1 flex-col items-center justify-center gap-1.5 active:scale-[0.96] transition-transform",
            active === "help"
              ? "text-[var(--foreground)] font-semibold"
              : "text-[var(--ink-muted)] hover:text-[var(--foreground)] font-medium"
          )}
        >
          <div className={cn(
            "flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-300",
            active === "help" ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-transparent"
          )}>
            <HelpCircle size={20} className={cn(active === "help" && "fill-current/20")} />
          </div>
          <span className="text-[11px] leading-none">Help</span>
        </button>
      </div>
    </div>
  );
}