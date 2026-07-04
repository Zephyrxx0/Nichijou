"use client";

import type { ThinkingStatus } from './types';

import { domainColors } from '@/lib/domain/tokens';

function domainColorForTool(toolName: string): string {
  const domain = toolName.replace('query', '').toLowerCase();
  return domainColors[domain] || 'var(--primary)';
}

export function ThinkingIndicator({ status }: { status: ThinkingStatus }) {
  return (
    <div className="mb-4 flex items-center gap-[6px] px-3 py-2">
      <span 
        className="inline-block h-[6px] w-[6px] shrink-0 rounded-full animate-pulse-dot"
        style={{ backgroundColor: domainColorForTool(status.toolName) }}
      />
      <span className="text-xs text-[var(--ink-muted)]">{status.label}</span>
    </div>
  );
}
