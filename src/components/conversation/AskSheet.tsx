"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SheetProps } from './types';

// Use same domain labels and colors as CardItem
import { domainColors, domainLabels } from "@/lib/domain/tokens";

export function AskSheet({ isOpen, onClose, children, cardItemDomain, onBeforeClose, footer }: SheetProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Auto-scroll when children (messages) change
  useEffect(() => {
    if (!userScrolledUp && scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [children, userScrolledUp]);

  const handleScroll = useCallback(() => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      setUserScrolledUp(scrollHeight - scrollTop - clientHeight > 60);
    }
  }, []);

  const handleClose = async () => {
    if (isClosing) return;
    setIsClosing(true);
    try {
      if (onBeforeClose) {
        await onBeforeClose();
      }
    } finally {
      setIsClosing(false);
      onClose();
    }
  };

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[var(--z-sheet-backdrop)] bg-black/30"
            onClick={handleClose}
          />
          
          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28, mass: 0.8 }}
            className="fixed bottom-0 left-0 right-0 z-[var(--z-sheet)] mx-auto flex h-[75vh] w-full max-w-[640px] flex-col rounded-t-[20px] bg-[var(--surface-raised)] pb-[calc(32px+env(safe-area-inset-bottom,0px))]"
          >
            {/* Header */}
            <div className="flex h-12 shrink-0 items-center justify-between px-4">
              <div>
                {cardItemDomain && (
                  <span 
                    className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: domainColors[cardItemDomain] || "var(--primary)" }}
                  >
                    {domainLabels[cardItemDomain] || cardItemDomain}
                  </span>
                )}
              </div>
              <button 
                onClick={handleClose}
                aria-label="Close conversation"
                className="flex h-10 w-10 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-subtle)] active:scale-[0.96] transition-transform rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scroll Area */}
            <div 
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-4"
            >
              {children}
            </div>

            {/* Footer Slot */}
            {footer}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
