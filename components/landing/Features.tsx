import { AlertTriangle, FileCheck, FileText, GitBranch, Shield } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Shield,
    title: "AI System Inventory",
    description: "Register every AI use case with ownership, purpose, model lineage, and deployment context.",
  },
  {
    icon: AlertTriangle,
    title: "Risk Assessment",
    description: "Use Groq and Llama 3.1 70B prompts to accelerate structured risk classification and rationale.",
  },
  {
    icon: GitBranch,
    title: "Compliance Mapping",
    description: "Map evidence and system facts to ISO 42001 clauses and EU AI Act obligations in one flow.",
  },
  {
    icon: FileCheck,
    title: "Evidence Collection",
    description: "Keep policy references, screenshots, approvals, and process records tied to each control.",
  },
  {
    icon: FileText,
    title: "Audit Report Generation",
    description: "Produce management-ready summaries with findings, coverage, and remediation priorities.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-24">
      <div className="max-w-2xl space-y-4">
        <p className="font-mono text-xs tracking-[0.3em] text-primary">CAPABILITIES</p>
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Everything you need for AI compliance
        </h2>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card key={feature.title} className="rounded-xl border border-border bg-surface">
              <CardHeader className="space-y-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/20 bg-primary-glow">
                  <Icon className="h-5 w-5 text-primary" />
                </span>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-7 text-muted-text">
                {feature.description}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
