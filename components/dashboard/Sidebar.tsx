import Link from "next/link";
import {
  ClipboardList,
  FileSearch,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
} from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/systems", label: "Systems", icon: ShieldCheck },
  {
    href: "/systems/sys-001/assess",
    label: "Assessments",
    icon: ClipboardList,
  },
  { href: "/systems/sys-001/report", label: "Reports", icon: FileSearch },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

export function Sidebar() {
  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-border bg-background/70 px-4 py-6 backdrop-blur lg:block">
      <div className="space-y-2">
        <p className="px-3 font-mono text-xs uppercase tracking-[0.24em] text-primary">
          Workspace
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm text-muted-text transition hover:border-border hover:bg-surface hover:text-foreground"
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
