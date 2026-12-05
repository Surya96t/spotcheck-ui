import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/spotcheck/components/spotcheck/alert-dialog"
import { Button } from "@/registry/spotcheck/components/spotcheck/button"

export function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button />}>Delete eval set</AlertDialogTrigger>
      <AlertDialogContent
        title="Delete support-v3?"
        description="All 240 cases and their 18 runs go with it. This can't be undone."
      >
        <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
        <AlertDialogClose render={<Button variant="ink" className="bg-bad text-paper" />}>Delete</AlertDialogClose>
      </AlertDialogContent>
    </AlertDialog>
  )
}
