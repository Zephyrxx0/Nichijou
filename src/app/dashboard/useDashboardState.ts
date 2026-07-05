import { useState, useCallback, useEffect } from "react";
import type { CardItemData } from "@/components/daily/types";
import { UserPreferencesRow } from "@/db/types";
import { useSearchParams } from "next/navigation";

export type PageState = "loading" | "onboarding" | "card" | "error";

function useDemoMode() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get("demo");
  return demoParam === "full" ? "full" : "fast";
}

export function useDashboardState() {
  const demoMode = useDemoMode();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [items, setItems] = useState<CardItemData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [existingPreferences, setExistingPreferences] = useState<UserPreferencesRow | null>(null);
  const [injectionTriggered, setInjectionTriggered] = useState(false);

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
        if (demoMode === "fast") {
          await fetchCard();
        } else {
          setPageState("onboarding");
        }
      }
    } catch (err) {
      if (demoMode === "fast") {
        await fetchCard();
      } else {
        setPageState("onboarding");
      }
    }
  }, [fetchCard, demoMode]);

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

  const handleItemsUpdate = (newItems: CardItemData[]) => {
    setItems(newItems);
    setInjectionTriggered(true);
  };

  return {
    pageState,
    items,
    isRefreshing,
    showOnboarding,
    existingPreferences,
    injectionTriggered,
    setShowOnboarding,
    handleRefresh,
    handleOnboardingComplete,
    handleItemsUpdate,
  };
}
