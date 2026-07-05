import React from "react";
import { Settings, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import { StormTrigger } from "@/components/demo/StormTrigger";
import type { CardItemData } from "@/components/daily/types";

interface DashboardHeaderProps {
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onItemsUpdate: (items: CardItemData[]) => void;
}

export function DashboardHeader({
  isRefreshing,
  onRefresh,
  onOpenSettings,
  onItemsUpdate,
}: DashboardHeaderProps) {
  return (
    <>
      {/* Top action row — inline, not absolute */}
      <div className="mb-6 flex items-center justify-end gap-3">
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--ink-muted)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[var(--ink-muted)]/10 hover:text-[var(--foreground)] hover:shadow-md active:scale-[0.94]",
            isRefreshing && "opacity-70 pointer-events-none"
          )}
          title="Refresh cards"
          aria-label="Refresh cards"
        >
          <RefreshCw className={cn("size-5 transition-colors", isRefreshing && "animate-spin")} />
        </button>
        <StormTrigger onItemsUpdate={onItemsUpdate} />
        <button
          onClick={onOpenSettings}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--ink-muted)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[var(--ink-muted)]/10 hover:text-[var(--foreground)] hover:shadow-md active:scale-[0.94]"
          title="Edit preferences"
          aria-label="Edit preferences"
        >
          <Settings className="size-5 transition-colors" />
        </button>
      </div>

      {/* Greeting header */}
      <header className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-balance">
            {morningGreeting()}
          </p>
          <h2 className="mt-0.5 text-[1.25rem] font-bold leading-snug text-[var(--foreground)] text-wrap-balance">
            {todayDate()}
          </h2>
        </div>
        <span
          className="select-none text-[1.75rem] leading-none tracking-tight text-[var(--ink-subtle)]"
          aria-hidden="true"
          style={{ fontFamily: "var(--font-jp), serif" }}
        >
          日常
        </span>
      </header>
    </>
  );
}
