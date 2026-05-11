import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-24">
      <div className="relative max-w-3xl">
        <div className="absolute -left-8 top-10 h-56 w-56 rounded-full bg-primary-glow blur-3xl" />
        <Badge className="relative border border-primary/40 bg-primary-glow px-3 py-1 text-xs text-primary">
          ISO 42001 + EU AI Act
        </Badge>
        <h1 className="relative mt-6 text-balance text-5xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
          AI Compliance Auditing, Simplified
        </h1>
        <p className="relative mt-6 max-w-xl text-lg leading-8 text-muted-text">
          Inventory your AI systems, assess risks, map controls, collect evidence and generate audit reports — all in one tool.
        </p>
        <div className="relative mt-10 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/dashboard">Start Your First Audit</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#how-it-works">See How It Works</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
