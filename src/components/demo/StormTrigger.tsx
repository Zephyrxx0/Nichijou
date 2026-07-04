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
      className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-subtle)] hover:text-[var(--primary)] hover:underline focus:outline-hidden"
    >
      <Zap size={10} />
      <span>Inject Storm</span>
    </button>
  );
}
