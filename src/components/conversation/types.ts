export type { Answer, CardItemContext } from '@/lib/conversation/types';
import type { Domain, Confidence } from '@/components/daily/types';
import type { ReactNode } from 'react';

export interface ThreadMessage {
  id: string;
  role: 'user' | 'assistant' | 'thinking';
  content: string;
  timestamp: string;
  domain?: Domain;
  confidence?: Confidence;
  isFallback?: boolean;
}

export interface ThinkingStatus {
  toolName: string;
  label: string;
  status: 'running' | 'done' | 'error';
}

export interface BubbleProps {
  message: ThreadMessage;
  index: number;
}

export interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  cardItemContext?: { domain: Domain; insight: string };
  cardItemDomain?: Domain;
  onBeforeClose?: () => Promise<void>;
  footer?: ReactNode;
}

export interface InputAreaProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  placeholder?: string;
}
