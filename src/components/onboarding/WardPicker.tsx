"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface WardPickerProps {
  homeWard: string;
  commuteCorridor: string;
  onWardChange: (ward: string) => void;
  onCommuteChange: (commute: string) => void;
}

const WARDS = Array.from({ length: 50 }, (_, i) => ({
  number: i + 1,
  label: `Ward ${i + 1}`,
}));

export function WardPicker({
  homeWard,
  commuteCorridor,
  onWardChange,
  onCommuteChange,
}: WardPickerProps) {
  const [inputValue, setInputValue] = useState(homeWard);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredWards = WARDS.filter((w) => {
    const search = inputValue.toLowerCase();
    return (
      w.label.toLowerCase().includes(search) ||
      String(w.number).includes(search)
    );
  }).slice(0, 5);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setIsOpen(true);
    setError("");
  };

  const handleBlur = () => {
    setTimeout(() => {
      setIsOpen(false);
      if (inputValue) {
        const num = parseInt(inputValue, 10);
        if (isNaN(num) || num < 1 || num > 50) {
          setError("Enter a number between 1 and 50");
        } else {
          onWardChange(String(num));
        }
      }
    }, 150);
  };

  const handleSelect = (num: number) => {
    const val = String(num);
    setInputValue(val);
    onWardChange(val);
    setIsOpen(false);
    setError("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[1.25rem] font-semibold text-wrap-balance text-[var(--foreground)]">
          Where are you based?
        </h2>
        <p className="mt-1 text-[0.875rem] text-[var(--ink-muted)] text-wrap-pretty">
          We'll tailor your morning card to your neighborhood and commute.
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative space-y-2">
          <label className="block text-[0.875rem] font-semibold text-[var(--foreground)]">
            Home ward
          </label>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => setIsOpen(true)}
            onBlur={handleBlur}
            placeholder="e.g. 5, Hyde Park"
            className={cn(
              "w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]",
              error && "border-[var(--destructive)] focus:ring-[var(--destructive)]"
            )}
          />
          {error && (
            <p className="text-[0.75rem] text-[var(--destructive)]">{error}</p>
          )}

          {isOpen && filteredWards.length > 0 && (
            <ul className="absolute left-0 right-0 top-full mt-1 max-h-[240px] overflow-y-auto rounded-[16px] bg-[var(--surface-raised)] shadow-[0_4px_12px_oklch(0_0_0/0.08)] z-10 border border-[var(--border)] animate-in fade-in slide-in-from-top-2 duration-150">
              {filteredWards.map((w) => (
                <li
                  key={w.number}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(w.number);
                  }}
                  className="px-4 py-3.5 cursor-pointer hover:bg-[var(--surface)] active:bg-[var(--accent-muted)] text-[var(--foreground)] transition-colors"
                >
                  {w.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-[0.875rem] font-semibold text-[var(--foreground)]">
            Commute corridor (optional)
          </label>
          <input
            type="text"
            value={commuteCorridor}
            onChange={(e) => onCommuteChange(e.target.value)}
            maxLength={100}
            placeholder="e.g. 22 Clark, Red Line"
            className="w-full rounded-[16px] border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-3 text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          <div className="text-right text-[0.75rem] text-[var(--ink-subtle)] tabular-nums">
            {commuteCorridor.length}/100
          </div>
        </div>
      </div>
    </div>
  );
}
