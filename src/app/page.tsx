"use client";

import React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Sparkles,
  MessageSquareHeart,
  Map,
  Sun,
  CardSim,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Floating pastel watercolor blobs — GPU-only (transform + opacity) */
/* ------------------------------------------------------------------ */

const BLOBS = [
  {
    className: "h-[55vh] w-[55vh] md:h-[75vh] md:w-[75vh]",
    color: "bg-[#99d6ff]",
    style: { left: "8%", top: "10%" },
    animate: {
      opacity: [0.25, 0.5, 0.25],
      scale: [1, 1.12, 0.92, 1],
      x: [0, 18, -12, 0],
      y: [0, -14, 20, 0],
    },
    transition: { duration: 22, repeat: Infinity, ease: "easeInOut" as const },
  },
  {
    className: "h-[48vh] w-[48vh] md:h-[65vh] md:w-[65vh]",
    color: "bg-[#a3b899]",
    style: { left: "55%", top: "5%" },
    animate: {
      opacity: [0.2, 0.45, 0.2],
      scale: [1, 1.08, 0.94, 1],
      x: [0, -22, 16, 0],
      y: [0, 22, -10, 0],
    },
    transition: {
      duration: 26,
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: 1.5,
    },
  },
  {
    className: "h-[42vh] w-[42vh] md:h-[58vh] md:w-[58vh]",
    color: "bg-[#ffb3a7]",
    style: { left: "30%", top: "50%" },
    animate: {
      opacity: [0.22, 0.48, 0.22],
      scale: [1, 1.15, 0.88, 1],
      x: [0, 14, -20, 0],
      y: [0, -18, 12, 0],
    },
    transition: {
      duration: 30,
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: 3,
    },
  },
  {
    className: "h-[38vh] w-[38vh] md:h-[52vh] md:w-[52vh]",
    color: "bg-[#cca6ff]",
    style: { left: "72%", top: "40%" },
    animate: {
      opacity: [0.18, 0.42, 0.18],
      scale: [1, 1.1, 0.9, 1],
      x: [0, -16, 22, 0],
      y: [0, 16, -14, 0],
    },
    transition: {
      duration: 28,
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: 4.5,
    },
  },
  {
    className: "h-[34vh] w-[34vh] md:h-[45vh] md:w-[45vh]",
    color: "bg-[#b3a6ff]",
    style: { left: "15%", top: "70%" },
    animate: {
      opacity: [0.15, 0.38, 0.15],
      scale: [1, 1.06, 0.94, 1],
      x: [0, 20, -8, 0],
      y: [0, -12, 18, 0],
    },
    transition: {
      duration: 24,
      repeat: Infinity,
      ease: "easeInOut" as const,
      delay: 6,
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Floating Daily Card preview — desktop only                        */
/* ------------------------------------------------------------------ */

function FloatingDailyCard() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay: 1.8, duration: 1, ease: [0.16, 1, 0.3, 1] }}
      className="absolute bottom-16 right-6 z-10 hidden w-[280px] lg:right-16 xl:right-24 xl:w-[300px]"
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="overflow-hidden rounded-[20px] bg-white/80 shadow-[0_8px_40px_rgba(0,0,0,0.06)] backdrop-blur-xl ring-1 ring-black/[0.04]"
      >
        <div className="border-b border-black/[0.04] px-4 py-3">
          <p className="text-[0.6875rem] font-medium leading-snug text-[var(--ink-muted)]">
            Good morning
          </p>
          <p className="mt-0.5 text-[0.8125rem] font-bold leading-snug text-[var(--foreground)]">
            Saturday, July 5
          </p>
        </div>
        <div className="flex flex-col gap-2 p-3">
          {[
            {
              emoji: "🌸",
              title: "Cherry blossoms peaking",
              subtitle: "Wicker Park",
              color: "bg-[#ffb3a7]/30",
              accent: "#d97c6d",
            },
            {
              emoji: "🚌",
              title: "Blue Line on schedule",
              subtitle: "Your commute",
              color: "bg-[#99d6ff]/30",
              accent: "#60a8db",
            },
            {
              emoji: "🌿",
              title: "Air quality excellent",
              subtitle: "Lincoln Square",
              color: "bg-[#a3b899]/30",
              accent: "#7a946d",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 2.4 + i * 0.15,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative overflow-hidden rounded-[14px] bg-[var(--surface-raised)] px-3.5 py-3 shadow-[0_1px_3px_oklch(0_0_0/0.04)]"
            >
              <div
                className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full"
                style={{ backgroundColor: item.accent }}
                aria-hidden="true"
              />
              <div className="flex items-center gap-2.5 pl-1">
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm",
                    item.color
                  )}
                >
                  {item.emoji}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.75rem] font-semibold leading-snug text-[var(--foreground)]">
                    {item.title}
                  </p>
                  <p className="text-[0.6875rem] leading-snug text-[var(--ink-muted)]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Landing Page                                                 */
/* ------------------------------------------------------------------ */

export default function NichijouLandingPage() {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.96]);

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-[var(--background)] font-sans text-[var(--foreground)]">
      {/* ====== Hero ====== */}
      <motion.section
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative flex h-[100dvh] flex-col items-center justify-center overflow-hidden px-5"
      >
        {/* Ambient watercolor blobs */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden mix-blend-multiply opacity-50"
          aria-hidden="true"
        >
          {BLOBS.map((blob, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={blob.animate}
              transition={{
                ...blob.transition,
                opacity: { duration: 2.5, delay: i * 0.3 },
              }}
              className={cn(
                "absolute rounded-full blur-[80px] md:blur-[120px]",
                blob.className,
                blob.color
              )}
              style={blob.style}
            />
          ))}
        </div>

        {/* Content */}
        <main className="z-10 flex w-full max-w-3xl flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, filter: "blur(14px)", y: 24 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <h1
              className="text-[4.5rem] font-medium leading-none tracking-[-0.02em] text-[var(--foreground)] sm:text-[6.5rem] md:text-[8rem]"
              style={{ fontFamily: "var(--font-jp)" }}
            >
              日常
            </h1>
            <p className="mt-3 text-[0.9375rem] font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)] sm:text-base">
              Nichijou
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.55,
              duration: 1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-8 max-w-[380px] text-balance text-[1.0625rem] leading-relaxed text-[var(--ink-muted)] sm:max-w-[440px] sm:text-lg"
          >
            Your quiet companion in the city.
            <br className="hidden sm:block" />{" "}
            One gentle card each morning, exactly what matters.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.9,
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mt-12"
          >
            <Link
              href="/dashboard"
              className="group flex items-center gap-3.5 rounded-full bg-[var(--foreground)] px-9 py-4 text-[0.9375rem] font-semibold text-[var(--background)] shadow-[0_6px_24px_oklch(0_0_0/0.12)] transition-all duration-200 hover:shadow-[0_10px_32px_oklch(0_0_0/0.18)] hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span>Begin your day</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </main>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1 }}
          className="absolute bottom-8 flex flex-col items-center gap-2 text-[var(--ink-subtle)]"
          aria-hidden="true"
        >
          <span className="text-[0.625rem] font-semibold uppercase tracking-[0.15em]">
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            className="h-7 w-px bg-current opacity-40"
          />
        </motion.div>

        <FloatingDailyCard />
      </motion.section>

      {/* ====== How it works — 3 steps ====== */}
      <section className="relative z-10 bg-white/40 px-5 py-24 backdrop-blur-2xl sm:py-32">
        {/* Decorative divider */}
        <div className="absolute left-0 right-0 top-0 flex justify-center" aria-hidden="true">
          <span
            className="text-2xl font-medium text-[var(--ink-subtle)]/40 select-none"
            style={{ fontFamily: "var(--font-jp)" }}
          >
            一
          </span>
        </div>

        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16 text-center sm:mb-20"
          >
            <h2
              className="mb-4 text-3xl font-medium tracking-[-0.02em] sm:text-4xl"
              style={{ fontFamily: "var(--font-jp)" }}
            >
              A quieter morning.
            </h2>
            <p className="mx-auto max-w-[400px] text-[1.0625rem] leading-relaxed text-[var(--ink-muted)] text-balance">
              Three gentle steps. No noise, no urgency — just clarity
              when you need it.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
            {[
              {
                num: "1",
                icon: Sun,
                title: "Wake up to clarity",
                desc: "Open Nichijou and your morning card is already there. The city has been thinking while you slept.",
                color: "text-[#d4943a]",
                bg: "bg-[#ffb3a7]/20",
                border: "ring-[#ffb3a7]/30",
                delay: 0,
              },
              {
                num: "2",
                icon: CardSim,
                title: "Just one card",
                desc: "No feeds, no scrolls. One calm card with what matters — transit, air, events, community — woven together.",
                color: "text-[#4a90c4]",
                bg: "bg-[#99d6ff]/20",
                border: "ring-[#99d6ff]/30",
                delay: 0.12,
              },
              {
                num: "3",
                icon: MessageCircle,
                title: "Ask anything",
                desc: "Curious about something? Just ask. Nichijou understands your neighborhood, your commute, your life.",
                color: "text-[#7a5eb8]",
                bg: "bg-[#cca6ff]/20",
                border: "ring-[#cca6ff]/30",
                delay: 0.24,
              },
            ].map((step) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.6,
                  delay: step.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative flex flex-col items-center text-center"
              >
                {/* Step number */}
                <div
                  className={cn(
                    "mb-5 flex h-12 w-12 items-center justify-center rounded-full text-[0.8125rem] font-bold ring-1 transition-transform duration-300 group-hover:scale-110",
                    step.bg,
                    step.color,
                    step.border
                  )}
                >
                  {step.num}
                </div>

                {/* Icon */}
                <div className={cn("mb-4", step.color)}>
                  <step.icon className="h-7 w-7" strokeWidth={1.5} />
                </div>

                <h3 className="mb-2.5 text-[1.0625rem] font-semibold tracking-tight text-[var(--foreground)]">
                  {step.title}
                </h3>
                <p className="max-w-[280px] text-[0.9375rem] leading-relaxed text-[var(--ink-muted)] text-balance">
                  {step.desc}
                </p>

                {/* Connector line between steps (hidden on mobile, last item) */}
                <div
                  className="absolute -right-3 top-6 hidden h-px w-6 bg-[var(--border)] sm:block last:hidden"
                  aria-hidden="true"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== Product Preview — Daily Card mockup ====== */}
      <section className="relative z-10 bg-gradient-to-b from-white/30 to-[var(--background)] px-5 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-12 text-center sm:mb-16"
          >
            <h2
              className="mb-4 text-3xl font-medium tracking-[-0.02em] sm:text-4xl"
              style={{ fontFamily: "var(--font-jp)" }}
            >
              Your morning, distilled.
            </h2>
            <p className="mx-auto max-w-[420px] text-[1.0625rem] leading-relaxed text-[var(--ink-muted)] text-balance">
              Each insight is color-coded by domain. A glance tells you
              everything.
            </p>
          </motion.div>

          {/* Mock Daily Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-[420px] overflow-hidden rounded-[20px] bg-white shadow-[0_12px_48px_oklch(0_0_0/0.08)] ring-1 ring-black/[0.04]"
          >
            {/* Card header */}
            <div className="border-b border-black/[0.04] px-5 py-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[0.8125rem] leading-relaxed text-[var(--ink-muted)]">
                    Good morning
                  </p>
                  <p className="mt-0.5 text-[1.125rem] font-bold leading-snug text-[var(--foreground)]">
                    Saturday, July 5
                  </p>
                </div>
                <span
                  className="text-[1.375rem] font-medium leading-none text-[var(--ink-subtle)]"
                  style={{ fontFamily: "var(--font-jp)" }}
                  aria-hidden="true"
                >
                  日常
                </span>
              </div>
            </div>

            {/* Card items */}
            <div className="flex flex-col gap-2.5 p-4">
              {[
                {
                  emoji: "🌸",
                  title: "Cherry blossoms peaking today",
                  insight: "Wicker Park is at full bloom — perfect morning for a walk through the park on your way to the station.",
                  color: "bg-[#ffb3a7]/30",
                  accent: "#d97c6d",
                  tag: "Environment",
                },
                {
                  emoji: "🚌",
                  title: "Blue Line running smoothly",
                  insight: "No delays on your usual 8:15 commute. Estimated arrival at Damen: 8:22.",
                  color: "bg-[#99d6ff]/30",
                  accent: "#60a8db",
                  tag: "Transit",
                },
                {
                  emoji: "🌿",
                  title: "Air quality excellent",
                  insight: "AQI 28 — beautiful morning air across all neighborhoods. Great day to be outside.",
                  color: "bg-[#a3b899]/30",
                  accent: "#7a946d",
                  tag: "Environment",
                },
                {
                  emoji: "💊",
                  title: "Pharmacy restock reminder",
                  insight: "Your prescription at Walgreens on Division is ready for pickup.",
                  color: "bg-[#cca6ff]/30",
                  accent: "#9b7bc7",
                  tag: "Healthcare",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: 0.3 + i * 0.12,
                    duration: 0.5,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative overflow-hidden rounded-[14px] bg-[var(--surface-raised)] px-4 py-3.5 shadow-[0_1px_3px_oklch(0_0_0/0.04)]"
                >
                  <div
                    className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                  <div className="flex items-start gap-3 pl-1.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base",
                        item.color
                      )}
                    >
                      {item.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[0.875rem] font-semibold leading-snug text-[var(--foreground)]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--ink-muted)] text-wrap-pretty">
                        {item.insight}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====== Features ====== */}
      <section className="relative z-10 bg-white/50 px-5 py-28 backdrop-blur-3xl sm:py-36">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-20 text-center sm:mb-24"
          >
            <h2
              className="mb-5 text-3xl font-medium tracking-[-0.02em] sm:text-4xl md:text-[2.75rem]"
              style={{ fontFamily: "var(--font-jp)" }}
            >
              Quiet intelligence.
            </h2>
            <p className="mx-auto max-w-[460px] text-[1.0625rem] leading-relaxed text-[var(--ink-muted)] text-balance">
              Nichijou doesn&apos;t demand your attention. It quietly
              processes the pulse of your city, surfacing what matters —
              exactly when you need it.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 md:gap-8">
            {[
              {
                icon: Sparkles,
                title: "Daily Insight",
                desc: "A single, beautifully crafted card summarizing your day ahead. No endless feeds — just clarity.",
                iconColor: "text-[#c06b5c]",
                bg: "bg-[#ffb3a7]/20",
                ring: "ring-[#ffb3a7]/25",
                borderColor: "hover:ring-[#ffb3a7]/40",
                delay: 0,
              },
              {
                icon: MessageSquareHeart,
                title: "Gentle Conversation",
                desc: "Ask about transit, local anomalies, or simply say hello. Nichijou understands context and tone.",
                iconColor: "text-[#4a90c4]",
                bg: "bg-[#99d6ff]/20",
                ring: "ring-[#99d6ff]/25",
                borderColor: "hover:ring-[#99d6ff]/40",
                delay: 0.12,
              },
              {
                icon: Map,
                title: "Living Map",
                desc: "Watch the city breathe. View live transit pulses and neighborhood anomalies on a calm canvas.",
                iconColor: "text-[#5f8a52]",
                bg: "bg-[#a3b899]/20",
                ring: "ring-[#a3b899]/25",
                borderColor: "hover:ring-[#a3b899]/40",
                delay: 0.24,
              },
            ].map((feature) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.65,
                  delay: feature.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={cn(
                  "group flex flex-col items-center rounded-[20px] bg-white/80 p-8 text-center",
                  "shadow-[0_2px_12px_oklch(0_0_0/0.03)] ring-1 backdrop-blur-sm",
                  "transition-all duration-300",
                  "hover:shadow-[0_6px_28px_oklch(0_0_0/0.06)]",
                  feature.ring,
                  feature.borderColor
                )}
              >
                <div
                  className={cn(
                    "mb-6 flex h-14 w-14 items-center justify-center rounded-[16px] transition-transform duration-300 group-hover:scale-110",
                    feature.bg
                  )}
                >
                  <feature.icon
                    className={cn("h-6 w-6", feature.iconColor)}
                    strokeWidth={1.8}
                  />
                </div>
                <h3 className="mb-3 text-lg font-semibold tracking-tight text-[var(--foreground)]">
                  {feature.title}
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-[var(--ink-muted)] text-balance">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== CTA band ====== */}
      <section className="relative z-10 overflow-hidden bg-gradient-to-b from-white/30 to-[var(--background)] px-5 py-24 text-center sm:py-32">
        {/* Decorative kanji */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.03]"
          aria-hidden="true"
        >
          <span
            className="text-[20rem] font-medium leading-none text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-jp)" }}
          >
            日
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <p
            className="mb-3 text-3xl font-medium tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl"
            style={{ fontFamily: "var(--font-jp)" }}
          >
            よい一日を。
          </p>
          <p className="mb-10 text-[1.0625rem] leading-relaxed text-[var(--ink-muted)]">
            Have a good day.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-3 rounded-full bg-[var(--foreground)] px-9 py-4 text-[0.9375rem] font-semibold text-[var(--background)] shadow-[0_6px_24px_oklch(0_0_0/0.12)] transition-all duration-200 hover:shadow-[0_10px_32px_oklch(0_0_0/0.18)] hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <span>Open Nichijou</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      {/* ====== Footer ====== */}
      <footer className="relative z-10 bg-white/40 px-5 py-10 text-center text-[0.8125rem] font-medium text-[var(--ink-subtle)] backdrop-blur-sm">
        <p>Built with intention for a quieter life in the city.</p>
      </footer>
    </div>
  );
}
