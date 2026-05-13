"use client";
import Link from "next/link";
import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState, useEffect } from "react";
import { AISystem } from "@/lib/storage/systems";

export default function SystemsPage() {
  const [systems, setSystems] = useState<AISystem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("auditai_systems");
    if (stored) setSystems(JSON.parse(stored));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI systems</h1>
          <p className="text-sm text-muted-text">
            Local-first inventory with browser storage only.
          </p>
        </div>
        <Button asChild>
          <Link href="/systems/new">Register system</Link>
        </Button>
      </div>

      {systems.length === 0 ? (
        // Empty state
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center">
          <Bot className="mb-4 h-10 w-10 text-muted-text" />
          <h2 className="mb-1 text-lg font-medium">No AI systems yet</h2>
          <p className="mb-6 max-w-sm text-sm text-muted-text">
            Register your first AI system to start the compliance audit process.
          </p>
          <Button asChild>
            <Link href="/systems/new">Register your first system</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {systems.map((system) => (
            <Card key={system.id} className="bg-surface">
              <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>{system.name}</CardTitle>
                  <CardDescription className="mt-2">
                    {system.department} · {system.deployment_context}
                  </CardDescription>
                </div>
                <Button className="min-w-40" variant="outline" asChild>
                  <Link href={`/systems/${system.id}`}>Open workspace</Link>
                </Button>
              </CardHeader>
              <CardContent className="text-sm text-muted-text">
                {system.purpose}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
