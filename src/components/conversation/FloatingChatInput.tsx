"use client";

import { motion, AnimatePresence } from "motion/react";
import { ArrowUp, Sparkles } from "lucide-react";

interface FloatingChatInputProps {
  visible: boolean;
  onOpen: () => void;
}

export function FloatingChatInput({ visible, onOpen }: FloatingChatInputProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 24, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 24, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.9 }}
          className="fixed bottom-[92px] left-0 right-0 z-[var(--z-bottom-bar)] pb-2"
        >
          <div className="mx-auto w-full max-w-[640px] px-4">
            <div
              onClick={onOpen}
              role="button"
              tabIndex={0}
              className="mx-auto flex w-full max-w-[460px] cursor-pointer items-center gap-3 rounded-full bg-[var(--surface-raised)] px-4 py-3 shadow-[0_4px_24px_oklch(0_0_0/0.10),0_0_0_1px_oklch(0_0_0/0.06)] hover:shadow-[0_8px_32px_oklch(0_0_0/0.14),0_0_0_1px_oklch(0_0_0/0.08)] active:scale-[0.985] transition-all duration-200"
            >
              <Sparkles className="size-4 shrink-0 text-[var(--primary)]" />
              <span className="flex-1 text-left text-[0.875rem] text-[var(--ink-subtle)] truncate leading-none">
                Ask anything about your city...
              </span>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]">
                <ArrowUp className="size-[15px] text-[var(--primary-foreground)]" strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
