"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const SYSTEMS_KEY = "auditai_systems";
const ASSESSMENTS_KEY = "auditai_assessments";
const FINDINGS_KEY = "auditai_findings";
const EVIDENCE_KEY = "auditai_evidence";
const REPORTS_KEY = "auditai_reports";

type SystemRow = { id: string; name: string; department: string };
type AssessmentRow = {
  system_id: string;
  risk_tier: "unacceptable" | "high" | "limited" | "minimal";
  risk_score: number;
  assessed_at: string;
};
type MappingRow = {
  system_id: string;
  findings: { status: "compliant" | "partial" | "non_compliant" | "not_applicable" }[];
};
type EvidenceRow = { id: string; system_id: string; finding_id: string | null };
type ReportRow = { id: string; system_id: string };

const riskBadgeStyles: Record<string, string> = {
  unacceptable: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  limited: "border-warning/30 bg-warning/10 text-warning",
  minimal: "border-success/30 bg-success/10 text-success",
};

function auditStepLabel(
  assessment: AssessmentRow | undefined,
  mapping: MappingRow | undefined,
  evidence: EvidenceRow[],
  report: ReportRow | undefined,
): { text: string; variant: "success" | "warning" | "danger" | "muted" } {
  if (report) return { text: "Report generated", variant: "success" };
  if (evidence.length > 0) return { text: "Evidence collected", variant: "success" };
  if (mapping) return { text: "Mapping complete — collect evidence", variant: "warning" };
  if (assessment) return { text: "Assessed — needs mapping", variant: "warning" };
  return { text: "Not started", variant: "muted" };
}

const variantClass: Record<string, string> = {
  success: "bg-success/10 text-success border-success/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
  muted: "bg-muted/10 text-muted-text border-border",
};

