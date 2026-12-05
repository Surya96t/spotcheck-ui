import * as React from "react"

import { cn } from "@/lib/utils"

export type Crumb = { label: string; href?: string }

type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** The path from the top, ending with the current page. The last crumb is never a link. */
  items: Crumb[]
  /** What renders the links, such as Next's `Link`. Defaults to a plain `a`. */
  linkAs?: React.ElementType
}

export function Breadcrumb({ items, linkAs: LinkAs = "a", className, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("font-(family-name:--f-mono)", className)} {...props}>
      <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[.12em] uppercase">
        {items.map((crumb, index) => {
          const current = index === items.length - 1
          return (
            <li key={`${index}-${crumb.label}`} className="flex min-w-0 items-center gap-2">
              {index > 0 && (
                <span aria-hidden className="text-mute">
                  /
                </span>
              )}
              {current || !crumb.href ? (
                <span
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "max-w-[28ch] truncate",
                    current ? "bg-ink text-paper px-1.5 py-0.5" : "text-mute",
                  )}
                >
                  {crumb.label}
                </span>
              ) : (
                <LinkAs
                  href={crumb.href}
                  className="spotcheck-focus text-mute hover:text-ink max-w-[28ch] truncate underline decoration-[1.5px] underline-offset-3"
                >
                  {crumb.label}
                </LinkAs>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
