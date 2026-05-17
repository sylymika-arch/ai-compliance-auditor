"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  FileSearch,
  FileText,
  GitBranch,
  LayoutDashboard,
  LayoutGrid,
  Building2,
  Paperclip,
  Settings2,
  Shield,
  ShieldCheck,
} from "lucide-react";

const workspaceItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/organization", label: "Organization", icon: Building2 },
  { href: "/systems", label: "Systems", icon: ShieldCheck },
  { href: "/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/reports", label: "Reports", icon: FileSearch },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

function navLinkClass(isActive: boolean) {
  return `flex items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
    isActive
      ? "border-border bg-surface text-foreground"
      : "border-transparent text-muted-text hover:border-border hover:bg-surface hover:text-foreground"
  }`;
}

export function Sidebar() {
  const pathname = usePathname();
  const [systemName, setSystemName] = useState<string>("AI System");

  const systemMatch = pathname.match(/\/systems\/([^/]+)/);
  const systemId = systemMatch?.[1];
  const isInsideSystem = !!systemId && systemId !== "new";

  useEffect(() => {
    if (!isInsideSystem || !systemId) return;
    try {
      const systems = JSON.parse(
        localStorage.getItem("auditai_systems") ?? "[]",
      ) as { id: string; name: string }[];
      const found = systems.find((s) => s.id === systemId);
      setSystemName(found?.name ?? "AI System");
    } catch {
      setSystemName("AI System");
    }
  }, [systemId, isInsideSystem]);

  const auditSteps = isInsideSystem
    ? [
        { href: `/systems/${systemId}`, label: "Overview", icon: LayoutGrid },
        {
          href: `/systems/${systemId}/assess`,
          label: "Risk Assessment",
          icon: Shield,
        },
        {
          href: `/systems/${systemId}/mapping`,
          label: "Compliance Mapping",
          icon: GitBranch,
        },
        {
          href: `/systems/${systemId}/evidence`,
          label: "Evidence",
          icon: Paperclip,
        },
        {
          href: `/systems/${systemId}/report`,
          label: "Audit Report",
          icon: FileText,
        },
      ]
    : [];

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-border bg-background/70 px-4 py-6 backdrop-blur lg:block">
      <div className="space-y-2">
        <p className="px-3 font-mono text-xs uppercase tracking-[0.24em] text-primary">
          Workspace
        </p>
        {workspaceItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/systems"
              ? pathname === "/systems" || pathname === "/systems/new" || isInsideSystem
              : pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(item.href));

          return (
            <div key={item.href}>
              <Link href={item.href} className={navLinkClass(isActive)}>
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
              {item.href === "/systems" && isInsideSystem && (
                <div className="mt-1 space-y-0.5">
                  <p className="truncate py-1 pl-9 pr-3 text-xs font-medium text-muted-text">
                    {systemName}
                  </p>
                  {auditSteps.map((step) => {
                    const StepIcon = step.icon;
                    const isStepActive = pathname === step.href;
                    return (
                      <Link
                        key={step.href}
                        href={step.href}
                        className={`flex items-center gap-3 rounded-xl border py-2 pl-9 pr-3 text-sm transition ${
                          isStepActive
                            ? "border-border bg-surface text-foreground"
                            : "border-transparent text-muted-text hover:border-border hover:bg-surface hover:text-foreground"
                        }`}
                      >
                        <StepIcon className="h-3.5 w-3.5" />
                        {step.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
