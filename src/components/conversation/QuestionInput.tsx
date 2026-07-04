"use client";

import { ArrowUp } from 'lucide-react';
import type { InputAreaProps } from './types';

export function QuestionInput({ value, onChange, onSubmit, disabled, placeholder }: InputAreaProps) {
  return (
    <div className="flex items-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-2">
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
          className="w-full rounded-[20px] bg-[var(--surface-raised)] px-4 py-3 text-sm outline-none placeholder:text-[var(--ink-subtle)]/60 focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
      <button
        onClick={onSubmit}
        disabled={disabled || value.trim().length === 0}
        aria-label="Send question"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
        style={{
          backgroundColor: disabled || value.trim().length === 0 ? 'var(--muted)' : 'var(--primary)',
          cursor: disabled || value.trim().length === 0 ? 'default' : 'pointer'
        }}
      >
        <ArrowUp className="size-[18px]" style={{ color: 'var(--primary-foreground)' }} />
      </button>
    </div>
  );
}
