"use client";

import { useState, useEffect, useCallback } from "react";
import { DailyCard } from "@/components/daily/DailyCard";
import { CardErrorBoundary } from "@/components/daily/CardErrorBoundary";
import { PullToRefresh } from "@/components/daily/PullToRefresh";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import { Settings } from "lucide-react";
import type { CardItemData } from "@/components/daily/types";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";
import { UserPreferencesRow } from "@/db/types";

type PageState = "loading" | "onboarding" | "card" | "error";

export default function CardPage() {
  const [pageState, setPageState] = useState<PageState>("loading");
  const [items, setItems] = useState<CardItemData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [existingPreferences, setExistingPreferences] = useState<UserPreferencesRow | null>(null);

  const fetchCard = useCallback(async (forceRegen = false) => {
    try {
      const res = await fetch("/api/card/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRegenerate: forceRegen }),
      });
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
        setPageState("card");
      } else {
        if (items.length === 0) setPageState("error");
      }
    } catch (err) {
      if (items.length === 0) setPageState("error");
    }
  }, [items.length]);

  const checkPreferences = useCallback(async () => {
    try {
      const res = await fetch("/api/preferences");
      const data = await res.json();
      if (data.preferences) {
        setExistingPreferences(data.preferences);
        await fetchCard();
      } else {
        setPageState("onboarding");
      }
    } catch (err) {
      setPageState("onboarding");
    }
  }, [fetchCard]);

  useEffect(() => {
    checkPreferences();
  }, [checkPreferences]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchCard(true);
    setIsRefreshing(false);
  }, [fetchCard]);

  const handleOnboardingComplete = () => {
    if (showOnboarding) {
      setShowOnboarding(false);
      setPageState("loading");
      checkPreferences().then(() => fetchCard(true));
    } else {
      setPageState("loading");
      checkPreferences();
    }
  };

  if (pageState === "loading") {
    return <DailyCard date={todayDate()} greeting={morningGreeting()} items={[]} isLoading />;
  }

  if (pageState === "onboarding" || showOnboarding) {
    const wizardInitialData = showOnboarding && existingPreferences ? {
      homeWard: existingPreferences.home_ward,
      commuteCorridor: existingPreferences.commute_corridor || "",
      householdSignals: JSON.parse(existingPreferences.household_signals || "[]"),
      domainInterests: JSON.parse(existingPreferences.domain_interests || "[]"),
    } : undefined;
    return <OnboardingWizard onComplete={handleOnboardingComplete} initialData={wizardInitialData} />;
  }

  if (pageState === "error") {
    return (
      <CardErrorBoundary>
        <DailyCard date={todayDate()} greeting={morningGreeting()} items={STATIC_FALLBACK_CARD} />
      </CardErrorBoundary>
    );
  }

  return (
    <CardErrorBoundary>
      <div className="relative mx-auto w-full max-w-[640px]">
        <button
          onClick={() => setShowOnboarding(true)}
          className="absolute top-5 right-4 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--muted)] transition-colors"
          title="Edit preferences"
          aria-label="Edit preferences"
        >
          <Settings className="size-4 text-[var(--ink-subtle)] hover:text-[var(--primary)] transition-colors" />
        </button>
        <PullToRefresh onRefresh={handleRefresh} isRefreshing={isRefreshing}>
          <DailyCard date={todayDate()} greeting={morningGreeting()} items={items} />
        </PullToRefresh>
      </div>
    </CardErrorBoundary>
  );
}
