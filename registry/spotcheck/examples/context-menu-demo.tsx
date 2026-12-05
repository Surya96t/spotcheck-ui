"use client"

import * as React from "react"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/spotcheck/components/spotcheck/context-menu"

export function ContextMenuDemo() {
  const [last, setLast] = React.useState("Nothing yet")

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ContextMenu>
        <ContextMenuTrigger
          aria-label="Span search-docs, right-click for actions"
          className="border-ink bg-raise flex h-36 flex-col justify-end gap-1 border-(length:--rule) border-dashed p-3"
        >
          <span className="spotcheck-heading text-xl leading-none">span · search-docs</span>
          <span className="spotcheck-label">Right-click, long-press or Shift+F10</span>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem shortcut="⌘C" onClick={() => setLast("Copy span ID")}>
            Copy span ID
          </ContextMenuItem>
          <ContextMenuItem onClick={() => setLast("Open in trace")}>Open in trace</ContextMenuItem>
          <ContextMenuItem onClick={() => setLast("Replay from here")}>Replay from here</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem disabled>Delete span</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <span className="spotcheck-label" data-testid="context-menu-result">
        {last}
      </span>
    </div>
  )
}
