import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function MappingPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Compliance mapping · {params.id}</CardTitle>
        <CardDescription>Link system facts to ISO 42001 controls and EU AI Act obligations.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-text">
        Use <code className="rounded bg-background px-1 py-0.5">data/controls.json</code> as the seed catalog, then map evidence and findings back to each control requirement.
      </CardContent>
    </Card>
  );
}
