"use client"

import { Toggle as BaseToggle } from "@base-ui/react/toggle"
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group"

import { cn } from "@/lib/utils"

const ITEM =
  "spotcheck-focus text-ink bg-paper inline-flex cursor-pointer items-center justify-center gap-1.5 font-(family-name:--f-mono) font-semibold tracking-[.06em] uppercase data-disabled:cursor-not-allowed data-disabled:opacity-45 data-pressed:bg-ink data-pressed:text-paper [&_svg]:size-3.5 [&_svg]:flex-none"

const SIZES = {
  sm: "min-h-7 min-w-7 px-2 py-1 text-[11px]",
  md: "min-h-9 min-w-9 px-3 py-1.5 text-xs",
}

type ToggleGroupProps = Omit<BaseToggleGroup.Props, "className" | "aria-label"> & {
  /** Names the group for screen readers. */
  label: string
  className?: string
}

/** A row of toggles sharing one border. Pass `multiple` to let more than one stay pressed. */
export function ToggleGroup({ label, orientation = "horizontal", className, ...props }: ToggleGroupProps) {
  return (
    <BaseToggleGroup
      aria-label={label}
      orientation={orientation}
      className={cn(
        "border-ink group/toggles inline-flex w-fit border-(length:--rule)",
        orientation === "vertical" && "flex-col",
        className,
      )}
      {...props}
    />
  )
}

type ToggleGroupItemProps = Omit<BaseToggle.Props, "className"> & {
  size?: keyof typeof SIZES
  className?: string
}

export function ToggleGroupItem({ size = "md", className, ...props }: ToggleGroupItemProps) {
  return (
    <BaseToggle
      className={cn(
        ITEM,
        SIZES[size],
        "border-ink group-data-[orientation=horizontal]/toggles:border-l-(length:--rule) group-data-[orientation=horizontal]/toggles:first:border-l-0 group-data-[orientation=vertical]/toggles:justify-start group-data-[orientation=vertical]/toggles:border-t-(length:--rule) group-data-[orientation=vertical]/toggles:first:border-t-0",
        className,
      )}
      {...props}
    />
  )
}
