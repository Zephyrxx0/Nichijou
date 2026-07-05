"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { domainColors, domainLabels } from "@/lib/domain/tokens";
import { pickDomainImage } from "@/lib/domain/images";
import Image from "next/image";
import { ImageOff, RefreshCw } from "lucide-react";
import type { CardItemData, Confidence, Domain } from "./types";

interface CardStackProps {
  items: CardItemData[];
  /** key change resets the stack to index 0 (e.g. when loading history cards) */
  resetKey?: string;
}

const SWIPE_THRESHOLD = 110;
const BEHIND_ROTATIONS = [-3.5, 2.2, -1.8, 3];
const STACK_OFFSET = 10;
const STACK_SCALE_STEP = 0.045;
const STACK_OPACITY_STEP = 0.16;

interface ExitingCard {
  item: CardItemData;
  direction: number;
  id: string;
}

export function CardStack({ items, resetKey }: CardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitingCards, setExitingCards] = useState<ExitingCard[]>([]);

  const handleDragEnd = useCallback(
    (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: { offset: { x: number }; velocity: { x: number } }
    ) => {
      const x = info.offset.x;
      const vx = info.velocity.x;
      if (Math.abs(x) > SWIPE_THRESHOLD || Math.abs(vx) > 550) {
        const direction = x > 0 || vx > 0 ? 1 : -1;
        const exitingCard: ExitingCard = {
          item: items[currentIndex],
          direction,
          id: crypto.randomUUID(),
        };
        setExitingCards((prev) => [...prev, exitingCard]);
        setCurrentIndex((prev) => prev + 1);
        window.setTimeout(
          () => {
            setExitingCards((prev) => prev.filter((c) => c.id !== exitingCard.id));
          },
          380
        );
      }
    },
    [items, currentIndex]
  );

  if (items.length === 0) return null;

  const visibleCards = items.slice(currentIndex, currentIndex + 4);
  const allDone = currentIndex >= items.length;

  return (
    <div className="relative mx-auto flex h-[560px] w-full max-w-[420px] items-center justify-center">
      {/* Behind cards (with smooth transitions for shift-up) */}
      {visibleCards.slice(1).map((item, i) => {
        const rotation = BEHIND_ROTATIONS[(i + 1) % BEHIND_ROTATIONS.length];
        const scale = 1 - (i + 1) * STACK_SCALE_STEP;
        const opacity = 1 - (i + 1) * STACK_OPACITY_STEP;
        const y = (i + 1) * STACK_OFFSET;
        return (
          <motion.div
            key={item.id}
            className="pointer-events-none absolute w-[92%] max-w-[400px]"
            initial={false}
            animate={{ scale, opacity, y, rotate: rotation }}
            transition={{ type: "spring" as const, stiffness: 320, damping: 30, mass: 0.75 }}
            style={{ zIndex: 10 - i }}
          >
            <StackCard item={item} />
          </motion.div>
        );
      })}

      {/* Top swipeable card */}
      {visibleCards[0] && (
        <motion.div
          key={`${resetKey ?? ""}-${visibleCards[0].id}`}
          className="absolute z-30 w-[92%] max-w-[400px] cursor-grab select-none active:cursor-grabbing"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.85}
          onDragEnd={handleDragEnd}
          initial={{
            scale: 1 - STACK_SCALE_STEP,
            opacity: 1 - STACK_OPACITY_STEP,
            y: STACK_OFFSET,
            rotate: BEHIND_ROTATIONS[1],
          }}
          animate={{
            scale: 1,
            opacity: 1,
            y: 0,
            rotate: 0,
          }}
          transition={{
            type: "spring" as const,
            stiffness: 360,
            damping: 28,
            mass: 0.8,
          }}
        >
          <StackCard item={visibleCards[0]} />
        </motion.div>
      )}

      {/* Exiting cards fly away */}
      <AnimatePresence>
        {exitingCards.map((exit) => (
          <motion.div
            key={exit.id}
            className="absolute z-40 w-[92%] max-w-[400px] pointer-events-none"
            initial={{ x: 0, rotate: 0, opacity: 1, scale: 1 }}
            animate={{
              x: exit.direction * 700,
              rotate: exit.direction * 32,
              opacity: 0,
              scale: 0.9,
            }}
            transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }}
          >
            <StackCard item={exit.item} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* All done */}
      {allDone && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <p className="text-[1rem] leading-relaxed text-[var(--foreground)] font-medium">
            All caught up
          </p>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
            Your city is running smoothly. Take a breath.
          </p>
        </motion.div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* StackCard – vertical card with hero image and detailed sections    */
/* ------------------------------------------------------------------ */

function StackCard({ item }: { item: CardItemData }) {
  const fallbackSrc = pickDomainImage(item.domain as Domain, item.id || item.title);
  const [imgSrc, setImgSrc] = useState(item.imageUrl || fallbackSrc);
  const [imageError, setImageError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    } else {
      setImageError(true);
    }
  };

  return (
    <div
      className={cn(
        "relative flex h-[540px] w-full flex-col overflow-hidden rounded-[var(--radius)] bg-[var(--surface-raised)]",
        "shadow-[0_8px_30px_rgb(0,0,0,0.08),0_4px_10px_rgb(0,0,0,0.04)]"
      )}
    >
      {/* Hero image */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[var(--surface-raised)]">
        {!imageError ? (
          <Image
            key={retryKey}
            src={imgSrc}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            priority={true}
            className="object-cover transition-opacity duration-300"
            draggable={false}
            onError={handleError}
          />
        ) : (
          <div
            className="group relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-white/90"
            style={{
              background: `linear-gradient(135deg, ${domainColors[item.domain]}, oklch(0.7 0.08 250))`,
            }}
          >
            {/* Geometric Shapes for Personality */}
            <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-white/10 mix-blend-overlay blur-md transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute -bottom-8 -right-8 h-32 w-32 rotate-12 rounded-[2rem] bg-black/10 mix-blend-overlay backdrop-blur-xl transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-6" />
            <div 
              className="absolute inset-0 opacity-[0.15]" 
              style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }} 
            />

            {/* Content overlay */}
            <div className="z-10 flex flex-col items-center gap-1.5 opacity-90 transition-opacity duration-300 group-hover:opacity-100">
              <div className="rounded-full bg-black/20 p-2 backdrop-blur-md">
                <ImageOff className="h-4 w-4 text-white/90" strokeWidth={2.5} />
              </div>
              
              {imageError && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageError(false);
                    setRetryKey((k) => k + 1);
                  }}
                  className="mt-1 flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[0.65rem] font-bold tracking-wide text-white shadow-sm backdrop-blur-md transition-all hover:bg-white/30 active:scale-95"
                >
                  <RefreshCw className="h-3 w-3" strokeWidth={2.5} />
                  RETRY
                </button>
              )}
            </div>
          </div>
        )}
        {/* domain badge overlay on image */}
        <div className="absolute right-2 top-2 flex items-center gap-1.5">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-white shadow-sm backdrop-blur-sm"
            style={{ backgroundColor: domainColors[item.domain] }}
          >
            {item.icon} {domainLabels[item.domain]}
          </span>
        </div>
        {/* gradient fade at bottom for seamless blend */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[var(--surface-raised)] to-transparent" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-4 pb-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-[0.95rem] font-semibold leading-snug text-[var(--foreground)] text-wrap-balance">
              {item.title}
            </h3>
            <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-pretty">
              {item.summary}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-[0.6875rem] leading-none text-[var(--ink-muted)] tabular-nums">
            {formatTime(item.time)}
          </span>
        </div>

        {/* Details bullets (optional) */}
        {item.details && item.details.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {item.details.map((d, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]"
              >
                <span
                  className="mt-[7px] h-1 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: domainColors[item.domain] }}
                />
                <span className="text-wrap-pretty">{d}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Insight box */}
        <div
          className={cn(
            "rounded-[calc(var(--radius)*0.6)] px-4 py-3",
            item.confidence === "low"
              ? "border border-dashed border-[var(--muted-foreground)]/25 bg-[var(--muted)]/30"
              : "bg-[var(--muted)]/45"
          )}
        >
          <p className="text-[0.8125rem] leading-relaxed text-[var(--foreground)] text-wrap-pretty font-medium">
            {item.insight}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end">
          <ConfidenceBadge confidence={item.confidence} />
        </div>
      </div>
    </div>
  );
}

function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const config: Record<Confidence, { label: string; className: string }> = {
    high: {
      label: "High confidence",
      className: "bg-[var(--state-success)]/10 text-[var(--state-success)]",
    },
    medium: {
      label: "Medium confidence",
      className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    low: {
      label: "Low confidence",
      className: "bg-orange-400/10 text-orange-500 dark:text-orange-400",
    },
  };

  const { label, className } = config[confidence] || config.medium;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.625rem] font-medium",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      {label}
    </span>
  );
}

