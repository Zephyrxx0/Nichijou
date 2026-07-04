"use client";

import type { ThinkingStatus } from './types';

function domainColorForTool(toolName: string): string {
  switch (toolName) {
    case 'queryTransit': return 'var(--domain-transit)';
    case 'queryEnvironment': return 'var(--domain-environment)';
    case 'queryHealthcare': return 'var(--domain-healthcare)';
    case 'queryCommunity': return 'var(--domain-community)';
    case 'queryReports': return 'var(--domain-reports)';
    default: return 'var(--primary)';
  }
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
