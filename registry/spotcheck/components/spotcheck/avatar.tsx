"use client"

import * as React from "react"
import { Avatar as BaseAvatar } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

const SIZES = {
  sm: "size-7 text-[10px]",
  md: "size-10 text-xs",
  lg: "size-14 text-base",
} as const

/** Up to two initials: first and last word, or the first two letters of a single word. */
export function initials(name: string) {
  const words = name.trim().split(/[\s._-]+/).filter(Boolean)
  if (words.length === 0) return "?"
  const first = words[0] ?? ""
  const last = words.length > 1 ? (words.at(-1) ?? "") : ""
  return (last ? `${first[0]}${last[0]}` : first.slice(0, 2)).toUpperCase()
}

type AvatarProps = Omit<BaseAvatar.Root.Props, "className" | "children"> & {
  /** The person or agent. Used for the image's alt text and the initials. */
  name: string
  src?: string
  size?: keyof typeof SIZES
  className?: string
}

export function Avatar({ name, src, size = "md", className, ...props }: AvatarProps) {
  return (
    <BaseAvatar.Root
      className={cn(
        "border-ink bg-wash text-ink relative inline-flex flex-none items-center justify-center overflow-hidden border-(length:--rule) align-middle select-none",
        SIZES[size],
        className,
      )}
      {...props}
    >
      {src && <BaseAvatar.Image src={src} alt={name} className="size-full object-cover" />}
      <BaseAvatar.Fallback
        role="img"
        aria-label={name}
        className="font-(family-name:--f-mono) leading-none font-semibold tracking-[.06em]"
      >
        {initials(name)}
      </BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}

/** Overlaps avatars into a stack, each one ruled off from the next. */
export function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex items-center [&>*+*]:-ml-2", className)} {...props} />
}
