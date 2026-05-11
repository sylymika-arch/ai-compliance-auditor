import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const stats = [
  { label: "Registered systems", value: "12", hint: "3 added this week" },
  { label: "Open findings", value: "28", hint: "7 high priority" },
  { label: "Evidence coverage", value: "81%", hint: "Across all controls" },
  { label: "Framework readiness", value: "74%", hint: "ISO 42001 + EU AI Act" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <Badge className="bg-primary-glow text-primary">CONTROL CENTER</Badge>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">AI compliance operations</h1>
            <p className="max-w-2xl text-sm text-muted-text">
              Track your system inventory, review risk signals, and keep evidence ready for the next audit cycle.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Active audit stream</CardTitle>
            <CardDescription>
              Priority work across system documentation, evidence, and control mapping.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              ["Customer Support Copilot", "Needs human oversight evidence", "warning"],
              ["Fraud Triage Engine", "ISO 42001 governance mapping complete", "success"],
              ["Resume Screening Agent", "High-risk classification under review", "danger"],
            ].map(([name, detail, status]) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-foreground">{name}</p>
                  <p className="text-sm text-muted-text">{detail}</p>
                </div>
                <Badge
                  className={
                    status === "success"
                      ? "bg-success/10 text-success"
                      : status === "warning"
                        ? "bg-warning/10 text-warning"
                        : "bg-danger/10 text-danger"
                  }
                >
                  {status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Next actions</CardTitle>
            <CardDescription>Recommended tasks for the current assessment sprint.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              "Document intended purpose and model lineage for all production systems.",
              "Collect oversight and escalation policies for high-impact use cases.",
              "Generate draft evidence requests for vendors supplying foundation models.",
            ].map((task, index) => (
              <div key={task} className="rounded-xl border border-border bg-background/60 px-4 py-3">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">Step 0{index + 1}</p>
                <p className="mt-2 text-sm text-muted-text">{task}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
