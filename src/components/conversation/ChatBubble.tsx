"use client";

import { cn } from '@/lib/utils';
import type { BubbleProps } from './types';

import { domainColors, domainLabels } from "@/lib/domain/tokens";

function formatTime(isoString: string) {
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function ChatBubble({ message, index }: BubbleProps) {
  if (message.role === 'thinking') {
    return null; // Handled by ThinkingIndicator
  }

  if (message.role === 'user') {
    return (
      <article
        className="ml-auto mr-0 mb-4 max-w-[80%] rounded-[16px] bg-[var(--muted)] px-4 py-2.5 text-sm animate-bubble-enter"
        style={{ animationDelay: `${index * 60}ms` }}
      >
        <p className="text-[var(--foreground)] leading-relaxed text-wrap-pretty">{message.content}</p>
      </article>
    );
  }

  const domainColor = domainColors[message.domain || "transit"] || "var(--primary)";
  const domainLabel = domainLabels[message.domain || "transit"] || "General";

  return (
    <article
      className={cn(
        "relative mb-4 ml-2 rounded-[20px] bg-[var(--surface-raised)] px-4 py-3 shadow-[0_1px_3px_oklch(0_0_0/0.06)] animate-bubble-enter",
        message.confidence === "low" && "border border-dashed border-[var(--muted-foreground)]/30 bg-[var(--muted)]/50"
      )}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div 
        className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full"
        style={{ backgroundColor: domainColor }} 
        aria-hidden="true" 
      />

      <div className="mb-2 flex items-center justify-between">
        <span 
          className="inline-flex items-center rounded-[12px] px-[4px] py-[2px] text-[12px] font-semibold text-white"
          style={{ backgroundColor: domainColor }}
        >
          {domainLabel}
        </span>
        <time className="text-[11px] text-[var(--ink-subtle)] tabular-nums">
          {formatTime(message.timestamp)}
        </time>
      </div>

      <p className={cn(
        "text-sm leading-relaxed text-[var(--foreground)] text-wrap-pretty",
        message.confidence === "medium" && "opacity-85"
      )}>
        {message.content}
      </p>

      {message.confidence === "medium" && !message.isFallback && (
        <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">Based on recent data</p>
      )}
      {message.confidence === "low" && !message.isFallback && (
        <p className="mt-1 text-[11px] text-[var(--ink-subtle)]">Limited data available</p>
      )}
      {message.isFallback && (
        <p className="mt-1 text-[11px] text-[var(--ink-subtle)] italic">
          Couldn't fetch live data — here's what's typical.
        </p>
      )}
    </article>
  );
}
