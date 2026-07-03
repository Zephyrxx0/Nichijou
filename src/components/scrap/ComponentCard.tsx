import type { ScrapEntry } from "./ScrapRegistry";
import { cn } from "@/lib/utils";

const widthClasses: Record<NonNullable<ScrapEntry["width"]>, string> = {
  sm: "col-span-1",
  md: "col-span-1 sm:col-span-2",
  lg: "col-span-1 sm:col-span-2 lg:col-span-3",
  full: "col-span-full",
};

export function ComponentCard({ name, description, Component, width = "sm" }: ScrapEntry) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-lg border bg-card p-6", widthClasses[width])}>
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-foreground">{name}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-md border border-dashed bg-muted/50 p-6">
        <Component />
      </div>
    </div>
  );
}
