"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  FileSearch,
  LayoutDashboard,
  Building2,
  Settings2,
  ShieldCheck,
} from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/organization", label: "Organization", icon: Building2 },
  { href: "/systems", label: "Systems", icon: ShieldCheck },
  { href: "/assessments", label: "Assessments", icon: ClipboardList },
  { href: "/reports", label: "Reports", icon: FileSearch },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-border bg-background/70 px-4 py-6 backdrop-blur lg:block">
      <div className="space-y-2">
        <p className="px-3 font-mono text-xs uppercase tracking-[0.24em] text-primary">
          Workspace
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                isActive
                  ? "border-border bg-surface text-foreground"
                  : "border-transparent text-muted-text hover:border-border hover:bg-surface hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
