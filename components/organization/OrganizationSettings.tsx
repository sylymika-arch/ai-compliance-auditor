"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  COUNTRIES,
  INDUSTRIES,
  Organization,
  OrganizationDraft,
  COMPANY_SIZES,
  isEuMemberCountry,
  writeOrganization,
} from "@/lib/storage/organization";

export function OrganizationSettings({
  initialOrganization,
}: Readonly<{
  initialOrganization: Organization;
}>) {
  const [organization, setOrganization] = useState(initialOrganization);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<OrganizationDraft>({
    name: initialOrganization.name,
    industry: initialOrganization.industry,
    size: initialOrganization.size,
    country: initialOrganization.country,
    dpo_name: initialOrganization.dpo_name,
    dpo_email: initialOrganization.dpo_email,
    ai_governance_owner: initialOrganization.ai_governance_owner,
    website: initialOrganization.website ?? "",
  });

  function updateDraft<K extends keyof OrganizationDraft>(
    key: K,
    value: OrganizationDraft[K],
  ) {
    console.log(key);
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function save() {
    const nextOrganization: Organization = {
      ...organization,
      ...draft,
      website: draft.website?.trim() || undefined,
      eu_member: isEuMemberCountry(draft.country),
    };

    writeOrganization(nextOrganization);
    setOrganization(nextOrganization);
    setEditing(false);
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="bg-surface">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Organization Info</CardTitle>
            <CardDescription>
              View and maintain the organization context used during AI audits.
            </CardDescription>
          </div>
          <Button
            variant={editing ? "outline" : "default"}
            onClick={() => setEditing((current) => !current)}
          >
            {editing ? "Cancel" : "Edit"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-5">
          {editing ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Company name">
                <input
                  value={draft.name}
                  onChange={(event) => updateDraft("name", event.target.value)}
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </Field>
              <Field label="Industry">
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
              </Field>
              <Field label="Company size">
                <select
                  value={draft.size}
                  onChange={(event) =>
                    updateDraft(
                      "size",
                      event.target.value as OrganizationDraft["size"],
                    )
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                >
                  {COMPANY_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Country">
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
              </Field>
              <Field label="DPO name">
                <input
                  value={draft.dpo_name}
                  onChange={(event) =>
                    updateDraft("dpo_name", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </Field>
              <Field label="DPO email">
                <input
                  type="email"
                  value={draft.dpo_email}
                  onChange={(event) =>
                    updateDraft("dpo_email", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </Field>
              <Field label="AI Governance Owner">
                <input
                  value={draft.ai_governance_owner}
                  onChange={(event) =>
                    updateDraft("ai_governance_owner", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </Field>
              <Field label="Website">
                <input
                  value={draft.website}
                  onChange={(event) =>
                    updateDraft("website", event.target.value)
                  }
                  className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition focus:border-primary"
                />
              </Field>

              <div className="md:col-span-2 flex justify-end">
                <Button onClick={save}>Save updates</Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <Value label="Company name" value={organization.name} />
              <Value label="Industry" value={organization.industry} />
              <Value label="Company size" value={organization.size} />
              <Value label="Country" value={organization.country} />
              <Value
                label="EU Member"
                value={organization.eu_member ? "Yes" : "No"}
              />
              <Value label="DPO name" value={organization.dpo_name} />
              <Value label="DPO email" value={organization.dpo_email} />
              <Value
                label="AI Governance Owner"
                value={organization.ai_governance_owner}
              />
              <Value label="Website" value={organization.website ?? "—"} />
              <Value label="Created at" value={organization.created_at} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>Compliance Context</CardTitle>
          <CardDescription>
            Auto-computed context used to tailor risk and mapping decisions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              EU AI Act Status
            </p>
            <div className="mt-3">
              {organization.eu_member ? (
                <Badge className="border-success/30 bg-success/10 text-success">
                  Applies
                </Badge>
              ) : (
                <Badge className="bg-background text-muted-text">
                  Not applicable
                </Badge>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              Jurisdiction
            </p>
            <p className="mt-3 text-sm text-foreground">
              {organization.country}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              Frameworks
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge className="bg-primary-glow text-primary">ISO 42001</Badge>
              {organization.eu_member ? (
                <Badge className="border-success/30 bg-success/10 text-success">
                  EU AI Act
                </Badge>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  children,
}: Readonly<{
  label: string;
  children: React.ReactNode;
}>) {
  return (
    <label className="space-y-2">
      <span className="block font-mono text-xs uppercase tracking-[0.18em] text-primary">
        {label}
      </span>
      {children}
    </label>
  );
}

function Value({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
        {label}
      </p>
      <p className="mt-3 text-sm text-muted-text">{value}</p>
    </div>
  );
}
