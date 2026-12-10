import * as React from "react"

import { cn } from "@/lib/utils"

const TONES = {
  live: { dot: "bg-accent-ink", word: "Live" },
  idle: { dot: "bg-(--mute)", word: "Idle" },
  failed: { dot: "bg-(--bad)", word: "Failed" },
}

type TestPingChipProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** What the status is about, e.g. "Eval run 418". */
  label: string
  tone?: keyof typeof TONES
}

/** A status chip: a dot that pulses while live, the state, and what it's about. */
export function TestPingChip({ label, tone = "live", className, ...props }: TestPingChipProps) {
  const { dot, word } = TONES[tone]
  return (
    <span
      role="status"
      className={cn(
        "inline-flex max-w-full items-center gap-2 border border-(--rule) px-2.5 py-1 font-(family-name:--f-mono) text-[11px] tracking-[.08em] whitespace-nowrap uppercase",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="relative inline-flex size-1.5 flex-none">
        {tone === "live" ? <span className={cn("absolute inset-0 animate-ping motion-reduce:hidden", dot)} /> : null}
        <span className={cn("relative inline-flex size-1.5", dot)} />
      </span>
      <span>{word}</span>
      <span className="truncate text-(--mute)">· {label}</span>
    </span>
  )
}
