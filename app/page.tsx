import { CTA } from "@/components/landing/CTA";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";

export default function HomePage() {
  return (
    <main className="relative overflow-hidden bg-background pt-16">
      <div className="absolute inset-x-0 top-0 h-[620px] bg-grid-tech opacity-30" />
      <Hero />
      <Features />
      <HowItWorks />
      <CTA />
      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-text">
        AuditAI © 2025 — ISO 42001 + EU AI Act
      </footer>
    </main>
  );
}
