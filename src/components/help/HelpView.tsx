import React from "react";
import { Sparkles, Map, MessageSquareHeart, Shield } from "lucide-react";

export function HelpView() {
  return (
    <div className="mx-auto w-full max-w-[640px] px-4 pb-32 pt-8 sm:px-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--foreground)] text-balance">
          About Nichijou
        </h2>
        <p className="mt-2 text-base text-[var(--ink-muted)]">
          Your personal, gentle AI companion for city living.
        </p>
      </header>

      <div className="space-y-8">
        <section className="rounded-2xl bg-[var(--surface-raised)] p-6 shadow-sm border border-[var(--border)]">
          <h3 className="mb-4 text-xl font-semibold text-[var(--foreground)]">What is this project?</h3>
          <p className="text-[15px] leading-relaxed text-[var(--ink-subtle)] text-balance">
            Nichijou (日常) translates to "everyday life." This project is designed to help you navigate your city quietly and intelligently. Instead of demanding your attention with constant notifications or complex dashboards, it quietly processes the pulse of the city—transit, anomalies, weather, and community events—and surfaces only what matters to you.
          </p>
        </section>

        <section className="space-y-4">
          <h3 className="text-xl font-semibold text-[var(--foreground)] pl-2">How to use Nichijou</h3>
          
          <div className="grid gap-4">
            <div className="flex gap-4 rounded-2xl bg-[var(--surface-raised)] p-5 border border-[var(--border)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-[var(--foreground)]">Cards (Daily Insight)</h4>
                <p className="mt-1 text-sm text-[var(--ink-muted)] leading-relaxed">
                  Start your day here. Nichijou generates a single, personalized card summarizing what you need to know today based on your home ward, commute, and interests.
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl bg-[var(--surface-raised)] p-5 border border-[var(--border)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Map className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-[var(--foreground)]">Pulse (Living Map)</h4>
                <p className="mt-1 text-sm text-[var(--ink-muted)] leading-relaxed">
                  Explore the city visually. The map shows live signals across three toggleable layers: 
                  <span className="block mt-2">
                    <strong className="text-[var(--foreground)]">Safety (Red/Yellow Heatmap)</strong>: Live crime incidents.<br/>
                    <strong className="text-[var(--foreground)]">Environment (Green/Yellow Heatmap)</strong>: Hyper-local AQI sensors.<br/>
                    <strong className="text-[var(--foreground)]">311 Reports (Dots)</strong>: Exact locations of recent city service requests.
                  </span>
                  <span className="block mt-2">Tap on any ward to see its exact activity breakdown right now.</span>
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl bg-[var(--surface-raised)] p-5 border border-[var(--border)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <MessageSquareHeart className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium text-[var(--foreground)]">Gentle Conversation</h4>
                <p className="mt-1 text-sm text-[var(--ink-muted)] leading-relaxed">
                  Use the floating chat input on the Cards tab to ask questions. You can ask about transit delays, local events, or just say hello. Nichijou understands context and tone.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-[var(--surface-raised)] p-6 border border-[var(--border)]">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-5 w-5 text-[var(--ink-muted)]" />
            <h3 className="text-lg font-semibold text-[var(--foreground)]">Privacy & Preferences</h3>
          </div>
          <p className="text-[14px] leading-relaxed text-[var(--ink-subtle)] text-balance">
            You can always update your preferences (home ward, commute routes, interests) by tapping the <strong className="font-semibold text-[var(--foreground)]">Settings gear</strong> on the Cards tab. Your data is stored locally and used exclusively to personalize your insights.
          </p>
        </section>
      </div>
      
      <div className="mt-12 text-center text-sm text-[var(--ink-muted)] pb-8">
        <p>Built with intention for a quieter life in the city.</p>
      </div>
    </div>
  );
}
