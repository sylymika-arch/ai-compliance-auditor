"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  CheckCircle,
  ClipboardList,
  Loader2,
  Shield,
  XCircle,
} from "lucide-react";

import { assessRisk, RiskAssessmentResult } from "@/lib/actions/groq";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { AssessmentRecord, ASSESSMENTS_KEY } from "@/lib/storage/assessments";
import {
  Organization,
  ORGANIZATION_STORAGE_KEY,
} from "@/lib/storage/organization";
import { AISystem, SYSTEMS_KEY } from "@/lib/storage/systems";

const riskBadgeStyles: Record<
  RiskAssessmentResult["risk_tier"],
  { badge: string; icon: JSX.Element }
> = {
  unacceptable: {
    badge: "border-danger/30 bg-danger/10 text-danger",
    icon: <XCircle className="h-4 w-4" />,
  },
  high: {
    badge: "border-orange-500/30 bg-orange-500/20 text-orange-400",
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  limited: {
    badge: "border-yellow-500/30 bg-yellow-500/20 text-yellow-400",
    icon: <Shield className="h-4 w-4" />,
  },
  minimal: {
    badge: "border-green-500/30 bg-green-500/20 text-green-400",
    icon: <CheckCircle className="h-4 w-4" />,
  },
};

export default function AssessmentsPage() {
  const [systems, setSystems] = useState<AISystem[]>([]);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [selectedSystemId, setSelectedSystemId] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AssessmentRecord | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const storedSystems = JSON.parse(
      window.localStorage.getItem("auditai_systems") || "[]",
    ) as AISystem[];
    const storedOrganization = JSON.parse(
      window.localStorage.getItem("auditai_organization") || "null",
    ) as Organization | null;
    const storedAssessments = JSON.parse(
      window.localStorage.getItem("auditai_assessments") || "[]",
    ) as AssessmentRecord[];

    setSystems(storedSystems);
    setOrganization(storedOrganization);
    setAssessments(storedAssessments);
    setSelectedSystemId(storedSystems[0]?.id ?? "");
    setLoading(false);
  }, []);

  const selectedSystem = useMemo(
    () => systems.find((system) => system.id === selectedSystemId) ?? null,
    [selectedSystemId, systems],
  );

  const sortedAssessments = useMemo(
    () =>
      [...assessments].sort(
        (left, right) =>
          new Date(right.assessed_at).getTime() -
          new Date(left.assessed_at).getTime(),
      ),
    [assessments],
  );

  async function runAssessment() {
    if (!selectedSystem || !organization) {
      setError("System or organization context is unavailable.");
      return;
    }

    setRunning(true);
    setError(null);

    try {
      const assessment = await assessRisk(selectedSystem, organization);
      const savedRecord: AssessmentRecord = {
        ...assessment,
        system_id: selectedSystem.id,
        system_name: selectedSystem.name,
      };

      const existing = JSON.parse(
        window.localStorage.getItem("auditai_assessments") || "[]",
      ) as AssessmentRecord[];
      const nextAssessments = [...existing, savedRecord];

      window.localStorage.setItem(
        "auditai_assessments",
        JSON.stringify(nextAssessments),
      );

      setAssessments(nextAssessments);
      setResult(savedRecord);

      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment failed.");
    } finally {
      setRunning(false);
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
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          Assessment Center
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Risk Assessments</h1>
      </div>

      <Tabs defaultValue="run" className="space-y-6">
        <TabsList className="bg-surface">
          <TabsTrigger value="run">Run Assessment</TabsTrigger>
          <TabsTrigger value="history">
            History ({assessments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="run" className="space-y-6">
          <Card className="bg-surface">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary-glow p-2">
                  <Bot className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle>AI Risk Assessment Runner</CardTitle>
                  <CardDescription>
                    Select a system and generate a risk assessment using Llama 3.3 70B
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="font-mono text-xs uppercase tracking-widest text-primary">
                  Select System
                </p>
                <select
                  value={selectedSystemId}
                  onChange={(event) => setSelectedSystemId(event.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none transition focus:border-primary"
                  disabled={systems.length === 0}
                >
                  {systems.map((system) => (
                    <option key={system.id} value={system.id}>
                      {system.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedSystem && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="font-mono text-xs text-muted-text uppercase tracking-widest">System</p>
                    <p className="mt-1 text-sm font-medium text-foreground truncate">
                      {selectedSystem.name}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="font-mono text-xs text-muted-text uppercase tracking-widest">Department</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {selectedSystem.department}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="font-mono text-xs text-muted-text uppercase tracking-widest">Vendor</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {selectedSystem.vendor}
                    </p>
                  </div>
                </div>
              )}

              {organization && (
                <div className="flex items-center gap-6 rounded-lg border border-border bg-background px-4 py-3 text-sm">
                  <div>
                    <span className="text-muted-text">Organization: </span>
                    <span className="font-medium text-foreground">{organization.name}</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <div>
                    <span className="text-muted-text">Industry: </span>
                    <span className="font-medium text-foreground">{organization.industry}</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <div>
                    <span className="text-muted-text">EU Member: </span>
                    <span className="font-medium text-foreground">
                      {organization.eu_member ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-lg border border-primary/20 bg-primary-glow/30 px-4 py-3">
                <p className="font-mono text-xs uppercase tracking-widest text-primary mb-2">
                  Assessment includes
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-text">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    EU AI Act risk tier classification
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    ISO 42001 clause identification
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Risk score 0–100
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Identified risks by category
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Actionable recommendations
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    Relevant regulatory articles
                  </div>
                </div>
              </div>

              {systems.length === 0 && (
                <div className="rounded-lg border border-border bg-background px-4 py-4 text-sm text-muted-text">
                  No systems registered yet.{" "}
                  <Link className="text-primary hover:underline" href="/systems/new">
                    Register your first system →
                  </Link>
                </div>
              )}

              {error && <p className="text-sm text-danger">{error}</p>}

              <div className="flex justify-end">
                <Button
                  size="lg"
                  onClick={runAssessment}
                  disabled={running || !selectedSystem || !organization || systems.length === 0}
                >
                  {running ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-4 w-4" />
                      Run Risk Assessment
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {result ? (
            <div ref={resultRef} className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
              <Card className="bg-surface">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Bot className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle>Latest Result</CardTitle>
                      <CardDescription>
                        Freshly generated AI risk assessment for the selected system.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Badge
                    className={`gap-2 px-4 py-2 text-sm ${riskBadgeStyles[result.risk_tier].badge}`}
                  >
                    {riskBadgeStyles[result.risk_tier].icon}
                    {result.risk_tier} risk
                  </Badge>

                  <div className="space-y-3">
                    <div className="flex items-end justify-between">
                      <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                        Risk score
                      </span>
                      <span className="text-3xl font-semibold text-foreground">
                        {result.risk_score} / 100
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-background">
                      <div
                        className="h-3 rounded-full bg-primary transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, result.risk_score))}%`,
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

              <div className="space-y-4">
                <Card className="bg-surface">
                  <CardHeader>
                    <CardTitle>Relevant Articles</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {result.relevant_articles.map((article) => (
                      <Badge key={article} className="bg-primary-glow text-primary">
                        {article}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-surface">
                  <CardHeader>
                    <CardTitle>Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3 text-sm text-muted-text">
                      {result.recommendations.map((recommendation, index) => (
                        <li key={recommendation} className="flex gap-3">
                          <span className="font-mono text-primary">
                            {index + 1}.
                          </span>
                          <span>{recommendation}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
            Past Assessments
          </p>
          {sortedAssessments.length === 0 ? (
            <Card className="bg-surface">
              <CardContent className="p-6 text-sm text-muted-text">
                No assessments yet. Run your first assessment.
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-surface">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>System name</TableHead>
                      <TableHead>Risk Tier</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedAssessments.map((assessment, index) => (
                      <TableRow
                        key={`${assessment.system_id}-${assessment.assessed_at}-${index}`}
                      >
                        <TableCell className="font-medium text-foreground">
                          {assessment.system_name ?? assessment.system_id}
                        </TableCell>
                        <TableCell>
                          <Badge className={riskBadgeStyles[assessment.risk_tier].badge}>
                            {assessment.risk_tier}
                          </Badge>
                        </TableCell>
                        <TableCell>{assessment.risk_score} / 100</TableCell>
                        <TableCell>{formatAssessmentDate(assessment.assessed_at)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/systems/${assessment.system_id}`}>
                              View in Workspace
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatAssessmentDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
