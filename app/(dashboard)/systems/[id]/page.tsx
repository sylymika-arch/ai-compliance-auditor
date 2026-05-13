"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  FileSearch,
  FileText,
  Lock,
  Shield,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AssessmentRecord, ASSESSMENTS_KEY } from "@/lib/storage/assessments";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";

const FINDINGS_KEY = "auditai_findings";
const EVIDENCE_KEY = "auditai_evidence";
const REPORTS_KEY = "auditai_reports";

type FindingRecord = { id: string; systemId: string };
type EvidenceRecord = { id: string; systemId: string };
type ReportRecord = { id: string; systemId: string; generated_at?: string };

const riskBadgeStyles = {
  unacceptable: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  limited: "border-warning/30 bg-warning/10 text-warning",
  minimal: "border-success/30 bg-success/10 text-success",
} as const;

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
        {label}
      </span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}

type AuditStepProps = {
  number: number;
  Icon: React.ElementType;
  title: string;
  completed: boolean;
  locked: boolean;
  completedText: string;
  pendingText: string;
  actionHref: string;
  actionLabel: string;
};

function AuditStep({
  number,
  Icon,
  title,
  completed,
  locked,
  completedText,
  pendingText,
  actionHref,
  actionLabel,
}: AuditStepProps) {
  return (
    <div
      className={`flex items-start gap-3 ${locked ? "cursor-not-allowed opacity-40" : ""}`}
    >
      <div className="mt-0.5 shrink-0">
        {completed ? (
          <CheckCircle2 className="h-4 w-4 text-success" />
        ) : locked ? (
          <Lock className="h-4 w-4 text-muted-text" />
        ) : (
          <Circle className="h-4 w-4 text-muted-text" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-primary">{number}.</span>
          <Icon className="h-3.5 w-3.5 text-muted-text" />
          <span className="text-sm font-medium text-foreground">{title}</span>
        </div>
        <p
          className={`text-xs ${completed ? "text-success" : "text-muted-text"}`}
        >
          {completed ? completedText : pendingText}
        </p>
        {!completed && !locked && (
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" asChild>
            <Link href={actionHref}>{actionLabel}</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

export default function SystemDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [system, setSystem] = useState<AISystem | null>(null);
  const [assessment, setAssessment] = useState<AssessmentRecord | null>(null);
  const [findings, setFindings] = useState<FindingRecord[]>([]);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>([]);
  const [report, setReport] = useState<ReportRecord | null>(null);

  useEffect(() => {
    const systems = JSON.parse(
      window.localStorage.getItem(SYSTEMS_KEY) ?? "[]",
    ) as AISystem[];
    const assessments = JSON.parse(
      window.localStorage.getItem(ASSESSMENTS_KEY) ?? "[]",
    ) as AssessmentRecord[];
    const allFindings = JSON.parse(
      window.localStorage.getItem(FINDINGS_KEY) ?? "[]",
    ) as FindingRecord[];
    const allEvidence = JSON.parse(
      window.localStorage.getItem(EVIDENCE_KEY) ?? "[]",
    ) as EvidenceRecord[];
    const allReports = JSON.parse(
      window.localStorage.getItem(REPORTS_KEY) ?? "[]",
    ) as ReportRecord[];

    setSystem(systems.find((item) => item.id === params.id) ?? null);
    setAssessment(
      assessments
        .filter((item) => item.system_id === params.id)
        .sort(
          (left, right) =>
            new Date(right.assessed_at).getTime() -
            new Date(left.assessed_at).getTime(),
        )[0] ?? null,
    );
    setFindings(allFindings.filter((f) => f.systemId === params.id));
    setEvidence(allEvidence.filter((e) => e.systemId === params.id));
    setReport(
      allReports
        .filter((r) => r.systemId === params.id)
        .sort((a, b) => {
          if (!a.generated_at) return 1;
          if (!b.generated_at) return -1;
          return (
            new Date(b.generated_at).getTime() -
            new Date(a.generated_at).getTime()
          );
        })[0] ?? null,
    );
  }, [params.id]);

  const hasAssessment = assessment !== null;
  const hasFindings = findings.length > 0;
  const hasEvidence = evidence.length > 0;
  const hasReport = report !== null;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          System workspace
        </p>
        <h1 className="mt-2 text-2xl font-semibold">
          {system?.name ?? params.id}
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="bg-surface">
          <CardHeader className="flex-row items-start justify-between space-y-0 gap-2">
            <div className="space-y-1.5">
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                Owners, purpose, model lineage, deployment details.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/systems/${params.id}/edit`}>Edit</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-text">
            <p>
              <span className="text-foreground">Purpose:</span>{" "}
              {system?.purpose ?? "—"}
            </p>
            <p>
              <span className="text-foreground">Department:</span>{" "}
              {system?.department ?? "—"}
            </p>
            <p>
              <span className="text-foreground">Vendor:</span>{" "}
              {system?.vendor ?? "—"}
            </p>
            <p>
              <span className="text-foreground">Data types:</span>{" "}
              {system?.data_types ?? "—"}
            </p>
            <p>
              <span className="text-foreground">Deployment:</span>{" "}
              {system?.deployment_context ?? "—"}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-foreground">Third party:</span>
              {system ? (
                <Badge
                  className={
                    system.is_third_party
                      ? "border-warning/30 bg-warning/10 text-warning"
                      : "border-success/30 bg-success/10 text-success"
                  }
                >
                  {system.is_third_party ? "Yes" : "No"}
                </Badge>
              ) : (
                <span>—</span>
              )}
            </div>
            <p>
              <span className="text-foreground">Created:</span>{" "}
              {formatDate(system?.created_at)}
            </p>
          </CardContent>
        </Card>

        {/* Risk Assessment card */}
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
            <CardDescription>
              Current AI-assisted risk classification for this system.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-text">
            {assessment ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className={riskBadgeStyles[assessment.risk_tier]}>
                    {assessment.risk_tier} risk
                  </Badge>
                  <span className="text-lg font-semibold text-foreground">
                    {assessment.risk_score} / 100
                  </span>
                </div>
                <p>
                  Assessed at:{" "}
                  {new Date(assessment.assessed_at).toLocaleString()}
                </p>
                <Button variant="outline" asChild>
                  <Link href={`/systems/${params.id}/assess`}>
                    Re-run Assessment
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p>No assessment has been saved for this system yet.</p>
                <Button asChild>
                  <Link href={`/systems/${params.id}/assess`}>
                    Run Assessment
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Audit Progress card */}
        <Card className="bg-surface">
          <CardHeader>
            <CardTitle>Audit Progress</CardTitle>
            <CardDescription>
              Step-by-step compliance workflow for this system.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <AuditStep
              number={1}
              Icon={Shield}
              title="Risk Assessment"
              completed={hasAssessment}
              locked={false}
              completedText={
                assessment
                  ? `${assessment.risk_tier} risk · ${assessment.risk_score}/100`
                  : ""
              }
              pendingText="Not started"
              actionHref={`/systems/${params.id}/assess`}
              actionLabel="Run Assessment"
            />
            <AuditStep
              number={2}
              Icon={FileSearch}
              title="Compliance Mapping"
              completed={hasFindings}
              locked={!hasAssessment}
              completedText={`${findings.length} controls mapped`}
              pendingText="Awaiting assessment"
              actionHref={`/systems/${params.id}/mapping`}
              actionLabel="Start Mapping"
            />
            <AuditStep
              number={3}
              Icon={Upload}
              title="Evidence Collection"
              completed={hasEvidence}
              locked={!hasFindings}
              completedText={`${evidence.length} files uploaded`}
              pendingText="No evidence yet"
              actionHref={`/systems/${params.id}/evidence`}
              actionLabel="Add Evidence"
            />
            <AuditStep
              number={4}
              Icon={FileText}
              title="Audit Report"
              completed={hasReport}
              locked={!hasEvidence}
              completedText={
                report?.generated_at
                  ? `Generated ${formatDate(report.generated_at)}`
                  : "Generated"
              }
              pendingText="Not generated"
              actionHref={`/systems/${params.id}/report`}
              actionLabel="Generate Report"
            />
          </CardContent>
        </Card>
      </div>

      {/* Full-width System Details card */}
      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>System Details</CardTitle>
          <CardDescription>
            Full system record as registered in the inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <DetailField label="System ID" value={system?.id ?? "—"} />
            <DetailField label="Created at" value={formatDate(system?.created_at)} />
            <div className="sm:col-span-2">
              <DetailField label="Purpose" value={system?.purpose ?? "—"} />
            </div>
            <DetailField label="Data types" value={system?.data_types ?? "—"} />
            <DetailField
              label="Deployment context"
              value={system?.deployment_context ?? "—"}
            />
            <DetailField label="Vendor" value={system?.vendor ?? "—"} />
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
                Third party
              </span>
              {system ? (
                <Badge
                  className={
                    system.is_third_party
                      ? "w-fit border-warning/30 bg-warning/10 text-warning"
                      : "w-fit border-success/30 bg-success/10 text-success"
                  }
                >
                  {system.is_third_party ? "Yes" : "No"}
                </Badge>
              ) : (
                <span className="text-sm text-foreground">—</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
