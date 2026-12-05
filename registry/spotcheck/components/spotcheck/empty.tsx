import * as React from "react"

import { cn } from "@/lib/utils"

type EmptyProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  /** Says why it's empty and what to do next. */
  description?: React.ReactNode
  /** A small glyph or svg, set in a ruled square. */
  icon?: React.ReactNode
  /** One or two buttons or links. */
  children?: React.ReactNode
}

export function Empty({ title, description, icon, className, children, ...props }: EmptyProps) {
  return (
    <div
      className={cn(
        "border-ink flex min-w-0 flex-col items-center gap-3 border-(length:--rule) border-dashed px-5 py-10 text-center font-(family-name:--f-body)",
        className,
      )}
      {...props}
    >
      {icon && (
        <div
          aria-hidden
          className="border-ink bg-paper text-ink mb-1 grid size-12 place-items-center border-(length:--rule) font-(family-name:--f-mono) text-lg shadow-[4px_4px_0_var(--ink)] [&_svg]:size-5"
        >
          {icon}
        </div>
      )}
      <div className="spotcheck-heading text-2xl leading-none">{title}</div>
      {description && <div className="text-mute max-w-sm text-sm">{description}</div>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
