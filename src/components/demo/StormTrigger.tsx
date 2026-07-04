"use client";

import React, { useRef } from "react";
import { Zap } from "lucide-react";
import { toast } from "sonner";
import { CardItemData } from "@/components/daily/types";

interface StormTriggerProps {
  onItemsUpdate: (items: CardItemData[]) => void;
}

export function StormTrigger({ onItemsUpdate }: StormTriggerProps) {
  const isProcessing = useRef(false);

  const handleInject = async () => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    try {
      const res = await fetch("/api/inject-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: {
            type: "storm",
            domain: "transit",
            description: "Flash flood warning — Route 22 Clark severely impacted",
            priority: 1
          }
        })
      });

      if (!res.ok) throw new Error("Failed to inject");
      const data = await res.json();
      
      toast("Storm event injected — card updated");
      if (data.items) {
        onItemsUpdate(data.items);
      }
    } catch (err) {
      toast("Could not inject event. Try again.");
    } finally {
      isProcessing.current = false;
    }
  };

  return (
    <button
      role="button"
      tabIndex={0}
      onClick={handleInject}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInject();
        }
      }}
      className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--surface-raised)] px-4 text-[13px] font-semibold tracking-wide text-[var(--ink-muted)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-amber-500 hover:text-white hover:shadow-md active:scale-[0.94] focus:outline-hidden"
    >
      <Zap size={14} className="fill-current" />
      <span>Inject Storm</span>
    </button>
  );
}
