import * as React from "react";

import { cn } from "@/lib/utils";

export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex w-fit items-center rounded-lg border border-border px-2.5 py-1 font-mono text-xs uppercase tracking-[0.18em]",
        className,
      )}
      {...props}
    />
  );
}
