"use client";

import { cn } from "@/lib/utils";

interface WizardProgressProps {
  currentStep: number;
}

export function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="flex justify-center gap-2 mb-[32px]">
      {[0, 1, 2].map((step) => (
        <div
          key={step}
          className="flex h-[44px] w-[44px] items-center justify-center"
        >
          <div
            className={cn(
              "h-[10px] w-[10px] rounded-full transition-[background-color,box-shadow] duration-300 ease-out-expo",
              step === currentStep
                ? "bg-[var(--primary)] ring-2 ring-[var(--border-strong)] ring-offset-2 animate-[pulse-wave_2s_infinite]"
                : "bg-[var(--accent-muted)]"
            )}
          />
        </div>
      ))}
    </div>
  );
}