function formatTime(raw: string): string {
  try {
    const d = new Date(raw);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return raw;
  }
}

/* ------------------------------------------------------------------ */
/* StackCardSkeleton                                                  */
/* ------------------------------------------------------------------ */
export function StackCardSkeleton() {
  return (
    <div
      className={cn(
        "relative flex h-[540px] w-full max-w-[400px] mx-auto flex-col overflow-hidden rounded-[var(--radius)] bg-[var(--surface-raised)]",
        "shadow-[0_8px_30px_rgb(0,0,0,0.08),0_4px_10px_rgb(0,0,0,0.04)]"
      )}
    >
      <div className="relative aspect-square w-full shrink-0 bg-[var(--muted)] animate-pulse" />
      <div className="flex flex-1 flex-col gap-4 px-5 py-4 pb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 rounded-md bg-[var(--muted)] animate-pulse" />
            <div className="h-4 w-1/2 rounded-md bg-[var(--muted)] animate-pulse" />
          </div>
          <div className="h-5 w-12 rounded-full bg-[var(--muted)] animate-pulse" />
        </div>
        <div className="mt-4 space-y-3">
          <div className="h-4 w-full rounded-md bg-[var(--muted)] animate-pulse" />
          <div className="h-4 w-5/6 rounded-md bg-[var(--muted)] animate-pulse" />
        </div>
        <div className="mt-auto h-24 w-full rounded-[calc(var(--radius)*0.6)] bg-[var(--muted)]/50 animate-pulse" />
      </div>
    </div>
  );
}