import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "@/registry/spotcheck/components/spotcheck/alert"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/registry/spotcheck/components/spotcheck/alert-dialog"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/registry/spotcheck/components/spotcheck/card"
import { Empty } from "@/registry/spotcheck/components/spotcheck/empty"
import { Separator } from "@/registry/spotcheck/components/spotcheck/separator"
import { Spinner } from "@/registry/spotcheck/components/spotcheck/spinner"

describe("Alert", () => {
  it("interrupts for warn and bad, and waits for info and ok", () => {
    render(
      <>
        <Alert tone="bad">
          <AlertTitle>Eval failed</AlertTitle>
          <AlertDescription>12 cases timed out.</AlertDescription>
        </Alert>
        <Alert tone="ok">Passed</Alert>
      </>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("failEval failed12 cases timed out.")
    expect(screen.getByRole("status")).toHaveTextContent("Passed")
  })

  it("takes a role and tag override", () => {
    render(
      <Alert tone="warn" role="note" tag="drift">
        Watch it
      </Alert>,
    )
    expect(screen.getByRole("note")).toHaveTextContent("driftWatch it")
  })
})

describe("AlertDialog", () => {
  it("opens as an alertdialog named by its title and closes on Cancel", async () => {
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent title="Delete support-v3?" description="This can't be undone.">
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose>Confirm</AlertDialogClose>
        </AlertDialogContent>
      </AlertDialog>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Delete" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Delete support-v3?" })
    expect(dialog).toHaveAccessibleDescription("This can't be undone.")
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus())
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument())
  })
})

describe("Spinner", () => {
  it("is a status named by its label, with the square hidden", () => {
    const { container } = render(<Spinner label="Grading" hideLabel />)
    expect(screen.getByRole("status")).toHaveTextContent("Grading")
    expect(screen.getByText("Grading")).toHaveClass("sr-only", "motion-reduce:not-sr-only")
    expect(container.querySelector("[data-spinner]")).toHaveAttribute("aria-hidden")
    expect(container.querySelector("[data-spinner]")).toHaveClass("motion-reduce:animate-none")
  })
})

describe("Empty", () => {
  it("prints the title, description and actions, and hides the icon", () => {
    const { container } = render(
      <Empty icon="∅" title="No runs yet" description="Start one.">
        <button type="button">Start a run</button>
      </Empty>,
    )
    expect(screen.getByText("No runs yet")).toBeInTheDocument()
    expect(screen.getByText("Start one.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Start a run" })).toBeInTheDocument()
    expect(container.querySelector("[aria-hidden]")).toHaveTextContent("∅")
  })
})

describe("Card", () => {
  it("renders its parts in order", () => {
    const { container } = render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>R-2041</CardTitle>
        </CardHeader>
        <CardContent>Score 0.912</CardContent>
        <CardFooter>4 Dec</CardFooter>
      </Card>,
    )
    expect(container.firstChild).toHaveTextContent("R-2041Score 0.9124 Dec")
  })
})

describe("Separator", () => {
  it("has the separator role and orientation", () => {
    render(
      <>
        <Separator />
        <Separator orientation="vertical" />
      </>,
    )
    const [across, down] = screen.getAllByRole("separator")
    expect(across).toHaveAttribute("aria-orientation", "horizontal")
    expect(down).toHaveAttribute("aria-orientation", "vertical")
  })

  it("is named by its label", () => {
    render(<Separator label="Earlier runs" />)
    expect(screen.getByRole("separator", { name: "Earlier runs" })).toBeInTheDocument()
  })
})
