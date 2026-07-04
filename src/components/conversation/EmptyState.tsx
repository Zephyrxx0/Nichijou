"use client";

import { morningGreeting } from '@/components/daily/HourlyData';

const SUGGESTIONS = [
  "How's my commute this morning?",
  "Any air quality alerts today?",
  "What's happening in my neighborhood?",
];

export function EmptyState({ onSuggestionSelect }: { onSuggestionSelect: (text: string) => void }) {
  // Strip trailing comma if it exists in the greeting
  const rawGreeting = morningGreeting();
  const greeting = rawGreeting.replace(/,\s*$/, '');

  return (
    <div className="flex flex-col items-center px-4 pb-8 pt-12">
      <h2 className="text-base font-semibold text-[var(--foreground)]">{greeting}</h2>
      <p className="mt-2 max-w-xs text-center text-sm text-[var(--ink-muted)] text-wrap-pretty">
        Ask me anything about your city. I'll check the latest data to give you a direct answer.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {SUGGESTIONS.map((suggestion, index) => (
          <button
            key={suggestion}
            onClick={() => onSuggestionSelect(suggestion)}
            className="rounded-[20px] bg-[var(--muted)] px-4 py-3 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--surface)] active:scale-[0.96] min-h-[40px] animate-card-enter"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
