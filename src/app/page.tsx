"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { DailyCard } from "@/components/daily/DailyCard";
import { CardErrorBoundary } from "@/components/daily/CardErrorBoundary";
import { PullToRefresh } from "@/components/daily/PullToRefresh";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import { Settings } from "lucide-react";
import type { CardItemData } from "@/components/daily/types";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";
import { UserPreferencesRow } from "@/db/types";

// Conversation imports
import { AskSheet, BottomBar, ChatBubble, ThinkingIndicator, QuestionInput, EmptyState } from "@/components/conversation";
import type { ThreadMessage, ThinkingStatus } from "@/components/conversation/types";
import type { CardItemContext, Answer } from "@/lib/conversation/types";

import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { TabBar, type Tab } from "@/components/demo/TabBar";
import { StormTrigger } from "@/components/demo/StormTrigger";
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
  const handleCardItemTap = async (item: CardItemData) => {
    const context: CardItemContext = { domain: item.domain, insight: item.insight };
    setCardItemContext(context);
    setSheetMode("tap");
    setMessages([]);
    setIsSheetOpen(true);
    setIsProcessing(true);
    setThinkingStatus({ toolName: "queryTransit", label: `Looking into ${item.domain}...`, status: "running" });
    if (typeof window !== "undefined") {
      threadIdRef.current = crypto.randomUUID();
    }

    const userMsg: ThreadMessage = {
      id: typeof window !== "undefined" ? crypto.randomUUID() : 'id', 
      role: "user", 
      content: item.insight,
      timestamp: new Date().toISOString(), 
      domain: item.domain,
    };
    setMessages([userMsg]);

    try {
      const res = await fetch("/api/conversation/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: item.insight, messages: [], cardItemContext: context }),
      });
      const answer: Answer = await res.json();
      const assistantMsg: ThreadMessage = {
        id: typeof window !== "undefined" ? crypto.randomUUID() : 'id', 
        role: "assistant", 
        content: answer.text,
        timestamp: new Date().toISOString(), 
        domain: (answer as any).domain,
        confidence: answer.confidence, 
        isFallback: answer.isFallback,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const errorMsg: ThreadMessage = {
        id: typeof window !== "undefined" ? crypto.randomUUID() : 'id', 
        role: "assistant",
        content: "I couldn't get an answer this time. Try asking again in a moment.",
        timestamp: new Date().toISOString(), 
        isFallback: true,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setThinkingStatus(null);
      setIsProcessing(false);
    }
  };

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
        domain: (answer as any).domain,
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
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ x: activeTab === "planner" ? "100%" : "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: activeTab === "planner" ? "-100%" : "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
            className="absolute inset-0"
          >
            {activeTab === "card" ? (
              <CardErrorBoundary>
                <div className="relative mx-auto w-full max-w-[640px]">
                  <div className="absolute top-5 right-4 sm:right-6 z-10 flex items-center gap-4">
                    <StormTrigger onItemsUpdate={handleItemsUpdate} />
                    <button
                      onClick={() => setShowOnboarding(true)}
                      className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[var(--muted)] transition-colors"
                      title="Edit preferences"
                      aria-label="Edit preferences"
                    >
                      <Settings className="size-4 text-[var(--ink-subtle)] hover:text-[var(--primary)] transition-colors" />
                    </button>
                  </div>
                  <PullToRefresh onRefresh={handleRefresh} isRefreshing={isRefreshing}>
                    <DailyCard 
                      date={todayDate()} 
                      greeting={morningGreeting()} 
                      items={items} 
                      onItemClick={handleCardItemTap}
                    />
                  </PullToRefresh>
                </div>
              </CardErrorBoundary>
            ) : (
              <PlannerView injectionTriggered={injectionTriggered} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <BottomBar
        visible={pageState === "card" && activeTab === "card"}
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
        {messages.length === 0 && !isProcessing && (
          <EmptyState 
            onSuggestionSelect={(text) => {
              setInputValue(text);
              handleQuestionSubmit(text);
            }} 
          />
        )}
        
        {messages.map((msg, i) => (
          <ChatBubble key={msg.id} message={msg} index={i} />
        ))}
        
        {thinkingStatus && (
          <ThinkingIndicator status={thinkingStatus} />
        )}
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
