"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronRight,
  GitBranch,
  Loader2,
  RefreshCw,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  mapControls,
  ComplianceFinding,
  MappingResult,
} from "@/lib/actions/mappings";
import { AssessmentRecord, ASSESSMENTS_KEY } from "@/lib/storage/assessments";
import {
  Organization,
  ORGANIZATION_STORAGE_KEY,
} from "@/lib/storage/organization";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";

export const FINDINGS_KEY = "auditai_findings";

const riskBadgeStyles = {
  unacceptable: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  limited: "border-warning/30 bg-warning/10 text-warning",
  minimal: "border-success/30 bg-success/10 text-success",
} as const;

const statusStyles: Record<ComplianceFinding["status"], string> = {
  compliant: "border-success/30 bg-success/10 text-success",
  partial: "border-warning/30 bg-warning/10 text-warning",
  non_compliant: "border-danger/30 bg-danger/10 text-danger",
  not_applicable: "border-border bg-muted/10 text-muted-text",
};

const statusLabels: Record<ComplianceFinding["status"], string> = {
  compliant: "Compliant",
  partial: "Partial",
  non_compliant: "Non-compliant",
  not_applicable: "N/A",
};

const priorityStyles: Record<ComplianceFinding["priority"], string> = {
  critical: "text-danger",
  high: "text-warning",
  medium: "text-primary",
  low: "text-muted-text",
};

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type SavedMapping = MappingResult & { system_id: string };

