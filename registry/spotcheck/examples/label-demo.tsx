"use client"

import * as React from "react"

import { Label } from "@/registry/spotcheck/components/spotcheck/label"

const CONTROL =
  "spotcheck-focus border-ink bg-paper text-ink w-full border-(length:--rule) px-2.5 py-1.5 font-(family-name:--f-mono) text-sm tabular-nums"

export function LabelDemo() {
  const id = React.useId()

  return (
    <div className="flex max-w-80 flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-name`} required>
          Eval name
        </Label>
        <input id={`${id}-name`} required defaultValue="refund-policy-v3" className={CONTROL} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-timeout`} hint="ms">
          Timeout
        </Label>
        <input id={`${id}-timeout`} type="number" defaultValue={30000} step={1000} className={CONTROL} />
      </div>
    </div>
  )
}
