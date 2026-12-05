import * as React from "react"

import { cn } from "@/lib/utils"

const SIZES = { sm: "size-3.5", md: "size-5", lg: "size-8" }

type SpinnerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Read out as the status, and printed unless hideLabel is set. */
  label?: string
  /** Keeps the label for screen readers only. It still shows under reduced motion, where the square stands still. */
  hideLabel?: boolean
  size?: keyof typeof SIZES
}

export function Spinner({ label = "Loading", hideLabel = false, size = "md", className, ...props }: SpinnerProps) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2 font-(family-name:--f-mono) text-[11px] tracking-[.08em] uppercase",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        data-spinner=""
        className={cn(
          "border-ink border-t-accent-ink border-r-accent-ink inline-block flex-none animate-spin border-(length:--rule) [animation-duration:900ms] [animation-timing-function:steps(8)] motion-reduce:animate-none",
          SIZES[size],
        )}
      />
      <span className={cn(hideLabel && "sr-only motion-reduce:not-sr-only")}>{label}</span>
    </span>
  )
}
