import * as React from "react"

import { cn } from "@/lib/utils"

type LabelProps = React.ComponentProps<"label"> & {
  /** Prints a mark after the text. Set `required` on the control too. */
  required?: boolean
  /** Printed after the text in the mute colour, for a unit or "optional". */
  hint?: React.ReactNode
}

/** A mono label in the kit's field style, for controls outside a Field. */
export function Label({ required, hint, className, children, ...props }: LabelProps) {
  return (
    <label
      className={cn("spotcheck-label inline-flex items-baseline gap-1.5", className)}
      {...props}
    >
      <span className="text-ink">{children}</span>
      {required && (
        <span aria-hidden className="text-bad">
          *
        </span>
      )}
      {hint && <span className="tabular-nums">{hint}</span>}
    </label>
  )
}
