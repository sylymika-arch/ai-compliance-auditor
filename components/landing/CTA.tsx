import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface p-12 text-center">
        <Badge className="bg-primary-glow text-primary">100% Browser-based</Badge>
        <h2 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Ready to audit your AI systems?
        </h2>
        <p className="mt-4 text-muted-text">No server storage. Your data stays in your browser.</p>
        <div className="mt-8">
          <Button size="lg" asChild>
            <Link href="/dashboard">Start Free Audit</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
