"use client";

import { useEffect, useState } from "react";

import { OrganizationSettings } from "@/components/organization/OrganizationSettings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Organization, readOrganization } from "@/lib/storage/organization";

export function OrganizationClientBoundary() {
  const [organization, setOrganization] = useState<Organization | null | undefined>(
    undefined,
  );

  useEffect(() => {
    setOrganization(readOrganization());
  }, []);

  if (organization === undefined) {
    return (
      <Card className="bg-surface">
        <CardContent className="p-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-text">
          Loading organization
        </CardContent>
      </Card>
    );
  }

  if (!organization) {
    return (
      <Card className="bg-surface">
        <CardHeader>
          <CardTitle>Organization data unavailable</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-text">
          Complete onboarding before editing organization details.
        </CardContent>
      </Card>
    );
  }

  return <OrganizationSettings initialOrganization={organization} />;
}
