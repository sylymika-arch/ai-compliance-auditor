"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, CheckCircle2, ChevronRight, Circle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MappingResult } from "@/lib/actions/mappings";
import { AssessmentRecord, ASSESSMENTS_KEY } from "@/lib/storage/assessments";
import { EvidenceItem, EVIDENCE_KEY } from "@/lib/storage/evidence";
import { ReportRecord, REPORTS_KEY } from "@/lib/storage/reports";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";

const FINDINGS_KEY = "auditai_findings";

const tierStyles: Record<string, string> = {
  unacceptable: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  limited: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  minimal: "border-success/30 bg-success/10 text-success",
};

export default function SystemsPage() {
  const [systems, setSystems] = useState<AISystem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [findings, setFindings] = useState<MappingResult[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);

  useEffect(() => {
    try { setSystems(JSON.parse(localStorage.getItem(SYSTEMS_KEY) ?? "[]")); } catch {}
    try { setAssessments(JSON.parse(localStorage.getItem(ASSESSMENTS_KEY) ?? "[]")); } catch {}
    try { setFindings(JSON.parse(localStorage.getItem(FINDINGS_KEY) ?? "[]")); } catch {}
    try { setEvidence(JSON.parse(localStorage.getItem(EVIDENCE_KEY) ?? "[]")); } catch {}
    try { setReports(JSON.parse(localStorage.getItem(REPORTS_KEY) ?? "[]")); } catch {}
  }, []);

  function getLatestAssessment(systemId: string): AssessmentRecord | null {
    return assessments
      .filter((a) => a.system_id === systemId)
      .sort((a, b) => new Date(b.assessed_at).getTime() - new Date(a.assessed_at).getTime())[0] ?? null;
  }

  function getMapping(systemId: string): MappingResult | null {
    return findings.find((f) => f.system_id === systemId) ?? null;
  }

  function getEvidenceCount(systemId: string): number {
    return evidence.filter((e) => e.system_id === systemId).length;
  }

  function getReport(systemId: string): ReportRecord | null {
    return reports.find((r) => r.system_id === systemId) ?? null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI systems</h1>
          <p className="text-sm text-muted-text">
            Local-first inventory with browser storage only.
          </p>
        </div>
        <Button asChild>
          <Link href="/systems/new">Register system</Link>
        </Button>
      </div>

      {systems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
          <Bot className="mb-4 h-10 w-10 text-muted-text" />
          <h2 className="mb-1 text-lg font-medium">No AI systems yet</h2>
          <p className="mb-6 max-w-sm text-sm text-muted-text">
            Register your first AI system to start the compliance audit process.
          </p>
          <Button asChild>
            <Link href="/systems/new">Register your first system</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {systems.map((system) => (
            <Card
              key={system.id}
              className="bg-surface cursor-pointer transition-colors hover:border-primary/30"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-lg">{system.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {system.department} · {system.vendor}
                    </CardDescription>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/systems/${system.id}`}>
                      Open <ChevronRight className="ml-1 h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="line-clamp-1 text-sm text-muted-text">{system.purpose}</p>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {/* Step 1 — Risk Assessment */}
                  {(() => {
                    const assessment = getLatestAssessment(system.id);
                    return (
                      <Link href={`/systems/${system.id}/assess`} className="group">
                        <div
                          className={`rounded-lg border p-3 transition hover:border-primary/50 ${
                            assessment
                              ? "border-success/30 bg-success/5"
                              : "border-border bg-background"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-text">01</span>
                            {assessment
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              : <Circle className="h-3.5 w-3.5 text-muted-text" />
                            }
                          </div>
                          <p className="text-xs font-medium text-foreground">Risk Assessment</p>
                          {assessment ? (
                            <div className="mt-1 flex items-center gap-1">
                              <Badge className={`px-1.5 py-0 text-xs ${tierStyles[assessment.risk_tier]}`}>
                                {assessment.risk_tier}
                              </Badge>
                              <span className="text-xs text-muted-text">
                                {assessment.risk_score}/100
                              </span>
                            </div>
                          ) : (
                            <p className="mt-1 text-xs text-muted-text">Not started</p>
                          )}
                        </div>
                      </Link>
                    );
                  })()}

                  {/* Step 2 — Compliance Mapping */}
                  {(() => {
                    const assessment = getLatestAssessment(system.id);
                    const mapping = getMapping(system.id);
                    const locked = !assessment;
                    const gapCount = mapping?.findings?.filter(
                      (f) => f.status === "non_compliant" || f.status === "partial",
                    ).length ?? 0;
                    return (
                      <Link
                        href={locked ? "#" : `/systems/${system.id}/mapping`}
                        className={locked ? "pointer-events-none" : "group"}
                      >
                        <div
                          className={`rounded-lg border p-3 transition ${
                            mapping
                              ? "border-success/30 bg-success/5"
                              : locked
                              ? "border-border bg-background opacity-40"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-text">02</span>
                            {mapping
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              : <Circle className="h-3.5 w-3.5 text-muted-text" />
                            }
                          </div>
                          <p className="text-xs font-medium text-foreground">Compliance Mapping</p>
                          <p className="mt-1 text-xs text-muted-text">
                            {mapping
                              ? `${gapCount} gaps`
                              : locked
                              ? "Locked"
                              : "Not started"}
                          </p>
                        </div>
                      </Link>
                    );
                  })()}

                  {/* Step 3 — Evidence */}
                  {(() => {
                    const mapping = getMapping(system.id);
                    const evidenceCount = getEvidenceCount(system.id);
                    const locked = !mapping;
                    return (
                      <Link
                        href={locked ? "#" : `/systems/${system.id}/evidence`}
                        className={locked ? "pointer-events-none" : "group"}
                      >
                        <div
                          className={`rounded-lg border p-3 transition ${
                            evidenceCount > 0
                              ? "border-success/30 bg-success/5"
                              : locked
                              ? "border-border bg-background opacity-40"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-text">03</span>
                            {evidenceCount > 0
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              : <Circle className="h-3.5 w-3.5 text-muted-text" />
                            }
                          </div>
                          <p className="text-xs font-medium text-foreground">Evidence</p>
                          <p className="mt-1 text-xs text-muted-text">
                            {evidenceCount > 0
                              ? `${evidenceCount} items`
                              : locked
                              ? "Locked"
                              : "Not started"}
                          </p>
                        </div>
                      </Link>
                    );
                  })()}

                  {/* Step 4 — Audit Report */}
                  {(() => {
                    const mapping = getMapping(system.id);
                    const report = getReport(system.id);
                    const locked = !mapping;
                    return (
                      <Link
                        href={locked ? "#" : `/systems/${system.id}/report`}
                        className={locked ? "pointer-events-none" : "group"}
                      >
                        <div
                          className={`rounded-lg border p-3 transition ${
                            report
                              ? "border-success/30 bg-success/5"
                              : locked
                              ? "border-border bg-background opacity-40"
                              : "border-border bg-background hover:border-primary/50"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-mono text-xs text-muted-text">04</span>
                            {report
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              : <Circle className="h-3.5 w-3.5 text-muted-text" />
                            }
                          </div>
                          <p className="text-xs font-medium text-foreground">Audit Report</p>
                          <p className="mt-1 text-xs text-muted-text">
                            {report ? "Generated" : locked ? "Locked" : "Not started"}
                          </p>
                        </div>
                      </Link>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
