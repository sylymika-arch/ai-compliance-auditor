import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ReportsPage() {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Reports</CardTitle>
        <CardDescription>
          Audit report generation and exports will live here.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-text">
        This workspace is reserved for cross-system reporting, evidence summaries,
        and management-ready audit outputs.
      </CardContent>
    </Card>
  );
}
