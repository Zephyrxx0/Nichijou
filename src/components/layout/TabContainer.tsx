import { motion, AnimatePresence } from "motion/react";
import React from "react";
import type { Tab } from "@/components/demo/TabBar";

interface TabContainerProps {
  activeTab: Tab;
  cardTab: React.ReactNode;
  plannerTab: React.ReactNode;
}

export function TabContainer({ activeTab, cardTab, plannerTab }: TabContainerProps) {
  return (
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
          {activeTab === "card" ? cardTab : plannerTab}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
