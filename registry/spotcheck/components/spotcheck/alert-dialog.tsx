"use client"

import * as React from "react"
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog"

import { cn } from "@/lib/utils"

export const AlertDialog = BaseAlertDialog.Root
export const AlertDialogTrigger = BaseAlertDialog.Trigger
export const AlertDialogClose = BaseAlertDialog.Close

type AlertDialogContentProps = Omit<BaseAlertDialog.Popup.Props, "className" | "title" | "children"> & {
  title: string
  /** Says what happens and whether it can be undone. */
  description?: string
  /** The buttons: a Cancel close and the action. */
  children?: React.ReactNode
  className?: string
}

export function AlertDialogContent({ title, description, className, children, ...props }: AlertDialogContentProps) {
  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className="fixed inset-0 z-50 bg-[color-mix(in_srgb,var(--ink)_30%,transparent)]" />
      <BaseAlertDialog.Popup
        className={cn(
          "border-ink bg-paper text-ink fixed top-[18dvh] left-1/2 z-50 max-h-[72dvh] w-[min(440px,calc(100vw-2rem))] -translate-x-1/2 overflow-auto border-(length:--rule) p-5 font-(family-name:--f-body) shadow-[8px_8px_0_var(--ink)] transition-[translate,opacity] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-40 motion-reduce:transition-none",
          className,
        )}
        {...props}
      >
        <BaseAlertDialog.Title className="spotcheck-heading text-2xl leading-none">{title}</BaseAlertDialog.Title>
        {description && (
          <BaseAlertDialog.Description className="text-mute mt-2 text-sm">{description}</BaseAlertDialog.Description>
        )}
        {children && <div className="mt-5 flex flex-wrap justify-end gap-3">{children}</div>}
      </BaseAlertDialog.Popup>
    </BaseAlertDialog.Portal>
  )
}
