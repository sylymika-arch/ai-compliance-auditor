import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Audit report · {params.id}</CardTitle>
        <CardDescription>Generate structured summaries for management reviews and external auditors.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-text">
        Draft narrative sections through the Groq proxy, then merge them with locally stored controls, findings, and evidence coverage data.
      </CardContent>
    </Card>
  );
}
