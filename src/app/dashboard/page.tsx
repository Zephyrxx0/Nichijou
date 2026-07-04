"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { DailyCard } from "@/components/daily/DailyCard";
import { CardErrorBoundary } from "@/components/daily/CardErrorBoundary";
import { HistoryView } from "@/components/daily/HistoryView";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import { Settings, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CardItemData } from "@/components/daily/types";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";
import { UserPreferencesRow } from "@/db/types";

// Conversation imports
import { AskSheet, FloatingChatInput, ChatBubble, ThinkingIndicator, QuestionInput, EmptyState } from "@/components/conversation";
import type { ThreadMessage, ThinkingStatus } from "@/components/conversation/types";
import type { CardItemContext, Answer } from "@/lib/conversation/types";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { TabBar, type Tab } from "@/components/demo/TabBar";
import { TabContainer } from "@/components/layout/TabContainer";
import { StormTrigger } from "@/components/demo/StormTrigger";
import { HelpView } from "@/components/help/HelpView";
import { toast } from "sonner";

const PlannerView = dynamic(() => import("@/components/planner/PlannerView").then(m => m.PlannerView), { ssr: false });

type PageState = "loading" | "onboarding" | "card" | "error";

function useDemoMode() {
  const searchParams = useSearchParams();
  const demoParam = searchParams.get("demo");
  return demoParam === "full" ? "full" : "fast";
}

