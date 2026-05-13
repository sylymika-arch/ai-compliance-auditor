"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  COMPANY_SIZES,
  COUNTRIES,
  INDUSTRIES,
  OrganizationDraft,
  isEuMemberCountry,
  saveOrganizationDraft,
} from "@/lib/storage/organization";

const EMPTY_DRAFT: OrganizationDraft = {
  name: "",
  industry: "Technology",
  size: "1-50",
  country: "United States",
  dpo_name: "",
  dpo_email: "",
  ai_governance_owner: "",
  website: "",
};

type Step = 1 | 2 | 3;

export function OrganizationForm() {
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<OrganizationDraft>(EMPTY_DRAFT);
  const router = useRouter();

  const euMember = useMemo(
    () => isEuMemberCountry(draft.country),
    [draft.country],
  );

  function updateDraft<K extends keyof OrganizationDraft>(
    key: K,
    value: OrganizationDraft[K],
  ) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function nextStep() {
    setStep((current) => (current < 3 ? ((current + 1) as Step) : current));
  }

  function previousStep() {
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }

  function validateCurrentStep() {
    if (step === 1) {
      return draft.name.trim() && draft.industry && draft.size && draft.country;
    }

    if (step === 2) {
      return (
        draft.dpo_name.trim() &&
        draft.dpo_email.trim() &&
        draft.ai_governance_owner.trim()
      );
    }

    return true;
  }

  function submit() {
    saveOrganizationDraft({
      ...draft,
      website: draft.website?.trim() || undefined,
    });
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-24 pt-28">
      <Card className="w-full max-w-lg border-border bg-surface">
        <CardHeader className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
                Step {step} of 3
              </p>
              <CardTitle className="mt-3 text-2xl">
                {step === 1
                  ? "Tell us about your organization"
                  : step === 2
                    ? "Compliance contacts"
                    : "You're ready"}
              </CardTitle>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            {[1, 2, 3].map((dot) => (
              <div
                key={dot}
                className={`h-2.5 w-2.5 rounded-full border ${
                  step === dot
                    ? "border-primary bg-primary shadow-glow"
                    : "border-border bg-background"
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {step === 1 ? (
            <div className="space-y-5">
              <FormField label="Company name">
                <input
                  value={draft.name}
                  onChange={(event) => updateDraft("name", event.target.value)}
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                  placeholder="AuditAI Ltd."
                />
              </FormField>

              <FormField label="Industry">
                <select
                  value={draft.industry}
                  onChange={(event) =>
                    updateDraft(
                      "industry",
                      event.target.value as OrganizationDraft["industry"],
                    )
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                >
                  {INDUSTRIES.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                  Company size
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {COMPANY_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => updateDraft("size", size)}
                      className={`rounded-xl border px-4 py-4 text-left text-sm transition ${
                        draft.size === size
                          ? "border-primary bg-primary-glow text-foreground"
                          : "border-border bg-background text-muted-text hover:text-foreground"
                      }`}
                    >
                      <span className="font-medium">{size}</span>
                    </button>
                  ))}
                </div>
              </div>

              <FormField label="Country">
                <select
                  value={draft.country}
                  onChange={(event) =>
                    updateDraft("country", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <FormField label="DPO name">
                <input
                  value={draft.dpo_name}
                  onChange={(event) =>
                    updateDraft("dpo_name", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                  placeholder="Alex Morgan"
                />
              </FormField>

              <FormField label="DPO email">
                <input
                  type="email"
                  value={draft.dpo_email}
                  onChange={(event) =>
                    updateDraft("dpo_email", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                  placeholder="dpo@company.com"
                />
              </FormField>

              <FormField label="AI Governance Owner">
                <input
                  value={draft.ai_governance_owner}
                  onChange={(event) =>
                    updateDraft("ai_governance_owner", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                  placeholder="Jordan Lee"
                />
              </FormField>

              <FormField label="Website (optional)">
                <input
                  type="url"
                  value={draft.website}
                  onChange={(event) =>
                    updateDraft("website", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                  placeholder="https://example.com"
                />
              </FormField>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                  Organization summary
                </p>
                <div className="mt-4 space-y-3 text-sm text-muted-text">
                  <SummaryRow label="Name" value={draft.name} />
                  <SummaryRow label="Industry" value={draft.industry} />
                  <SummaryRow label="Size" value={draft.size} />
                  <SummaryRow label="Country" value={draft.country} />
                  <SummaryRow label="DPO" value={draft.dpo_name} />
                  <SummaryRow label="DPO Email" value={draft.dpo_email} />
                  <SummaryRow
                    label="AI Governance Owner"
                    value={draft.ai_governance_owner}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {euMember ? (
                  <Badge className="border-success/30 bg-success/10 text-success">
                    EU AI Act applies
                  </Badge>
                ) : (
                  <Badge className="bg-background text-muted-text">
                    ISO 42001 only by default
                  </Badge>
                )}
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              onClick={previousStep}
              disabled={step === 1}
            >
              Back
            </Button>

            {step < 3 ? (
              <Button onClick={nextStep} disabled={!validateCurrentStep()}>
                Continue
              </Button>
            ) : (
              <Button onClick={submit}>Start Auditing</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function FormField({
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

function SummaryRow({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-3 last:border-b-0 last:pb-0">
      <span className="text-foreground">{label}</span>
      <span className="text-right">{value || "—"}</span>
    </div>
  );
}
