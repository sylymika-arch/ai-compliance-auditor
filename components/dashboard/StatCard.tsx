import { Card, CardContent } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string;
  hint: string;
};

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className="bg-surface">
      <CardContent className="space-y-3 p-6">
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          {label}
        </p>
        <p className="text-3xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        <p className="text-sm text-muted-text">{hint}</p>
      </CardContent>
    </Card>
  );
}