function PageHeader({ system }: { system: AISystem }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
        System workspace
      </p>
      <h1 className="mt-2 text-2xl font-semibold">{system.name}</h1>
      <p className="mt-1 text-sm text-muted-text">
        Compliance mapping · ISO 42001 + EU AI Act
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Card className="bg-surface">
      <CardContent className="pt-6">
        <p className="font-mono text-xs uppercase text-muted-text">{label}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function FindingsList({ findings }: { findings: ComplianceFinding[] }) {
  if (findings.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-text">
        No findings for this framework.
      </p>
    );
  }

  return (
    <div className="mt-2 space-y-3">
      {findings.map((finding) => (
        <div
          key={finding.control_id}
          className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface p-4"
        >
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs text-primary">
              {finding.control_id}
            </p>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {finding.control_title}
            </p>
            <p className="mt-1 text-sm text-muted-text">
              {finding.gap_description}
            </p>
            <p className="mt-2 text-xs italic text-muted-text">
              → {finding.recommendation}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Badge className={statusStyles[finding.status]}>
              {statusLabels[finding.status]}
            </Badge>
            <Badge className={`text-xs ${priorityStyles[finding.priority]}`}>
              {finding.priority}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MappingPage({ params }: { params: { id: string } }) {
  const [system, setSystem] = useState<AISystem | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [assessment, setAssessment] = useState<AssessmentRecord | null>(null);
  const [mapping, setMapping] = useState<SavedMapping | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const systems = JSON.parse(
      window.localStorage.getItem(SYSTEMS_KEY) ?? "[]",
    ) as AISystem[];
    const found = systems.find((s) => s.id === params.id) ?? null;

    if (!found) {
      setNotFound(true);
      return;
    }
    setSystem(found);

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
            new Date(b.assessed_at).getTime() -
            new Date(a.assessed_at).getTime(),
        )[0] ?? null;
    setAssessment(latest);

    const allMappings = JSON.parse(
      window.localStorage.getItem(FINDINGS_KEY) ?? "[]",
    ) as SavedMapping[];
    console.log(allMappings);
    setMapping(allMappings.find((m) => m.system_id === params.id) ?? null);
  }, [params.id]);

  async function handleRunMapping() {
    if (!system || !assessment) return;
    setLoading(true);
    setError(null);
    try {
      console.log("Input data", system, organization!, assessment);
      const result = await mapControls(system, organization!, assessment);
      console.log("Res", result);
      const savedResult: SavedMapping = { ...result, system_id: params.id };

      const existing = JSON.parse(
        window.localStorage.getItem(FINDINGS_KEY) ?? "[]",
      ) as SavedMapping[];
      const filtered = existing.filter((m) => m.system_id !== params.id);
      window.localStorage.setItem(
        FINDINGS_KEY,
        JSON.stringify([...filtered, savedResult]),
      );

      setMapping(savedResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  if (notFound) {
    return (
      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>System not found</CardTitle>
          <CardDescription>
            This system ID does not exist in your inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/systems">Back to Systems</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (system && !assessment) {
    return (
      <div className="space-y-6">
        <PageHeader system={system} />
        <Card className="bg-surface">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertTriangle className="h-10 w-10 text-warning" />
            <div className="space-y-1">
              <h2 className="font-semibold">Risk assessment required</h2>
              <p className="text-sm text-muted-text">
                Run a risk assessment before compliance mapping.
              </p>
            </div>
            <Button asChild>
              <Link href="/assessments">Go to Assessments</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const findings = mapping?.findings ?? [];
  const isoFindings = findings.filter((f) => f.framework === "ISO 42001");
  const euFindings = findings.filter((f) => f.framework === "EU AI Act");
  const stats = {
    compliant: findings.filter((f) => f.status === "compliant").length,
    partial: findings.filter((f) => f.status === "partial").length,
    non_compliant: findings.filter((f) => f.status === "non_compliant").length,
    not_applicable: findings.filter((f) => f.status === "not_applicable")
      .length,
  };

  return (
    <div className="space-y-6">
      {system && <PageHeader system={system} />}

      {!mapping ? (
        <Card className="bg-surface">
          <CardHeader>
            <div className="flex items-center gap-3">
              <GitBranch className="h-8 w-8 text-primary" />
              <div>
                <CardTitle>Compliance Mapping</CardTitle>
                <CardDescription>
                  Map this system to ISO 42001 controls and EU AI Act
                  obligations using AI.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {assessment && (
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-text">
                <span className="flex items-center gap-1.5">
                  Risk tier:
                  <Badge className={riskBadgeStyles[assessment.risk_tier]}>
                    {assessment.risk_tier}
                  </Badge>
                </span>
                <span>Controls to assess: 37</span>
                <span>Est. time: 15–20 seconds</span>
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm font-medium text-foreground">
                  Mapping 37 controls with AI...
                </p>
                <p className="text-xs text-muted-text">
                  This may take 15–20 seconds
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {error && <p className="text-sm text-danger">{error}</p>}
                <div className="flex gap-3">
                  <Button onClick={handleRunMapping} disabled={loading}>
                    Run Compliance Mapping
                  </Button>
                  {error && (
                    <Button
                      variant="outline"
                      onClick={handleRunMapping}
                      disabled={loading}
                    >
                      Retry
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Compliant"
              value={stats.compliant}
              color="text-success"
            />
            <StatCard
              label="Partial"
              value={stats.partial}
              color="text-warning"
            />
            <StatCard
              label="Non-compliant"
              value={stats.non_compliant}
              color="text-danger"
            />
            <StatCard
              label="N/A"
              value={stats.not_applicable}
              color="text-muted-text"
            />
          </div>

          <Tabs defaultValue="ISO 42001">
            <TabsList>
              <TabsTrigger value="ISO 42001">
                ISO 42001 ({isoFindings.length})
              </TabsTrigger>
              <TabsTrigger value="EU AI Act">
                EU AI Act ({euFindings.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="ISO 42001">
              <FindingsList findings={isoFindings} />
            </TabsContent>
            <TabsContent value="EU AI Act">
              <FindingsList findings={euFindings} />
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-muted-text">
              Mapped at:{" "}
              {formatDate(
                mapping.mapped_at ??
                  (mapping as unknown as { assessed_at?: string }).assessed_at,
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRunMapping}
                disabled={loading}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Re-run Mapping
              </Button>
              <Button size="sm" asChild>
                <Link href={`/systems/${params.id}/evidence`}>
                  Proceed to Evidence
                  <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
