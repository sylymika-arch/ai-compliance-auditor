"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle,
  Loader2,
  Shield,
  XCircle,
} from "lucide-react";

import { assessRisk, IdentifiedRisk, RiskAssessmentResult } from "@/lib/actions/groq";
import {
  ASSESSMENTS_KEY,
  AssessmentRecord,
  saveAssessment,
} from "@/lib/storage/assessments";
import {
  Organization,
  ORGANIZATION_STORAGE_KEY,
} from "@/lib/storage/organization";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type LoadState = {
  system: AISystem | null;
  organization: Organization | null;
};

const severityIcon: Record<IdentifiedRisk["severity"], JSX.Element> = {
  critical: <XCircle className="h-4 w-4 shrink-0 text-danger" />,
  high: <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />,
  medium: <Shield className="h-4 w-4 shrink-0 text-primary" />,
  low: <CheckCircle className="h-4 w-4 shrink-0 text-success" />,
};

const severityStyles: Record<IdentifiedRisk["severity"], string> = {
  critical: "border-danger/30 bg-danger/10 text-danger",
  high: "border-warning/30 bg-warning/10 text-warning",
  medium: "border-primary/30 bg-primary/10 text-primary",
  low: "border-success/30 bg-success/10 text-success",
};

const tierStyles: Record<
  RiskAssessmentResult["risk_tier"],
  { badge: string; icon: JSX.Element }
> = {
  unacceptable: {
    badge: "border-danger/30 bg-danger/10 text-danger",
    icon: <XCircle className="h-4 w-4" />,
  },
  high: {
    badge: "border-warning/30 bg-warning/10 text-warning",
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  limited: {
    badge: "border-warning/30 bg-warning/10 text-warning",
    icon: <Shield className="h-4 w-4" />,
  },
  minimal: {
    badge: "border-success/30 bg-success/10 text-success",
    icon: <CheckCircle className="h-4 w-4" />,
  },
};

export default function AssessSystemPage({
  params,
}: {
  params: { id: string };
}) {
  const [data, setData] = useState<LoadState>({
    system: null,
    organization: null,
  });
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [result, setResult] = useState<RiskAssessmentResult | null>(null);

  useEffect(() => {
    const systems = JSON.parse(
      window.localStorage.getItem(SYSTEMS_KEY) ?? "[]",
    ) as AISystem[];
    const organization = JSON.parse(
      window.localStorage.getItem(ORGANIZATION_STORAGE_KEY) ?? "null",
    ) as Organization | null;
    const existingAssessments = JSON.parse(
      window.localStorage.getItem(ASSESSMENTS_KEY) ?? "[]",
    ) as AssessmentRecord[];

    setData({
      system: systems.find((item) => item.id === params.id) ?? null,
      organization,
    });

    const existingResult = existingAssessments
      .filter((item) => item.system_id === params.id)
      .sort(
        (left, right) =>
          new Date(right.assessed_at).getTime() -
          new Date(left.assessed_at).getTime(),
      )[0];

    if (existingResult) {
      setResult(existingResult);
    }

    setLoading(false);
  }, [params.id]);

  const riskScore = useMemo(() => result?.risk_score ?? 0, [result]);

  async function runAssessment() {
    if (!data.system || !data.organization) {
      setError("System or organization context is missing.");
      return;
    }

    setRunning(true);
    setError(null);
    setSuccess(null);

    try {
      const assessment = await assessRisk(data.system, data.organization);
      setResult(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment failed.");
    } finally {
      setRunning(false);
    }
  }

  function handleSave() {
    if (!result || !data.system) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      saveAssessment({
        system_id: params.id,
        system_name: data.system.name,
        ...result,
      });
      setSuccess("Assessment saved to local storage.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save assessment.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>Risk assessment</CardTitle>
          <CardDescription>
            Evaluate AI system risk using organization context, EU AI Act
            mapping, and ISO 42001-aligned reasoning.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <ContextRow label="System" value={data.system?.name ?? "Unknown"} />
            <ContextRow
              label="Organization"
              value={data.organization?.name ?? "Unknown"}
            />
            <ContextRow
              label="Industry"
              value={data.organization?.industry ?? "Unknown"}
            />
            <ContextRow
              label="Deployment"
              value={data.system?.deployment_context ?? "Unknown"}
            />
          </div>

          <Button
            onClick={runAssessment}
            disabled={running || !data.system || !data.organization}
          >
            {running ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing system with AI...
              </>
            ) : (
              "Run Risk Assessment"
            )}
          </Button>

          {error ? <p className="text-sm text-danger">{error}</p> : null}
        </CardContent>
      </Card>

      {result ? (
        <>
          <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
            <Card className="bg-surface">
              <CardHeader>
                <CardTitle>Assessment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Badge
                  className={`gap-2 px-4 py-2 text-sm ${tierStyles[result.risk_tier].badge}`}
                >
                  {tierStyles[result.risk_tier].icon}
                  {result.risk_tier} risk
                </Badge>

                <div className="space-y-3">
                  <div className="flex items-end justify-between">
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                      Risk score
                    </span>
                    <span className="text-3xl font-semibold text-foreground">
                      {riskScore} / 100
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-background">
                    <div
                      className="h-3 rounded-full bg-primary transition-all"
                      style={{
                        width: `${Math.max(0, Math.min(100, riskScore))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                    AI Reasoning
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-text">
                    {result.reasoning}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-surface h-full">
              <CardHeader className="pb-3">
                <CardTitle>Identified Risks</CardTitle>
                <CardDescription>
                  {result.identified_risks?.length ?? 0} risks detected
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.identified_risks?.map((risk, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-border bg-background px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {severityIcon[risk.severity]}
                        <span className="text-sm font-medium text-foreground truncate">
                          {risk.title}
                        </span>
                      </div>
                      <Badge className={`shrink-0 ${severityStyles[risk.severity]}`}>
                        {risk.severity}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-text pl-6 line-clamp-2">
                      {risk.description}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Assessment"
              )}
            </Button>
            {success ? (
              <Button variant="outline" asChild>
                <Link href={`/systems/${params.id}/mapping`}>
                  Go to Compliance Mapping →
                </Link>
              </Button>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}

function ContextRow({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
        {label}
      </p>
      <p className="mt-2 text-sm text-muted-text">{value}</p>
    </div>
  );
}
