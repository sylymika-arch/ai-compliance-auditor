"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { readOrganization } from "@/lib/storage/organization";

const PUBLIC_PATHS = new Set(["/", "/onboarding"]);

export function RouteGuard({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const organization = readOrganization();
    const hasOrganization = Boolean(organization);
    const isPublicPath = PUBLIC_PATHS.has(pathname);

    if (!hasOrganization && !isPublicPath) {
      router.replace("/onboarding");
      return;
    }

    if (hasOrganization && pathname === "/onboarding") {
      router.replace("/dashboard");
      return;
    }

    setReady(true);
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 pt-16">
        <div className="rounded-xl border border-border bg-surface px-6 py-4 font-mono text-xs uppercase tracking-[0.2em] text-muted-text">
          Loading workspace
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
