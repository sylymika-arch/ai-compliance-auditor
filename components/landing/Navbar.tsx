import Link from "next/link";
import { Shield } from "lucide-react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from "@/components/ui/navigation-menu";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#frameworks", label: "Frameworks" },
];

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/30 bg-primary-glow">
            <Shield className="h-4 w-4 text-primary" />
          </span>
          <span className="text-base font-semibold tracking-tight text-foreground">AuditAI</span>
        </Link>

        <div className="flex items-center gap-3 md:gap-8">
          <div className="hidden md:block">
            <NavigationMenu>
              <NavigationMenuList>
                {links.map((link) => (
                  <NavigationMenuItem key={link.href}>
                    <Link
                      href={link.href}
                      className="px-3 py-2 text-sm text-muted-text hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <ThemeToggle />

          <div className="hidden md:block">
            <Button asChild>
              <Link href="/dashboard">Start Audit</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
