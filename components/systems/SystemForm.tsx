"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AISystemDraft,
  saveSystemDraft,
} from "@/lib/storage/systems";

const EMPTY_AI_SYSTEM: AISystemDraft = {
  name: "",
  purpose: "",
  department: "",
  data_types: "",
  deployment_context: "",
  vendor: "",
  is_third_party: false,
};

export default function SystemAIForm() {
  const [systemAI, setSystemAI] = useState<AISystemDraft>(EMPTY_AI_SYSTEM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function updateDraft<K extends keyof AISystemDraft>(
    key: K,
    value: AISystemDraft[K],
  ) {
    setSystemAI((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function isValid() {
    return (
      systemAI.name.trim() &&
      systemAI.purpose.trim() &&
      systemAI.department.trim() &&
      systemAI.data_types.trim() &&
      systemAI.deployment_context.trim() &&
      systemAI.vendor.trim()
    );
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isValid()) {
      setError("Please complete all required fields before saving.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const savedSystem = saveSystemDraft({
        ...systemAI,
        name: systemAI.name.trim(),
        purpose: systemAI.purpose.trim(),
        department: systemAI.department.trim(),
        data_types: systemAI.data_types.trim(),
        deployment_context: systemAI.deployment_context.trim(),
        vendor: systemAI.vendor.trim(),
      });

      router.push(`/systems/${savedSystem.id}`);
    } catch (err) {
      setSaving(false);
      setError(
        err instanceof Error ? err.message : "Failed to save AI system.",
      );
    }
  }

  return (
    <Card className="max-w-3xl bg-surface">
      <CardHeader>
        <CardTitle>Register a new AI system</CardTitle>
        <CardDescription>
          Capture the operational context needed for inventory, risk
          assessment, and compliance mapping.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form className="space-y-5" onSubmit={onSubmit}>
          <FormField label="System name">
            <input
              type="text"
              value={systemAI.name}
              onChange={(event) => updateDraft("name", event.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
              placeholder="Customer Support Copilot"
            />
          </FormField>

          <FormField label="Purpose">
            <textarea
              value={systemAI.purpose}
              onChange={(event) => updateDraft("purpose", event.target.value)}
              className="min-h-[120px] w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary"
              placeholder="Describe what the AI system does and why the organization uses it."
            />
          </FormField>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Department">
              <input
                type="text"
                value={systemAI.department}
                onChange={(event) =>
                  updateDraft("department", event.target.value)
                }
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                placeholder="Operations"
              />
            </FormField>

            <FormField label="Vendor">
              <input
                type="text"
                value={systemAI.vendor}
                onChange={(event) => updateDraft("vendor", event.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                placeholder="OpenAI, Anthropic, internal model, etc."
              />
            </FormField>
          </div>

          <FormField label="Data types processed">
            <textarea
              value={systemAI.data_types}
              onChange={(event) =>
                updateDraft("data_types", event.target.value)
              }
              className="min-h-[96px] w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary"
              placeholder="Customer messages, support tickets, employee data, health data, financial records..."
            />
          </FormField>

          <FormField label="Deployment context">
            <textarea
              value={systemAI.deployment_context}
              onChange={(event) =>
                updateDraft("deployment_context", event.target.value)
              }
              className="min-h-[96px] w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none transition focus:border-primary"
              placeholder="Internal-only assistant, customer-facing product, embedded workflow automation..."
            />
          </FormField>

          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              Third-party system
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "No, internally controlled", value: false },
                { label: "Yes, third-party vendor", value: true },
              ].map((option) => (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() =>
                    updateDraft("is_third_party", option.value)
                  }
                  className={`rounded-xl border px-4 py-4 text-left text-sm transition ${
                    systemAI.is_third_party === option.value
                      ? "border-primary bg-primary-glow text-foreground"
                      : "border-border bg-background text-muted-text hover:text-foreground"
                  }`}
                >
                  <span className="font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error ? <p className="text-sm text-danger">{error}</p> : null}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/systems")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !isValid()}>
              {saving ? "Saving..." : "Create System"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function FormField({
  label,
  children,
}: Readonly<{
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <label className="block space-y-2">
      <span className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
        {label}
      </span>
      {children}
    </label>
  );
}
