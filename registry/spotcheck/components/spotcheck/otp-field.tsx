"use client"

import * as React from "react"
import { Field as BaseField } from "@base-ui/react/field"
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field"

import { cn } from "@/lib/utils"

const CELL =
  "border-ink bg-paper text-ink focus:border-accent-ink focus:bg-raise data-filled:bg-raise data-invalid:border-bad size-11 min-w-0 flex-none border-(length:--rule) text-center font-(family-name:--f-mono) text-xl font-semibold tabular-nums caret-(--accent-ink) outline-none data-disabled:opacity-45 sm:size-12"

type OtpFieldProps = Omit<
  BaseOTPField.Root.Props,
  "className" | "children" | "length" | "render" | "aria-labelledby"
> & {
  /** Names the whole code. Each cell after the first is read as "Digit 2 of 6" and so on. */
  label: string
  /** The number of cells. */
  length?: number
  /** Cells per block. A rule is printed between blocks, so 6 reads as 3 + 3. */
  groupSize?: number
  /** Printed opposite the label. */
  hint?: React.ReactNode
  /** Says how to fix the problem. Setting it marks the field invalid. */
  error?: string
  className?: string
}

/** Splits `length` cells into blocks of `size`, for the gaps between them. */
export function otpBlocks(length: number, size: number) {
  const step = size > 0 ? size : length
  const blocks: number[][] = []
  for (let start = 0; start < length; start += step) {
    blocks.push(Array.from({ length: Math.min(step, length - start) }, (_, offset) => start + offset))
  }
  return blocks
}

export function OtpField({
  label,
  length = 6,
  groupSize = 3,
  hint,
  error,
  className,
  ...props
}: OtpFieldProps) {
  const blocks = otpBlocks(length, groupSize)

  return (
    <BaseField.Root
      invalid={Boolean(error)}
      className={cn("flex w-fit max-w-full min-w-0 flex-col gap-1.5 font-(family-name:--f-body)", className)}
    >
      <div className="flex justify-between gap-3">
        <BaseField.Label className="spotcheck-label">{label}</BaseField.Label>
        {hint && <BaseField.Description className="spotcheck-label tabular-nums">{hint}</BaseField.Description>}
      </div>
      <BaseOTPField.Root length={length} className="flex items-center gap-1.5" {...props}>
        {blocks.map((block, blockIndex) => (
          <React.Fragment key={blockIndex}>
            {blockIndex > 0 && <span aria-hidden className="bg-ink mx-0.5 h-0.5 w-2.5 flex-none" />}
            {block.map((index) => (
              <BaseOTPField.Input
                key={index}
                className={CELL}
                aria-label={index === 0 ? undefined : `Digit ${index + 1} of ${length}`}
              />
            ))}
          </React.Fragment>
        ))}
      </BaseOTPField.Root>
      {error && (
        <BaseField.Error match className="text-bad font-(family-name:--f-mono) text-[11.5px]">
          {error}
        </BaseField.Error>
      )}
    </BaseField.Root>
  )
}
