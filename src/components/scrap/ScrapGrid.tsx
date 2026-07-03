"use client";

import { useMemo, useState } from "react";
import { getScrapEntries } from "./ScrapRegistry";
import { ComponentCard } from "./ComponentCard";

const ALL_TAG = "__all__";

export function ScrapGrid() {
  const entries = getScrapEntries();
  const [activeTag, setActiveTag] = useState<string>(ALL_TAG);

  const tags = useMemo(() => {
    const seen = new Set<string>();
    entries.forEach((e) => e.tags?.forEach((t) => seen.add(t)));
    return Array.from(seen).sort();
  }, [entries]);

  const filtered = useMemo(() => {
    if (activeTag === ALL_TAG) return entries;
    return entries.filter((e) => e.tags?.includes(activeTag));
  }, [entries, activeTag]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <p className="text-sm text-muted-foreground">
          No trial components yet. Run <code className="rounded bg-muted px-1.5 py-0.5 text-xs">/impeccable craft</code> to create one.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <TagButton active={activeTag === ALL_TAG} onClick={() => setActiveTag(ALL_TAG)}>
            All
          </TagButton>
          {tags.map((tag) => (
            <TagButton key={tag} active={activeTag === tag} onClick={() => setActiveTag(tag)}>
              {tag}
            </TagButton>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((entry) => (
          <ComponentCard key={entry.name} {...entry} />
        ))}
      </div>
    </div>
  );
}

function TagButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? "bg-foreground text-background"
          : "bg-muted text-muted-foreground hover:bg-muted/80"
      }`}
    >
      {children}
    </button>
  );
}
