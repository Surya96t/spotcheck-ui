import * as React from "react"

import { cn } from "@/lib/utils"

const TONES = {
  info: { bar: "border-l-accent-ink", text: "text-accent-ink", tag: "info", role: "status" },
  ok: { bar: "border-l-ok", text: "text-ok", tag: "ok", role: "status" },
  warn: { bar: "border-l-warn", text: "text-warn", tag: "warn", role: "alert" },
  bad: { bar: "border-l-bad", text: "text-bad", tag: "fail", role: "alert" },
} as const

export type AlertTone = keyof typeof TONES

type AlertProps = React.ComponentProps<"div"> & {
  /** Sets the colour and the role: warn and bad interrupt as an alert, info and ok wait as a status. */
  tone?: AlertTone
  /** Replaces the printed tag, such as "info" or "fail". */
  tag?: React.ReactNode
}

export function Alert({ tone = "info", tag, role, className, children, ...props }: AlertProps) {
  const style = TONES[tone]

  return (
    <div
      role={role ?? style.role}
      data-tone={tone}
      className={cn(
        "border-ink bg-paper text-ink flex min-w-0 gap-3 border-(length:--rule) border-l-[6px] px-3.5 py-3 font-(family-name:--f-body) text-sm",
        style.bar,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "inline-flex h-5 flex-none items-center gap-1.5 font-(family-name:--f-mono) text-[11px] tracking-[.08em] uppercase before:size-2 before:bg-current before:content-['']",
          style.text,
        )}
      >
        {tag ?? style.tag}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
    </div>
  )
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("spotcheck-heading text-lg leading-tight", className)} {...props} />
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-mute text-[13.5px]", className)} {...props} />
}

/** A row of buttons or links under the description. */
export function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mt-2 flex flex-wrap gap-3", className)} {...props} />
}
