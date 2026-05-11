import { Bell, Search } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-16 z-30 border-b border-border bg-background/75 px-6 py-4 backdrop-blur lg:px-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
            Audit workspace
          </p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">
            Browser-resident compliance operations
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-muted-text">
            <Search className="h-4 w-4" />
            Search systems, controls, evidence
          </div>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-text transition hover:text-foreground"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
