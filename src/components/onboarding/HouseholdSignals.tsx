"use client";

import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

interface HouseholdSignalsProps {
  signals: string[];
  onToggle: (signal: string) => void;
}

const SIGNALS = [
  { id: "has_children", label: "Traveling with children" },
  { id: "health_needs", label: "Health needs / medical appointments" },
  { id: "mobility_aid", label: "Mobility aid / wheelchair accessible routes" },
  { id: "pet_friendly", label: "Pet-friendly routes / areas" },
];

export function HouseholdSignals({ signals, onToggle }: HouseholdSignalsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[1.25rem] font-semibold text-wrap-balance text-[var(--foreground)]">
          Tell us about your household
        </h2>
        <p className="mt-1 text-[0.875rem] text-[var(--ink-muted)] text-wrap-pretty">
          This helps us surface what matters most for your day.
        </p>
      </div>

      <div className="space-y-3">
        {SIGNALS.map((signal, index) => {
          const isChecked = signals.includes(signal.id);
          return (
            <div
              key={signal.id}
              onClick={() => onToggle(signal.id)}
              className={cn(
                "flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl bg-[var(--surface)] px-4 py-3 shadow-[0_0_0_1px_var(--border)] hover:bg-[var(--surface-raised)] hover:shadow-md active:scale-[0.96] transition-[background-color,transform,box-shadow] animate-card-enter",
                isChecked && "shadow-[0_0_0_2px_var(--primary)]"
              )}
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <Checkbox checked={isChecked} onCheckedChange={() => onToggle(signal.id)} className={cn(!isChecked && "border-[var(--border)] bg-[var(--accent-muted)]")} />
              <span className="text-[0.875rem] text-[var(--foreground)]">
                {signal.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
