import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function FindingsPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Findings register · {params.id}</CardTitle>
        <CardDescription>Track gaps, residual risks, owners, severity, and remediation status.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-text">
        Findings should stay browser-resident and support compliant, partial, and non-compliant outcomes.
      </CardContent>
    </Card>
  );
}
