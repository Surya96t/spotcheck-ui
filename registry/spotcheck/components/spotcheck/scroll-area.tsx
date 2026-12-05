"use client"

import * as React from "react"
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area"

import { cn } from "@/lib/utils"

const SCROLLBAR =
  "border-ink bg-paper flex border-(length:--rule) data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:border-b-0 data-[orientation=horizontal]:border-x-0 data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:border-y-0 data-[orientation=vertical]:border-r-0"

type ScrollAreaProps = Omit<BaseScrollArea.Root.Props, "className" | "children"> & {
  children?: React.ReactNode
  /** Which scrollbars to draw. The content still scrolls both ways if it overflows. */
  orientation?: "vertical" | "horizontal" | "both"
  /** Names the scrolling region, so screen readers announce it when it takes focus. */
  label?: string
  className?: string
  /** Classes for the inner viewport, such as padding. */
  viewportClassName?: string
}

export function ScrollArea({
  children,
  orientation = "vertical",
  label,
  className,
  viewportClassName,
  ...props
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      className={cn("border-ink bg-paper relative flex overflow-hidden border-(length:--rule)", className)}
      {...props}
    >
      <BaseScrollArea.Viewport
        role={label ? "region" : undefined}
        aria-label={label}
        className={cn(
          "spotcheck-focus h-full w-full overscroll-contain -outline-offset-2",
          viewportClassName,
        )}
      >
        {children}
      </BaseScrollArea.Viewport>
      {orientation !== "horizontal" && (
        <BaseScrollArea.Scrollbar orientation="vertical" className={SCROLLBAR}>
          <BaseScrollArea.Thumb className="bg-ink w-full" />
        </BaseScrollArea.Scrollbar>
      )}
      {orientation !== "vertical" && (
        <BaseScrollArea.Scrollbar orientation="horizontal" className={SCROLLBAR}>
          <BaseScrollArea.Thumb className="bg-ink h-full" />
        </BaseScrollArea.Scrollbar>
      )}
      {orientation === "both" && <BaseScrollArea.Corner className="bg-ink" />}
    </BaseScrollArea.Root>
  )
}
