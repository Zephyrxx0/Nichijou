"use client";

import { cn } from "@/lib/utils";
import { Bus, Leaf, HeartPulse, Users, FileText } from "lucide-react";

interface DomainInterestsProps {
  selected: string[];
  onToggle: (domain: string) => void;
}

const DOMAINS = [
  { id: "transit", label: "Transit & commute", icon: Bus },
  { id: "environment", label: "Environment & air quality", icon: Leaf },
  { id: "healthcare", label: "Healthcare & clinics", icon: HeartPulse },
  { id: "community", label: "Community & events", icon: Users },
  { id: "reports", label: "Citizen reports & alerts", icon: FileText },
];

export function DomainInterests({ selected, onToggle }: DomainInterestsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[1.25rem] font-semibold text-wrap-balance text-[var(--foreground)]">
          What interests you?
        </h2>
        <p className="mt-1 text-[0.875rem] text-[var(--ink-muted)] text-wrap-pretty">
          Pick the topics you'd like to see. You can change these anytime.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {DOMAINS.map((domain, index) => {
          const isSelected = selected.includes(domain.id);
          const Icon = domain.icon;
          
          return (
            <button
              key={domain.id}
              onClick={() => onToggle(domain.id)}
              className={cn(
                "flex items-center gap-2 rounded-[9999px] px-4 py-2.5 text-[0.875rem] font-medium transition-colors duration-200 ease-out-expo border active:scale-[0.96] animate-card-enter",
                isSelected
                  ? `bg-[var(--domain-${domain.id})] bg-opacity-25 border-[var(--domain-${domain.id})] text-[var(--foreground)]`
                  : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:bg-[var(--surface-raised)]"
              )}
              style={isSelected ? { backgroundColor: `color-mix(in oklch, var(--domain-${domain.id}) 25%, transparent)`, animationDelay: `${index * 50}ms` } : { animationDelay: `${index * 50}ms` }}
            >
              <Icon className="h-4 w-4" />
              <span>{domain.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
