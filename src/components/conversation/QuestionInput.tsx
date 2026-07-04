"use client";

import { ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { InputAreaProps } from './types';

export function QuestionInput({ value, onChange, onSubmit, disabled, placeholder }: InputAreaProps) {
  return (
    <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] pt-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !disabled) {
                onSubmit();
              }
            }}
            placeholder={placeholder || "Ask about your city..."}
            disabled={disabled}
            className="w-full rounded-full bg-[var(--surface-raised)] px-5 py-3 pr-12 text-[0.875rem] leading-snug outline-none placeholder:text-[var(--ink-subtle)]/60 shadow-[0_1px_3px_oklch(0_0_0/0.06)] focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60 transition-shadow duration-150"
          />
          <button
            onClick={onSubmit}
            disabled={disabled || value.trim().length === 0}
            aria-label="Send question"
            className={cn(
              "absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200",
              disabled || value.trim().length === 0
                ? "bg-[var(--muted)] text-[var(--ink-subtle)] cursor-default"
                : "bg-[var(--primary)] text-[var(--primary-foreground)] hover:scale-105 active:scale-[0.96] cursor-pointer"
            )}
          >
            <ArrowUp className="size-[16px]" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
