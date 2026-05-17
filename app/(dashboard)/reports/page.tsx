"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getReports, ReportRecord } from "@/lib/storage/reports";

const riskBadgeStyles: Record<string, string> = {
  unacceptable: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  limited: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
  minimal: "border-success/30 bg-success/10 text-success",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportRecord[]>([]);

  useEffect(() => {
    setReports(getReports());
  }, []);

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
        <FileText className="mb-4 h-10 w-10 text-muted-text" />
        <h2 className="mb-1 text-lg font-medium">No reports generated yet</h2>
        <p className="mb-6 max-w-sm text-sm text-muted-text">
          Complete an audit flow to generate your first report.
        </p>
        <Button asChild>
          <Link href="/systems">Go to Systems</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="mt-1 text-sm text-muted-text">
          Generated audit reports across all AI systems.
        </p>
      </div>

      <div className="space-y-4">
        {reports.map((report) => (
          <Card key={report.id} className="bg-surface">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-4">
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-widest text-primary">
                  {report.id.slice(0, 8).toUpperCase()}
                </p>
                <CardTitle className="mt-1">{report.system_name}</CardTitle>
                <CardDescription className="mt-0.5">
                  Generated {formatDate(report.generated_at)}
                </CardDescription>
              </div>
              <Badge
                className={
                  riskBadgeStyles[report.stats.risk_tier] ??
                  "border-border bg-surface text-muted-text"
                }
              >
                {report.stats.risk_tier} risk
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-6 text-sm">
                <span>
                  <span className="text-muted-text">Score:</span>{" "}
                  {report.stats.risk_score}/100
                </span>
                <span>
                  <span className="text-muted-text">Controls:</span>{" "}
                  {report.stats.total_controls}
                </span>
                <span>
                  <span className="text-muted-text">Gaps:</span>{" "}
                  {report.stats.non_compliant + report.stats.partial}
                </span>
                <span>
                  <span className="text-muted-text">Evidence:</span>{" "}
                  {report.stats.evidence_count}
                </span>
              </div>

              <p className="line-clamp-2 text-sm text-muted-text">
                {report.executive_summary}
              </p>

              <div className="flex gap-3 pt-1">
                <Button size="sm" asChild>
                  <Link href={`/systems/${report.system_id}/report`}>
                    View Full Report
                  </Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/systems/${report.system_id}`}>
                    Open Workspace
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
