import type { Metadata } from "next";

import "./globals.css";
import { Navbar } from "@/components/landing/Navbar";
import { RouteGuard } from "@/components/organization/RouteGuard";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

export const metadata: Metadata = {
  title: "AuditAI",
  description:
    "AuditAI helps teams inventory AI systems, assess risks, map controls, collect evidence, and generate audit reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <ThemeProvider>
          <RouteGuard>
            <Navbar />
            {children}
          </RouteGuard>
        </ThemeProvider>
      </body>
    </html>
  );
}
