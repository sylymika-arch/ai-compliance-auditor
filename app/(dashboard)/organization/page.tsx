import { OrganizationClientBoundary } from "@/components/organization/OrganizationClientBoundary";

export default function OrganizationPage() {
  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">
          Governance profile
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Organization</h1>
      </div>
      <OrganizationClientBoundary />
    </div>
  );
}
