"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { WizardProgress } from "./WizardProgress";
import { WardPicker } from "./WardPicker";
import { HouseholdSignals } from "./HouseholdSignals";
import { DomainInterests } from "./DomainInterests";
import { Button } from "@/components/ui/button";

interface FormData {
  homeWard: string;
  commuteCorridor: string;
  householdSignals: string[];
  domainInterests: string[];
}

interface OnboardingWizardProps {
  onComplete?: () => void;
  initialData?: Partial<FormData>;
}

export function OnboardingWizard({ onComplete, initialData }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    homeWard: initialData?.homeWard ?? "",
    commuteCorridor: initialData?.commuteCorridor ?? "",
    householdSignals: initialData?.householdSignals ?? [],
    domainInterests: initialData?.domainInterests ?? [],
  });

  const updateField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    setStep((s) => Math.min(s + 1, 2));
  };

  const handleBack = () => {
    setStep((s) => Math.max(s - 1, 0));
  };

  const handleDone = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Failed to save");
      }

      if (onComplete) {
        onComplete();
      } else {
        window.location.href = "/dashboard";
      }
    } catch (error) {
      toast.error("Couldn't save preferences", {
        description: "Check your connection and try again.",
        action: { label: "Retry", onClick: handleDone },
      });
      setIsSaving(false);
    }
  };

  const handleSkip = () => {
    if (onComplete) {
      onComplete();
    } else {
      window.location.href = "/";
    }
  };

  const isWardValid = () => {
    if (!formData.homeWard) return false;
    const num = parseInt(formData.homeWard, 10);
    return !isNaN(num) && num >= 1 && num <= 50;
  };

  return (
    <div id="wizard-container" className="mx-auto max-w-[640px] px-4 sm:px-6 py-8">
      <WizardProgress currentStep={step} />

      <div className="mb-[32px] min-h-[300px] relative">
        <AnimatePresence mode="sync" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 0 && (
              <WardPicker
                homeWard={formData.homeWard}
                commuteCorridor={formData.commuteCorridor}
                onWardChange={(val) => updateField("homeWard", val)}
                onCommuteChange={(val) => updateField("commuteCorridor", val)}
              />
            )}
            {step === 1 && (
              <HouseholdSignals
                signals={formData.householdSignals}
                onToggle={(signal) => {
                  const current = formData.householdSignals;
                  updateField(
                    "householdSignals",
                    current.includes(signal)
                      ? current.filter((s) => s !== signal)
                      : [...current, signal]
                  );
                }}
              />
            )}
            {step === 2 && (
              <DomainInterests
                selected={formData.domainInterests}
                onToggle={(domain) => {
                  const current = formData.domainInterests;
                  updateField(
                    "domainInterests",
                    current.includes(domain)
                      ? current.filter((d) => d !== domain)
                      : [...current, domain]
                  );
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between mt-4 border-t border-[var(--border)] pt-4">
        {step === 0 ? (
          <button
            onClick={handleSkip}
            className="inline-flex items-center min-h-[40px] py-2 text-[0.8125rem] text-[var(--ink-subtle)] underline-offset-2 hover:underline cursor-pointer active:scale-[0.96] transition-transform"
          >
            Skip for now
          </button>
        ) : (
          <Button variant="outline" onClick={handleBack} disabled={isSaving}>
            Back
          </Button>
        )}
        <Button
          variant="default"
          onClick={step === 2 ? handleDone : handleNext}
          disabled={isSaving || (step === 0 && !isWardValid())}
        >
          {step === 2 ? "Done" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
