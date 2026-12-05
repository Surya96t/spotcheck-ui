"use client"

import * as React from "react"
import { Accordion as BaseAccordion } from "@base-ui/react/accordion"

import { cn } from "@/lib/utils"

/** Marks this accordion's own triggers, so arrow keys skip any accordion nested inside a panel. */
const TRIGGER_ATTR = "data-spotcheck-accordion-trigger"

type ClassName = { className?: string }

/** Moves focus between triggers with the arrow keys, Home and End, wrapping at the ends. */
function moveFocus(event: React.KeyboardEvent<HTMLDivElement>) {
  const root = event.currentTarget
  const target = event.target as HTMLElement
  if (!target.hasAttribute(TRIGGER_ATTR)) return
  const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>(`[${TRIGGER_ATTR}]`)).filter(
    (trigger) => trigger.closest("[data-spotcheck-accordion]") === root && !trigger.disabled,
  )
  const index = triggers.indexOf(target as HTMLButtonElement)
  if (index === -1) return
  const last = triggers.length - 1
  const targets: Record<string, number> = {
    ArrowDown: index === last ? 0 : index + 1,
    ArrowUp: index === 0 ? last : index - 1,
    Home: 0,
    End: last,
  }
  const next = targets[event.key]
  if (next === undefined) return
  event.preventDefault()
  triggers[next]?.focus()
}

export function Accordion({ className, onKeyDown, ...props }: Omit<BaseAccordion.Root.Props, "className"> & ClassName) {
  return (
    <BaseAccordion.Root
      data-spotcheck-accordion=""
      onKeyDown={(event) => {
        onKeyDown?.(event)
        moveFocus(event)
      }}
      className={cn("border-ink border-t-(length:--rule) font-(family-name:--f-body)", className)}
      {...props}
    />
  )
}

export function AccordionItem({ className, ...props }: Omit<BaseAccordion.Item.Props, "className"> & ClassName) {
  return <BaseAccordion.Item className={cn("border-ink border-b-(length:--rule)", className)} {...props} />
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<BaseAccordion.Trigger.Props, "className"> & ClassName) {
  return (
    <BaseAccordion.Header className="m-0">
      <BaseAccordion.Trigger
        {...{ [TRIGGER_ATTR]: "" }}
        className={cn(
          "spotcheck-heading spotcheck-focus group hover:bg-wash flex w-full cursor-pointer items-center justify-between gap-3 px-1 py-3 text-left text-lg leading-tight -outline-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-45",
          className,
        )}
        {...props}
      >
        <span className="min-w-0">{children}</span>
        <span
          aria-hidden
          className="border-ink flex size-6 flex-none items-center justify-center border-(length:--rule) font-(family-name:--f-mono) text-sm leading-none transition-transform duration-200 group-data-panel-open:rotate-45 motion-reduce:transition-none"
        >
          +
        </span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  )
}

export function AccordionPanel({
  className,
  children,
  ...props
}: Omit<BaseAccordion.Panel.Props, "className"> & ClassName) {
  return (
    <BaseAccordion.Panel
      className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("px-1 pb-4 text-sm", className)}>{children}</div>
    </BaseAccordion.Panel>
  )
}
