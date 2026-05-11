import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AssessSystemPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Risk assessment · {params.id}</CardTitle>
        <CardDescription>
          Run prompts through the Groq proxy, classify system risk, and preserve the rationale locally.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-text">
        <p>Recommended fields: context, intended purpose, affected users, impact severity, autonomy, and oversight.</p>
        <p>The server proxy should read <code className="rounded bg-background px-1 py-0.5">GROQ_API_KEY</code> from the server environment only.</p>
      </CardContent>
    </Card>
  );
}
