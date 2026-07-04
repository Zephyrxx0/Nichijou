"use client";

export function BottomBar({ visible, onOpen }: { visible: boolean; onOpen: () => void }) {
  if (!visible) return null;

  return (
    <div className="fixed bottom-14 left-0 right-0 z-[var(--z-bottom-bar)]">
      <div 
        className="mx-auto h-14 max-w-[640px] flex items-center px-4 bg-[var(--surface-raised)] border-t border-[var(--border)] cursor-pointer active:bg-[var(--surface)] transition-colors"
        onClick={onOpen}
      >
        <span className="text-sm text-[var(--ink-subtle)]/60">
          Ask anything about your city...
        </span>
      </div>
    </div>
  );
}
