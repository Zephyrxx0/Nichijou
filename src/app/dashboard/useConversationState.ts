import { useState, useRef } from "react";
import type { ThreadMessage, ThinkingStatus } from "@/components/conversation/types";
import type { CardItemContext, Answer } from "@/lib/conversation/types";

export function useConversationState() {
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
        domain: answer.domain,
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

  return {
    isSheetOpen,
    sheetMode,
    cardItemContext,
    messages,
    thinkingStatus,
    inputValue,
    isProcessing,
    setInputValue,
    handleFreeFormOpen,
    handleSheetClose,
    handleQuestionSubmit,
  };
}