export default function DashboardPage() {
  const [systems, setSystems] = useState<SystemRow[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRow[]>([]);
  const [mappings, setMappings] = useState<MappingRow[]>([]);
  const [evidence, setEvidence] = useState<EvidenceRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);

  useEffect(() => {
    try { setSystems(JSON.parse(window.localStorage.getItem(SYSTEMS_KEY) ?? "[]")); } catch {}
    try { setAssessments(JSON.parse(window.localStorage.getItem(ASSESSMENTS_KEY) ?? "[]")); } catch {}
    try { setMappings(JSON.parse(window.localStorage.getItem(FINDINGS_KEY) ?? "[]")); } catch {}
    try { setEvidence(JSON.parse(window.localStorage.getItem(EVIDENCE_KEY) ?? "[]")); } catch {}
    try { setReports(JSON.parse(window.localStorage.getItem(REPORTS_KEY) ?? "[]")); } catch {}
  }, []);

  // ── Computed stats ────────────────────────────────────────────────

  // Latest assessment per system
  const latestAssessment = (systemId: string) =>
    assessments
      .filter((a) => a.system_id === systemId)
      .sort((a, b) => new Date(b.assessed_at).getTime() - new Date(a.assessed_at).getTime())[0];

  const allFindings = mappings.flatMap((m) => m.findings);
  const openFindings = allFindings.filter(
    (f) => f.status === "non_compliant" || f.status === "partial",
  ).length;
  const compliantFindings = allFindings.filter((f) => f.status === "compliant").length;
  const frameworkReadiness =
    allFindings.length > 0
      ? Math.round((compliantFindings / allFindings.length) * 100)
      : 0;

  const totalFindingsCount = allFindings.length;
  const coveredFindingIds = new Set(
    evidence.map((e) => e.finding_id).filter(Boolean),
  ).size;
  const evidenceCoverage =
    totalFindingsCount > 0
      ? Math.round((coveredFindingIds / totalFindingsCount) * 100)
      : 0;

  const systemsWithAssessment = new Set(assessments.map((a) => a.system_id)).size;

  const stats = [
    {
      label: "Registered systems",
      value: String(systems.length),
      hint: systems.length === 0 ? "None registered yet" : `${systemsWithAssessment} assessed`,
    },
    {
      label: "Open findings",
      value: String(openFindings),
      hint: mappings.length > 0 ? `Across ${mappings.length} mapped systems` : "No mappings yet",
    },
    {
      label: "Evidence coverage",
      value: `${evidenceCoverage}%`,
      hint: totalFindingsCount > 0
        ? `${coveredFindingIds} of ${totalFindingsCount} findings covered`
        : "No findings yet",
    },
    {
      label: "Framework readiness",
      value: `${frameworkReadiness}%`,
      hint: "ISO 42001 + EU AI Act",
    },
  ];

  // ── Next actions ──────────────────────────────────────────────────
  const nextActions: string[] = [];
  const unassessed = systems.filter((s) => !latestAssessment(s.id));
  const unmapped = systems.filter(
    (s) => latestAssessment(s.id) && !mappings.find((m) => m.system_id === s.id),
  );
  const noEvidence = systems.filter(
    (s) =>
      mappings.find((m) => m.system_id === s.id) &&
      !evidence.some((e) => e.system_id === s.id),
  );
  const noReport = systems.filter(
    (s) =>
      evidence.some((e) => e.system_id === s.id) &&
      !reports.find((r) => r.system_id === s.id),
  );

  if (unassessed.length > 0)
    nextActions.push(
      `Run risk assessment for ${unassessed.length === 1 ? `"${unassessed[0].name}"` : `${unassessed.length} systems`}.`,
    );
  if (unmapped.length > 0)
    nextActions.push(
      `Run compliance mapping for ${unmapped.length === 1 ? `"${unmapped[0].name}"` : `${unmapped.length} systems`}.`,
    );
  if (noEvidence.length > 0)
    nextActions.push(
      `Collect evidence for ${noEvidence.length === 1 ? `"${noEvidence[0].name}"` : `${noEvidence.length} systems`}.`,
    );
  if (noReport.length > 0)
    nextActions.push(
      `Generate audit report for ${noReport.length === 1 ? `"${noReport[0].name}"` : `${noReport.length} systems`}.`,
    );
  if (nextActions.length === 0 && systems.length === 0)
    nextActions.push("Register your first AI system to start an audit.");
  if (nextActions.length === 0 && systems.length > 0)
    nextActions.push("All systems have completed the audit flow. Review generated reports.");

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <Badge className="bg-primary-glow text-primary">CONTROL CENTER</Badge>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              AI compliance operations
            </h1>
            <p className="max-w-2xl text-sm text-muted-text">
              Track your system inventory, review risk signals, and keep
              evidence ready for the next audit cycle.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Active audit stream */}
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Active audit stream</CardTitle>
            <CardDescription>
              Current audit progress across all registered AI systems.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {systems.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-text">
                No systems registered yet.{" "}
                <Link href="/systems/new" className="text-primary underline">
                  Register one
                </Link>
                .
              </div>
            ) : (
              systems.map((system) => {
                const assessment = latestAssessment(system.id);
                const mapping = mappings.find((m) => m.system_id === system.id);
                const sysEvidence = evidence.filter((e) => e.system_id === system.id);
                const report = reports.find((r) => r.system_id === system.id);
                const step = auditStepLabel(assessment, mapping, sysEvidence, report);

                return (
                  <div
                    key={system.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {system.name}
                      </p>
                      <p className="text-sm text-muted-text">{step.text}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {assessment && (
                        <Badge className={riskBadgeStyles[assessment.risk_tier]}>
                          {assessment.risk_tier}
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm" asChild className="h-7 px-2 text-xs">
                        <Link href={`/systems/${system.id}`}>Open</Link>
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Next actions */}
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Next actions</CardTitle>
            <CardDescription>
              Recommended tasks based on your current audit state.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {nextActions.slice(0, 4).map((task, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-background/60 px-4 py-3"
              >
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
                  Step 0{index + 1}
                </p>
                <p className="mt-2 text-sm text-muted-text">{task}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
