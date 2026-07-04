import { cn } from "@/lib/utils";
import type { Domain, Confidence } from "./types";

const domainColors: Record<Domain, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
};

const domainLabels: Record<Domain, string> = {
  transit: "Transit",
  environment: "Environment",
  healthcare: "Healthcare",
  community: "Community",
  reports: "Report",
};

interface CardItemProps {
  domain: Domain;
  icon: string;
  title: string;
  summary: string;
  insight: string;
  confidence: Confidence;
  time: string;
  index: number;
  onClick?: () => void;
}

export function CardItem({
  domain,
  icon,
  title,
  summary,
  insight,
  confidence,
  time,
  index,
  onClick,
}: CardItemProps) {
  return (
    <article
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
      className={cn(
        "card-item group relative cursor-pointer overflow-hidden rounded-[20px] bg-[var(--surface-raised)] px-5 py-4",
        "shadow-[0_1px_3px_oklch(0_0_0/0.06)]",
        "transition-transform duration-200 ease-out-expo",
        "hover:shadow-[0_2px_6px_oklch(0_0_0/0.10)]",
        "active:scale-[0.98] active:shadow-[0_1px_2px_oklch(0_0_0/0.04)]",
        "focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
        "animate-card-enter"
      )}
      style={{
        ["--domain-color" as string]: domainColors[domain],
        animationDelay: `${index * 80}ms`,
      }}
    >
      <div
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full"
        style={{ backgroundColor: "var(--domain-color)" }}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base leading-none"
            style={{ backgroundColor: "var(--domain-color)" }}
            role="img"
            aria-label={domainLabels[domain]}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold leading-snug text-[var(--foreground)] text-wrap-balance">
              {title}
            </h3>
            <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
              {summary}
            </p>
          </div>
        </div>
        <time
          className="shrink-0 text-[0.6875rem] leading-none text-[var(--ink-subtle)] pt-0.5"
          dateTime={time}
        >
          {formatTime(time)}
        </time>
      </div>

      <div
        className={cn(
          "mt-3 rounded-xl px-3 py-2.5 text-[0.8125rem] leading-relaxed",
          confidence === "low"
            ? "border border-dashed border-[var(--muted-foreground)]/30 bg-[var(--muted)]/50"
            : "bg-[var(--muted)]/60"
        )}
      >
        <p className="text-[var(--foreground)] text-wrap-pretty">{insight}</p>
      </div>
    </article>
  );
}

export function CardItemSkeleton() {
  return (
    <div
      className="relative overflow-hidden rounded-[20px] bg-[var(--surface-raised)] px-5 py-4 shadow-[0_1px_3px_oklch(0_0_0/0.06)]"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 shrink-0 rounded-full bg-[var(--muted)] animate-pulse" />
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="h-3.5 w-3/5 rounded-md bg-[var(--muted)] animate-pulse" />
          <div className="h-2.5 w-4/5 rounded-md bg-[var(--muted)] animate-pulse" />
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        <div className="h-2.5 w-full rounded-md bg-[var(--muted)] animate-pulse" />
        <div className="h-2.5 w-5/6 rounded-md bg-[var(--muted)] animate-pulse" />
      </div>
    </div>
  );
}

function formatTime(raw: string): string {
  try {
    const d = new Date(raw);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return raw;
  }
}
