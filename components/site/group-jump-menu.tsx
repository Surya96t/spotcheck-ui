"use client"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/spotcheck/components/spotcheck/dropdown-menu"

type Jump = { id: string; name: string; count: number }

/** A group link in the sticky bar that also opens a list of the group's sets. */
export function GroupJumpMenu({ group, sets, className }: { group: Jump; sets: Jump[]; className: string }) {
  const item =
    "data-highlighted:bg-accent-ink data-highlighted:text-on-accent flex items-center justify-between gap-6 px-3.5 py-2 font-(family-name:--f-mono) text-xs tracking-[.08em] uppercase"

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className={`${className} data-popup-open:bg-ink data-popup-open:text-paper cursor-pointer`}>
        {group.name}
        <span className="opacity-60">{group.count}</span>
        <span aria-hidden>▾</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="shadow-[6px_6px_0_var(--accent-ink)]">
        <DropdownMenuItem render={<a href={`#${group.id}`} />} className={`${item} border-ink border-b-(length:--rule)`}>
          All {group.name}
          <span className="opacity-60">{group.count}</span>
        </DropdownMenuItem>
        {sets.map((set) => (
          <DropdownMenuItem key={set.id} render={<a href={`#${group.id}-${set.id}`} />} className={item}>
            {set.name}
            <span className="opacity-60">{set.count}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
