"use client";

import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Label({
  variant,
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & {
  variant?: "default" | "caption" | "regular";
}) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        "data-[error=true]:text-destructive",
        variant === "caption" && "text-muted-foreground",
        variant === "regular" && "font-normal",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
