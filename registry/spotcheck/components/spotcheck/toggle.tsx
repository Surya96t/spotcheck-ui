"use client"

import { Toggle as BaseToggle } from "@base-ui/react/toggle"

import { cn } from "@/lib/utils"

const BASE =
  "spotcheck-focus border-ink text-ink inline-flex cursor-pointer items-center justify-center gap-1.5 border-(length:--rule) font-(family-name:--f-mono) font-semibold tracking-[.06em] uppercase data-disabled:cursor-not-allowed data-disabled:opacity-45 data-pressed:bg-ink data-pressed:text-paper [&_svg]:size-3.5 [&_svg]:flex-none"

const SIZES = {
  sm: "min-h-7 min-w-7 px-2 py-1 text-[11px]",
  md: "min-h-9 min-w-9 px-3 py-1.5 text-xs",
}

export type ToggleSize = keyof typeof SIZES

/** The toggle's classes, shared with ToggleGroupItem. */
export function toggleClass(size: ToggleSize = "md", className?: string) {
  return cn(BASE, SIZES[size], className)
}

type ToggleProps = Omit<BaseToggle.Props, "className"> & {
  size?: ToggleSize
  className?: string
}

export function Toggle({ size = "md", className, ...props }: ToggleProps) {
  return <BaseToggle className={toggleClass(size, cn("bg-paper", className))} {...props} />
}
