"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { domainColors, domainLabels } from "@/lib/domain/tokens";
import { CardStack } from "@/components/daily/CardStack";
import type { CardItemData } from "@/components/daily/types";

interface HistoryEntry {
  id: string;
  date: string;
  isoDate: string;
  generatedAt: string;
  triggerEvent?: string;
  itemCount: number;
  domains: string[];
  firstTitle: string;
  firstIcon: string;
  items: CardItemData[];
}

interface HistoryViewProps {
  injectionTriggered: boolean;
}

export function HistoryView({}: HistoryViewProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<HistoryEntry | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/card/history");
      const data = await res.json();
      setHistory(data.history || []);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  if (selected) {
    return (
      <div className="mx-auto w-full max-w-[420px] px-4 py-4">
        <button
          onClick={() => setSelected(null)}
          className="mb-4 flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--muted)] active:scale-[0.96]"
          aria-label="Back to history"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p className="mb-1 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
          {selected.date}
        </p>
        <h2 className="mb-4 text-[1.1rem] font-bold leading-snug text-[var(--foreground)]">
          {selected.triggerEvent ? `Cards — ${selected.triggerEvent}` : "Archived daily cards"}
        </h2>
        <CardStack items={selected.items} resetKey={selected.id} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[640px] px-4 py-6">
      <header className="mb-5">
        <h2 className="text-[1.25rem] font-bold leading-snug text-[var(--foreground)]">
          History
        </h2>
        <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
          Previous days and events
        </p>
      </header>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[72px] rounded-[16px] bg-[var(--surface-raised)] animate-pulse opacity-60"
            />
          ))}
        </div>
      ) : history.length === 0 ? (
        <p className="py-12 text-center text-[0.875rem] text-[var(--ink-muted)]">
          No history yet. Cards will appear here after the first generation.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((entry, i) => (
            <motion.button
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
              onClick={() => setSelected(entry)}
              className={cn(
                "flex w-full items-center gap-3 rounded-[16px] bg-[var(--surface-raised)] px-4 py-3.5 text-left",
                "shadow-[0_2px_8px_oklch(0_0_0/0.04)] hover:shadow-[0_4px_16px_oklch(0_0_0/0.08)]",
                "active:scale-[0.99] transition-all duration-200"
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--muted)] text-lg">
                {entry.firstIcon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.875rem] font-semibold leading-snug text-[var(--foreground)]">
                  {entry.firstTitle}
                </p>
                <p className="mt-0.5 text-[0.75rem] leading-relaxed text-[var(--ink-muted)]">
                  {entry.date} · {entry.itemCount} cards
                  {entry.triggerEvent ? ` · ${entry.triggerEvent}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {entry.domains.slice(0, 3).map((d) => (
                  <span
                    key={d}
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: domainColors[d] || "var(--muted)" }}
                    title={domainLabels[d] || d}
                  />
                ))}
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}