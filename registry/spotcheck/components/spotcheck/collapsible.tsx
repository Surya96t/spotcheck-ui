"use client"

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible"

import { cn } from "@/lib/utils"

export const Collapsible = BaseCollapsible.Root

type ClassName = { className?: string }

export function CollapsibleTrigger({
  className,
  children,
  ...props
}: Omit<BaseCollapsible.Trigger.Props, "className"> & ClassName) {
  return (
    <BaseCollapsible.Trigger
      className={cn(
        "spotcheck-focus group border-ink bg-paper hover:bg-wash data-panel-open:bg-ink data-panel-open:text-paper inline-flex cursor-pointer items-center gap-2 border-(length:--rule) px-2.5 py-1.5 font-(family-name:--f-mono) text-[11px] tracking-[.12em] uppercase data-disabled:cursor-not-allowed data-disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="inline-block transition-transform duration-200 group-data-panel-open:rotate-90 motion-reduce:transition-none"
      >
        ▸
      </span>
      {children}
    </BaseCollapsible.Trigger>
  )
}

export function CollapsiblePanel({
  className,
  children,
  ...props
}: Omit<BaseCollapsible.Panel.Props, "className"> & ClassName) {
  return (
    <BaseCollapsible.Panel
      className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("pt-3 font-(family-name:--f-body) text-sm", className)}>{children}</div>
    </BaseCollapsible.Panel>
  )
}
