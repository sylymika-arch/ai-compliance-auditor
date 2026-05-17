"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FileText,
  Loader2,
  Printer,
  RefreshCw,
  Shield,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { generateReport, AuditReport } from "@/lib/actions/report";
import { AssessmentRecord, ASSESSMENTS_KEY } from "@/lib/storage/assessments";
import { getEvidence, EvidenceItem } from "@/lib/storage/evidence";
import { Organization, ORGANIZATION_STORAGE_KEY } from "@/lib/storage/organization";
import { getReportBySystemId, saveReport } from "@/lib/storage/reports";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";
import { MappingResult } from "@/lib/actions/mappings";

const FINDINGS_KEY = "auditai_findings";
type SavedMapping = MappingResult & { system_id: string };

const riskTierTextColor: Record<string, string> = {
  unacceptable: "text-red-700",
  high: "text-orange-700",
  limited: "text-yellow-700",
  minimal: "text-green-700",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDatetime(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const reportSections: { key: keyof AuditReport; label: string; num: string }[] = [
  { key: "executive_summary", label: "Executive Summary", num: "01" },
  { key: "system_overview", label: "System Overview", num: "02" },
  { key: "risk_assessment_section", label: "Risk Assessment", num: "03" },
  { key: "compliance_gap_analysis", label: "Compliance Gap Analysis", num: "04" },
  { key: "evidence_summary", label: "Evidence Summary", num: "05" },
  { key: "recommendations", label: "Recommendations", num: "06" },
  { key: "conclusion", label: "Conclusion", num: "07" },
];

export default function ReportPage({ params }: { params: { id: string } }) {
  const [system, setSystem] = useState<AISystem | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [assessment, setAssessment] = useState<AssessmentRecord | null>(null);
  const [mapping, setMapping] = useState<SavedMapping | null>(null);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const systems = JSON.parse(
      window.localStorage.getItem(SYSTEMS_KEY) ?? "[]",
    ) as AISystem[];
    setSystem(systems.find((s) => s.id === params.id) ?? null);

    try {
      const raw = window.localStorage.getItem(ORGANIZATION_STORAGE_KEY);
      setOrganization(raw ? (JSON.parse(raw) as Organization) : null);
    } catch {
      setOrganization(null);
    }

    const assessments = JSON.parse(
      window.localStorage.getItem(ASSESSMENTS_KEY) ?? "[]",
    ) as AssessmentRecord[];
    const latest =
      assessments
        .filter((a) => a.system_id === params.id)
        .sort(
          (a, b) =>
            new Date(b.assessed_at).getTime() - new Date(a.assessed_at).getTime(),
        )[0] ?? null;
    setAssessment(latest);

    const allMappings = JSON.parse(
      window.localStorage.getItem(FINDINGS_KEY) ?? "[]",
    ) as SavedMapping[];
    setMapping(allMappings.find((m) => m.system_id === params.id) ?? null);

    setEvidence(getEvidence(params.id));
    setReport(getReportBySystemId(params.id));
  }, [params.id]);

  async function handleGenerate() {
    if (!system || !organization || !assessment || !mapping) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateReport(
        system,
        organization,
        assessment,
        mapping,
        evidence,
      );
      saveReport(result);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  if (!system) return null;

  if (!assessment) {
    return (
      <div className="space-y-6">
        <PageHeader system={system} />
        <GuardCard
          message="Run a risk assessment first before generating the audit report."
          actionLabel="Go to Assessments"
          actionHref="/assessments"
        />
      </div>
    );
  }

  if (!mapping) {
    return (
      <div className="space-y-6">
        <PageHeader system={system} />
        <GuardCard
          message="Run compliance mapping first before generating the audit report."
          actionLabel="Go to Compliance Mapping"
          actionHref={`/systems/${params.id}/mapping`}
        />
      </div>
    );
  }

  const findings = mapping.findings ?? [];
  const totalControls = findings.length;
  const nonCompliant = findings.filter((f) => f.status === "non_compliant").length;

  // ── Generate card (dark theme) ────────────────────────────────────
  if (!report) {
    return (
      <div className="space-y-6">
        <PageHeader system={system} />
        <Card className="bg-surface">
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <CardTitle>Generate Audit Report</CardTitle>
                <CardDescription>
                  AI will analyze all findings and evidence to produce a formal
                  compliance report.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2 rounded-xl border border-border bg-background p-4">
              <PreflightItem
                icon={Shield}
                label="Risk Assessment"
                value={`${assessment.risk_tier} risk · ${assessment.risk_score}/100`}
              />
              <PreflightItem
                icon={BarChart3}
                label="Compliance Mapping"
                value={`${totalControls} controls · ${nonCompliant} gaps`}
              />
              <PreflightItem
                icon={FileText}
                label="Evidence"
                value={`${evidence.length} items collected`}
              />
            </div>

            {loading ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm font-medium text-foreground">
                  Generating report...
                </p>
                <p className="text-xs text-muted-text">
                  This may take 20–30 seconds
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {error && <p className="text-sm text-danger">{error}</p>}
                <div className="flex gap-3">
                  <Button onClick={handleGenerate} disabled={loading}>
                    Generate Report
                  </Button>
                  {error && (
                    <Button variant="outline" onClick={handleGenerate} disabled={loading}>
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Report view (white paper) ─────────────────────────────────────
  const tierColor = riskTierTextColor[report.stats.risk_tier] ?? "text-zinc-900";

  return (
    <div>
      <style>{`
        @media print {
          body { background: white !important; }
          aside, nav, header, .no-print { display: none !important; }
          .print-paper { box-shadow: none !important; border-radius: 0 !important; }
          @page { margin: 0; }
        }
      `}</style>

      {/* Action buttons — outside paper */}
      <div className="no-print mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Audit Report</h1>
          <p className="text-sm text-muted-text">{system.name}</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            disabled={loading}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {loading ? "Generating..." : "Re-generate"}
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Export PDF
          </Button>
        </div>
      </div>

      {/* Paper container */}
      <div className="mx-auto max-w-4xl">
        <div className="print-paper overflow-hidden rounded-lg bg-white text-zinc-900 shadow-2xl shadow-black/50">

          {/* Document header */}
          <div className="border-b-4 border-zinc-900 px-12 py-8">
            <div className="flex items-start justify-between gap-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  AI Compliance Audit Report
                </p>
                <h1 className="mt-2 text-3xl font-bold text-zinc-900">
                  {system.name}
                </h1>
                <p className="mt-1 text-zinc-600">
                  {organization?.name} · {organization?.industry}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-zinc-500">Report ID</p>
                <p className="font-mono text-sm text-zinc-700">
                  {report.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="mt-2 text-xs text-zinc-500">Generated</p>
                <p className="text-sm text-zinc-700">
                  {formatDate(report.generated_at)}
                </p>
                <p className="mt-2 text-xs text-zinc-500">Audited by</p>
                <p className="text-sm text-zinc-700">AuditAI System</p>
              </div>
            </div>

            {/* Stats strip */}
            <div className="mt-6 flex flex-wrap gap-8 border-t border-zinc-200 pt-4">
              <StatStrip
                label="Risk Tier"
                value={report.stats.risk_tier.toUpperCase()}
                valueClass={tierColor}
              />
              <StatStrip
                label="Risk Score"
                value={`${report.stats.risk_score}/100`}
              />
              <StatStrip
                label="Total Controls"
                value={String(report.stats.total_controls)}
              />
              <StatStrip
                label="Gaps Found"
                value={String(report.stats.non_compliant + report.stats.partial)}
              />
              <StatStrip
                label="Evidence Items"
                value={String(report.stats.evidence_count)}
              />
            </div>
          </div>

          {/* Report sections */}
          {reportSections.map(({ key, label, num }) => {
            const content = report[key];
            if (!content || typeof content !== "string") return null;
            return (
              <div
                key={key}
                className="border-b border-zinc-100 px-12 py-8"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-400">
                    {num} — {label}
                  </span>
                  <div className="flex-1 border-t border-zinc-200" />
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
                  {content}
                </p>
              </div>
            );
          })}

          {/* Document footer */}
          <div className="border-t border-zinc-200 bg-zinc-50 px-12 py-6">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                Generated by AuditAI · ISO 42001 + EU AI Act Compliance Platform
              </span>
              <span className="font-semibold uppercase tracking-widest">
                Confidential
              </span>
              <span>
                {organization?.name} · {formatDatetime(report.generated_at)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatStrip({
  label,
  value,
  valueClass = "text-zinc-900",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
        {label}
      </p>
      <p className={`text-lg font-bold ${valueClass}`}>{value}</p>
    </div>
  );
}

function PageHeader({ system }: { system: AISystem }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
        System workspace
      </p>
      <h1 className="mt-2 text-2xl font-semibold">{system.name}</h1>
      <p className="mt-1 text-sm text-muted-text">
        Audit Report · ISO 42001 + EU AI Act
      </p>
    </div>
  );
}

function PreflightItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
      <Icon className="h-4 w-4 shrink-0 text-muted-text" />
      <span className="text-muted-text">{label}:</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}

function GuardCard({
  message,
  actionLabel,
  actionHref,
}: {
  message: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <Card className="bg-surface">
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <AlertTriangle className="h-10 w-10 text-warning" />
        <p className="text-sm text-muted-text">{message}</p>
        <Button asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
