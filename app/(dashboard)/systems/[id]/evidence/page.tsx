import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EvidencePage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <Card className="bg-surface">
      <CardHeader>
        <CardTitle>Evidence locker · {params.id}</CardTitle>
        <CardDescription>Store document references, screenshots, controls, and reviewer notes locally.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-text">
        Consider IndexedDB for large artifacts and localStorage for metadata to keep the browser-only promise intact.
      </CardContent>
    </Card>
  );
}
