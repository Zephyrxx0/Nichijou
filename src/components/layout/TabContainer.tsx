import { motion, AnimatePresence } from "motion/react";
import React from "react";
import type { Tab } from "@/components/demo/TabBar";

interface TabContainerProps {
  activeTab: Tab;
  cardTab: React.ReactNode;
  historyTab: React.ReactNode;
  plannerTab: React.ReactNode;
  helpTab: React.ReactNode;
}

const TAB_ORDER: Tab[] = ["card", "history", "planner", "help"];

function tabOffset(tab: Tab): number {
  return TAB_ORDER.indexOf(tab);
}

export function TabContainer({ activeTab, cardTab, historyTab, plannerTab, helpTab }: TabContainerProps) {
  const current = tabOffset(activeTab);
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={activeTab}
          initial={{
            x: current > 0 ? 40 : current < 0 ? -40 : 0,
            opacity: 0,
          }}
          animate={{ x: 0, opacity: 1 }}
          exit={{
            x: current > 0 ? -30 : 30,
            opacity: 0,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
          className="absolute inset-0 overflow-y-auto"
        >
          {activeTab === "card"
            ? cardTab
            : activeTab === "history"
              ? historyTab
              : activeTab === "planner"
                ? plannerTab
                : helpTab}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}