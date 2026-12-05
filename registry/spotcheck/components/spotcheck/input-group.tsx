"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/spotcheck/components/spotcheck/button"
import { Input } from "@/registry/spotcheck/components/spotcheck/field"

type InputGroupProps = React.ComponentProps<"div">

/** One ruled box holding an input and the addons before and after it. */
export function InputGroup({ className, ...props }: InputGroupProps) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        "border-ink bg-paper has-[input:focus-visible]:outline-accent-ink has-[[data-invalid]]:border-bad flex w-full min-w-0 items-stretch border-(length:--rule) font-(family-name:--f-body) has-[input:disabled]:opacity-45 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

type InputGroupAddonProps = React.ComponentProps<"div"> & {
  /** Which side of the input the addon sits on, for its dividing rule. */
  align?: "start" | "end"
}

/** Text such as "https://", an icon or a Kbd beside the input. Pressing it focuses the input. */
export function InputGroupAddon({ align = "start", className, onMouseDown, ...props }: InputGroupAddonProps) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "text-mute bg-wash border-ink flex flex-none cursor-text items-center gap-1.5 px-2.5 font-(family-name:--f-mono) text-xs whitespace-nowrap select-none [&_svg]:size-4 [&_svg]:flex-none",
        align === "start" ? "border-r-(length:--rule)" : "border-l-(length:--rule)",
        className,
      )}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        if (event.defaultPrevented || (event.target as HTMLElement).closest("button, a, input")) return
        // Keeps focus off the addon and sends it to the input instead.
        event.preventDefault()
        event.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

/** Plain addons such as a unit read better without the wash. */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-mute font-(family-name:--f-mono) text-xs tabular-nums", className)} {...props} />
}

type InputGroupInputProps = React.ComponentProps<typeof Input>

export function InputGroupInput({ className, ...props }: InputGroupInputProps) {
  return (
    <Input
      className={cn(
        "min-w-0 flex-1 border-b-0 px-3 py-2 font-(family-name:--f-mono) text-sm [font-stretch:100%] outline-none",
        className,
      )}
      {...props}
    />
  )
}

type InputGroupButtonProps = React.ComponentProps<typeof Button>

/** A Button that sits flush inside the group's border, at the end. */
export function InputGroupButton({ className, ...props }: InputGroupButtonProps) {
  return (
    <Button
      className={cn(
        "border-ink flex-none border-0 border-l-(length:--rule) px-3 py-2 text-[11.5px] shadow-none enabled:active:translate-x-0 enabled:active:translate-y-0",
        className,
      )}
      {...props}
    />
  )
}
