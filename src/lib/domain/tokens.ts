import type { Domain } from "@/components/daily/types";

export const domainColors: Record<Domain | string, string> = {
  transit: "var(--domain-transit)",
  environment: "var(--domain-environment)",
  healthcare: "var(--domain-healthcare)",
  community: "var(--domain-community)",
  reports: "var(--domain-reports)",
  general: "var(--muted)",
};

export const domainLabels: Record<Domain | string, string> = {
  transit: "Transit",
  environment: "Environment",
  healthcare: "Healthcare",
  community: "Community",
  reports: "Reports",
  general: "General",
};
