"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import { animate } from "motion";
import { cn } from "@/lib/utils";

interface PullToRefreshProps {
  children: ReactNode;
  onRefresh: () => Promise<void>;
  isRefreshing: boolean;
}

export function PullToRefresh({ children, onRefresh, isRefreshing }: PullToRefreshProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const startY = useRef<number>(0);
  const pullDistance = useRef<number>(0);
  const isPulling = useRef<boolean>(false);
  const crossedThreshold = useRef<boolean>(false);

  const [pullVisual, setPullVisual] = useState(0);
  const [showThreshold, setShowThreshold] = useState(false);

  useEffect(() => {
    if (isRefreshing) {
      setPullVisual(80);
      setShowThreshold(true);
    } else {
      setPullVisual(0);
      setShowThreshold(false);
    }
  }, [isRefreshing]);

  const THRESHOLD = 80;

  const handleStart = (y: number) => {
    if (window.scrollY === 0 && !isRefreshing) {
      startY.current = y;
      isPulling.current = true;
    }
  };

  const handleMove = (y: number) => {
    if (!isPulling.current || isRefreshing) return;

    const delta = y - startY.current;
    if (delta > 0) {
      const dampedDelta = delta * 0.4;
      pullDistance.current = dampedDelta;
      crossedThreshold.current = dampedDelta >= THRESHOLD;
      
      setPullVisual(dampedDelta);
      setShowThreshold(crossedThreshold.current);

      if (contentRef.current) {
        contentRef.current.style.transform = `translateY(${dampedDelta}px)`;
      }
    }
  };

  const handleEnd = async () => {
    if (!isPulling.current || isRefreshing) return;
    isPulling.current = false;

    if (crossedThreshold.current) {
      await onRefresh();
    }
    
    reset();
  };

  const reset = () => {
    if (contentRef.current) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      animate(
        contentRef.current,
        { transform: "translateY(0px)" },
        { type: "spring", stiffness: 200, damping: 20, duration: prefersReduced ? 0.01 : undefined }
      );
    }
    startY.current = 0;
    pullDistance.current = 0;
    crossedThreshold.current = false;
    setPullVisual(0);
    setShowThreshold(false);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative touch-pan-y"
      onTouchStart={(e) => handleStart(e.touches[0].clientY)}
      onTouchMove={(e) => handleMove(e.touches[0].clientY)}
      onTouchEnd={handleEnd}
      onMouseDown={(e) => handleStart(e.clientY)}
      onMouseMove={(e) => {
        if (isPulling.current) handleMove(e.clientY);
      }}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
    >
      <div
        className="absolute top-0 left-0 right-0 flex flex-col items-center justify-center -z-10"
        style={{ height: `${THRESHOLD}px`, opacity: Math.min(1, pullVisual / THRESHOLD) }}
      >
        <div
          className={cn(
            "h-6 w-6 rounded-full bg-[var(--primary)]",
            isRefreshing && "animate-[pulse-wave_2s_infinite]"
          )}
        />
        {showThreshold && (
          <span className="mt-2 text-[0.875rem] text-[var(--ink-muted)] animate-in fade-in duration-150">
            Release to refresh
          </span>
        )}
      </div>
      
      <div ref={contentRef} className="will-change-transform bg-[var(--background)]">
        {children}
      </div>
    </div>
  );
}
