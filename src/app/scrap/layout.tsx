import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scrap Page — Component Playground",
  description: "Trial components and UI elements built via /impeccable craft",
};

export default function ScrapLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
