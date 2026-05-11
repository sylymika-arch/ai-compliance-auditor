import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const systems = [
  { id: "sys-001", name: "Customer Support Copilot", framework: "ISO 42001", stage: "Assessment" },
  { id: "sys-002", name: "Fraud Triage Engine", framework: "EU AI Act", stage: "Evidence" },
  { id: "sys-003", name: "Resume Screening Agent", framework: "Dual mapping", stage: "Findings" },
];

export default function SystemsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI systems</h1>
          <p className="text-sm text-muted-text">Local-first inventory with browser storage only.</p>
        </div>
        <Button asChild>
          <Link href="/systems/new">Register system</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {systems.map((system) => (
          <Card key={system.id} className="bg-surface">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>{system.name}</CardTitle>
                <CardDescription>
                  {system.framework} · {system.stage}
                </CardDescription>
              </div>
              <Button variant="outline" asChild>
                <Link href={`/systems/${system.id}`}>Open workspace</Link>
              </Button>
            </CardHeader>
            <CardContent className="text-sm text-muted-text">
              Capture intended purpose, providers, datasets, oversight posture, and evidence links before starting the assessment flow.
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
