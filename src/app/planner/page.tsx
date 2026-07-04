"use client";

import dynamic from "next/dynamic";
import { PlannerErrorBoundary } from "@/components/planner/PlannerErrorBoundary";

const PlannerView = dynamic(
  () => import("@/components/planner/PlannerView").then((mod) => mod.PlannerView),
  { ssr: false }
);

export default function PlannerPage() {
  return (
    <main className="h-[100dvh] w-full overflow-hidden">
      <PlannerErrorBoundary>
        <PlannerView />
      </PlannerErrorBoundary>
    </main>
  );
}
