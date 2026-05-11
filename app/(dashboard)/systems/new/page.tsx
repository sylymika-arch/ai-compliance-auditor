import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewSystemPage() {
  return (
    <Card className="max-w-3xl bg-surface">
      <CardHeader>
        <CardTitle>Register a new AI system</CardTitle>
        <CardDescription>
          Create a local record with ownership, purpose, model information, and deployment context.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-text">
        <p>
          This page is ready for a localStorage-backed form. Capture business owner, technical owner, deployment region, intended purpose, model provider, and human oversight details.
        </p>
        <p>
          Keep submission client-side only, then persist through the helpers in <code className="rounded bg-background px-1 py-0.5">lib/storage/systems.ts</code>.
        </p>
      </CardContent>
    </Card>
  );
}
