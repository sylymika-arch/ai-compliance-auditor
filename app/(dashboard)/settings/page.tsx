import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>Application settings</CardTitle>
          <CardDescription>
            Define retention preferences and export behavior for local audit
            data.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-text">
          Add client-side toggles here for autosave, local export, and evidence
          file limits.
        </CardContent>
      </Card>

      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>API settings</CardTitle>
          <CardDescription>
            Configure model selection without exposing secrets in the client.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-text">
          Keep the Groq key server-only and expose only safe routing or model
          presets through internal APIs.
        </CardContent>
      </Card>
    </div>
  );
}
