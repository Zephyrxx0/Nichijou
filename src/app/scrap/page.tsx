import { ScrapGrid } from "@/components/scrap/ScrapGrid";

export default function ScrapPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Scrap Page</h1>
        <p className="text-sm text-muted-foreground">
          Component playground for trial UI elements built via <code className="rounded bg-muted px-1.5 py-0.5 text-xs">/impeccable craft</code>.
        </p>
      </header>
      <ScrapGrid />
    </div>
  );
}
