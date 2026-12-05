import * as React from "react"

import { cn } from "@/lib/utils"

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-ink bg-raise text-ink flex min-w-0 flex-col border-(length:--rule) font-(family-name:--f-body) shadow-[4px_4px_0_var(--ink)]",
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1.5 px-4 pt-4 pb-3", className)} {...props} />
}

export function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("spotcheck-heading text-2xl leading-none", className)} {...props} />
}

export function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-mute text-[13.5px]", className)} {...props} />
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex-1 px-4 pb-4", className)} {...props} />
}

/** Sits under a rule at the bottom, for actions and metadata. */
export function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-ink text-mute flex flex-wrap items-center gap-3 border-t-(length:--rule) px-4 py-3 font-(family-name:--f-mono) text-[11px] tracking-[.06em] uppercase",
        className,
      )}
      {...props}
    />
  )
}
