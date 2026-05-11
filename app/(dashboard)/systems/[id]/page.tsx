import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function SystemDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">System workspace</p>
        <h1 className="mt-2 text-2xl font-semibold">{params.id}</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["Profile", "Owners, purpose, model lineage, deployment details."],
          ["Controls", "Mapped ISO 42001 and EU AI Act obligations."],
          ["Readiness", "Evidence status, findings, and reporting progress."],
        ].map(([title, description]) => (
          <Card key={title} className="bg-surface">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-text">
              This panel is intentionally scaffolded so the next pass can bind real browser-stored data.
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
