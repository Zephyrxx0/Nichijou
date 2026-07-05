"use client";

import React, { useState, Suspense } from "react";
import { DailyCard } from "@/components/daily/DailyCard";
import { CardErrorBoundary } from "@/components/daily/CardErrorBoundary";
import { HistoryView } from "@/components/daily/HistoryView";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { todayDate, morningGreeting } from "@/components/daily/HourlyData";
import { STATIC_FALLBACK_CARD } from "@/lib/engine/fallback";

import { AskSheet, FloatingChatInput, ChatBubble, ThinkingIndicator, QuestionInput, EmptyState } from "@/components/conversation";
import { motion, AnimatePresence } from "motion/react";
import dynamic from "next/dynamic";
import { TabBar, type Tab } from "@/components/demo/TabBar";
import { TabContainer } from "@/components/layout/TabContainer";
import { HelpView } from "@/components/help/HelpView";

import { DashboardHeader } from "./DashboardHeader";
import { useDashboardState } from "./useDashboardState";
import { useConversationState } from "./useConversationState";

const PlannerView = dynamic(() => import("@/components/planner/PlannerView").then(m => m.PlannerView), { ssr: false });

function CardPageInner() {
  const [activeTab, setActiveTab] = useState<Tab>("card");

  const {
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
  } = useDashboardState();

  const {
    isSheetOpen,
    cardItemContext,
    messages,
    thinkingStatus,
    inputValue,
    isProcessing,
    setInputValue,
    handleFreeFormOpen,
    handleSheetClose,
    handleQuestionSubmit,
  } = useConversationState();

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
              <DashboardHeader
                isRefreshing={isRefreshing}
                onRefresh={handleRefresh}
                onOpenSettings={() => setShowOnboarding(true)}
                onItemsUpdate={handleItemsUpdate}
              />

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