"use client"

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu"

import { cn } from "@/lib/utils"

export const ContextMenu = BaseContextMenu.Root

type ClassName = { className?: string }

/** The area that opens the menu on right-click, long-press, Shift+F10 or the menu key. It takes focus so the keys work. */
export function ContextMenuTrigger({
  className,
  tabIndex = 0,
  ...props
}: Omit<BaseContextMenu.Trigger.Props, "className"> & ClassName) {
  return (
    <BaseContextMenu.Trigger
      tabIndex={tabIndex}
      className={cn("spotcheck-focus data-popup-open:outline-accent-ink select-none data-popup-open:outline-2", className)}
      {...props}
    />
  )
}

export function ContextMenuContent({ className, ...props }: Omit<BaseContextMenu.Popup.Props, "className"> & ClassName) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className="z-50">
        <BaseContextMenu.Popup
          className={cn(
            "border-ink bg-paper text-ink min-w-48 border-(length:--rule) py-1 font-(family-name:--f-body) shadow-[6px_6px_0_var(--ink)] outline-none",
            className,
          )}
          {...props}
        />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  )
}

export function ContextMenuItem({
  className,
  shortcut,
  children,
  ...props
}: Omit<BaseContextMenu.Item.Props, "className"> & ClassName & { /** A key hint shown at the right, such as "⌘C". */ shortcut?: string }) {
  return (
    <BaseContextMenu.Item
      className={cn(
        "data-highlighted:bg-ink data-highlighted:text-paper data-disabled:text-mute flex cursor-pointer items-center justify-between gap-6 px-3 py-1.5 text-sm outline-none data-disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      {children}
      {shortcut && (
        <span aria-hidden className="font-(family-name:--f-mono) text-[10.5px] tracking-[.12em] uppercase opacity-70">
          {shortcut}
        </span>
      )}
    </BaseContextMenu.Item>
  )
}

export function ContextMenuSeparator() {
  return <div role="separator" className="bg-ink my-1 h-0.5" />
}