function CardPageInner() {
  const demoMode = useDemoMode();
  const [activeTab, setActiveTab] = useState<Tab>("card");
  const [injectionTriggered, setInjectionTriggered] = useState(false);

  const [pageState, setPageState] = useState<PageState>("loading");
  const [items, setItems] = useState<CardItemData[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [existingPreferences, setExistingPreferences] = useState<UserPreferencesRow | null>(null);

  // Conversation state
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<"free-form" | "tap">("free-form");
  const [cardItemContext, setCardItemContext] = useState<CardItemContext | undefined>();
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [thinkingStatus, setThinkingStatus] = useState<ThinkingStatus | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const threadIdRef = useRef<string | null>(null);
  if (typeof window !== "undefined" && !threadIdRef.current) {
    threadIdRef.current = crypto.randomUUID();
  }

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

  // Conversation Handlers
  const handleFreeFormOpen = () => {
    setSheetMode("free-form");
    setCardItemContext(undefined);
    setMessages([]);
    setIsSheetOpen(true);
    setInputValue("");
    if (typeof window !== "undefined") {
      threadIdRef.current = crypto.randomUUID();
    }
  };

  const handleSheetClose = async () => {
    setIsSheetOpen(false);
  };

  const handleQuestionSubmit = async (questionOverride?: string) => {
    const q = (questionOverride || inputValue).trim();
    if (!q || isProcessing) return;
    setInputValue("");
    setIsProcessing(true);
    setThinkingStatus({ toolName: "synthesis", label: "Thinking...", status: "running" });

    const userMsg: ThreadMessage = {
      id: typeof window !== "undefined" ? crypto.randomUUID() : 'id',
      role: "user",
      content: q,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const apiMessages = messages.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const res = await fetch("/api/conversation/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          messages: apiMessages,
          cardItemContext: sheetMode === "tap" ? cardItemContext : undefined,
        }),
      });
      const answer: Answer = await res.json();
      const assistantMsg: ThreadMessage = {
        id: typeof window !== "undefined" ? crypto.randomUUID() : 'id',
        role: "assistant",
        content: answer.text,
        timestamp: new Date().toISOString(),
        domain: answer.domain,
        confidence: answer.confidence,
        isFallback: answer.isFallback,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg: ThreadMessage = {
        id: typeof window !== "undefined" ? crypto.randomUUID() : 'id',
        role: "assistant",
        content: "I couldn't get an answer this time. Try tapping a card item for a quick context-based reply, or ask again in a moment.",
        timestamp: new Date().toISOString(),
        isFallback: true,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setThinkingStatus(null);
      setIsProcessing(false);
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
    <>
      {/* Ambient background shapes to breathe life into the bland background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--background)]">
        <div className="absolute -left-[15%] -top-[10%] h-[600px] w-[600px] rounded-[40%] bg-[var(--primary)]/10 blur-[120px] animate-[spin_40s_linear_infinite]" />
        <div className="absolute -right-[20%] top-[30%] h-[500px] w-[500px] rounded-full bg-[var(--accent)]/20 blur-[100px]" />
        <div className="absolute left-[25%] top-[60%] h-[450px] w-[450px] rounded-[30%] bg-amber-500/10 blur-[120px] animate-[spin_60s_linear_infinite_reverse]" />
      </div>

      <TabContainer
        activeTab={activeTab}
        cardTab={
          <CardErrorBoundary>
            <div className="mx-auto w-full max-w-[640px] px-4 pb-32 pt-6 sm:px-6">
              {/* Top action row — inline, not absolute */}
              <div className="mb-6 flex items-center justify-end gap-3">
                <button
                  onClick={() => handleRefresh()}
                  disabled={isRefreshing}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--ink-muted)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[var(--ink-muted)]/10 hover:text-[var(--foreground)] hover:shadow-md active:scale-[0.94]",
                    isRefreshing && "opacity-70 pointer-events-none"
                  )}
                  title="Refresh cards"
                  aria-label="Refresh cards"
                >
                  <RefreshCw className={cn("size-5 transition-colors", isRefreshing && "animate-spin")} />
                </button>
                <StormTrigger onItemsUpdate={handleItemsUpdate} />
                <button
                  onClick={() => setShowOnboarding(true)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-raised)] text-[var(--ink-muted)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[var(--ink-muted)]/10 hover:text-[var(--foreground)] hover:shadow-md active:scale-[0.94]"
                  title="Edit preferences"
                  aria-label="Edit preferences"
                >
                  <Settings className="size-5 transition-colors" />
                </button>
              </div>

              {/* Greeting header */}
              <header className="mb-6 flex items-end justify-between">
                <div>
                  <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-balance">
                    {morningGreeting()}
                  </p>
                  <h2 className="mt-0.5 text-[1.25rem] font-bold leading-snug text-[var(--foreground)] text-wrap-balance">
                    {todayDate()}
                  </h2>
                </div>
                <span
                  className="select-none text-[1.75rem] leading-none tracking-tight text-[var(--ink-subtle)]"
                  aria-hidden="true"
                  style={{ fontFamily: "var(--font-jp), serif" }}
                >
                  日常
                </span>
              </header>

              <DailyCard
                date=""
                greeting=""
                items={items}
              />

              {/* Loading skeletons — shown under the stack when refreshing */}
              {isRefreshing && items.length === 0 && (
                <p className="mt-6 text-center text-[0.8125rem] text-[var(--ink-muted)]">
                  Generating fresh cards…
                </p>
              )}
            </div>
          </CardErrorBoundary>
        }
        historyTab={<HistoryView injectionTriggered={injectionTriggered} />}
        plannerTab={<PlannerView injectionTriggered={injectionTriggered} />}
        helpTab={<HelpView />}
      />

      <FloatingChatInput
        visible={pageState === "card" && activeTab === "card" && !isSheetOpen}
        onOpen={handleFreeFormOpen}
      />

      <TabBar
        active={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
        }}
      />

      <AskSheet
        isOpen={isSheetOpen}
        onClose={handleSheetClose}
        cardItemDomain={cardItemContext?.domain}
        footer={
          <QuestionInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={() => handleQuestionSubmit()}
            disabled={isProcessing}
          />
        }
      >
        <AnimatePresence initial={false}>
          {messages.length === 0 && !isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <EmptyState
                onSuggestionSelect={(text) => {
                  setInputValue(text);
                  handleQuestionSubmit(text);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {messages.map((msg, i) => (
          <ChatBubble key={msg.id} message={msg} index={i} />
        ))}

        <AnimatePresence>
          {thinkingStatus && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <ThinkingIndicator status={thinkingStatus} />
            </motion.div>
          )}
        </AnimatePresence>
      </AskSheet>
    </>
  );
}

export default function CardPage() {
  return (
    <Suspense fallback={<DailyCard date={todayDate()} greeting={morningGreeting()} items={[]} isLoading />}>
      <CardPageInner />
    </Suspense>
  );
}