import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/spotcheck/components/spotcheck/accordion"
import { Avatar, AvatarGroup, initials } from "@/registry/spotcheck/components/spotcheck/avatar"
import { Breadcrumb } from "@/registry/spotcheck/components/spotcheck/breadcrumb"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/spotcheck/components/spotcheck/collapsible"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/spotcheck/components/spotcheck/context-menu"
import { ScrollArea } from "@/registry/spotcheck/components/spotcheck/scroll-area"

function ThreeSections() {
  return (
    <Accordion defaultValue={["a"]}>
      {["a", "b", "c"].map((value) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>Section {value}</AccordionTrigger>
          <AccordionPanel>Body {value}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

describe("Accordion", () => {
  it("opens the default section and toggles on press", () => {
    render(<ThreeSections />)
    const a = screen.getByRole("button", { name: "Section a" })
    const b = screen.getByRole("button", { name: "Section b" })
    expect(a).toHaveAttribute("aria-expanded", "true")
    expect(b).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(b)
    expect(b).toHaveAttribute("aria-expanded", "true")
    expect(a).toHaveAttribute("aria-expanded", "false")
  })

  it("moves focus with the arrow keys, Home and End", () => {
    render(<ThreeSections />)
    const [a, b, c] = ["a", "b", "c"].map((value) => screen.getByRole("button", { name: `Section ${value}` }))
    a!.focus()
    fireEvent.keyDown(a!, { key: "ArrowDown" })
    expect(b).toHaveFocus()
    fireEvent.keyDown(b!, { key: "End" })
    expect(c).toHaveFocus()
    fireEvent.keyDown(c!, { key: "ArrowDown" })
    expect(a).toHaveFocus()
    fireEvent.keyDown(a!, { key: "ArrowUp" })
    expect(c).toHaveFocus()
    fireEvent.keyDown(c!, { key: "Home" })
    expect(a).toHaveFocus()
  })
})

describe("Collapsible", () => {
  it("shows the panel when the trigger is pressed", () => {
    render(
      <Collapsible>
        <CollapsibleTrigger>Raw request</CollapsibleTrigger>
        <CollapsiblePanel>POST /v1/runs</CollapsiblePanel>
      </Collapsible>,
    )
    const trigger = screen.getByRole("button", { name: "Raw request" })
    expect(trigger).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("POST /v1/runs")).not.toBeInTheDocument()
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("POST /v1/runs")).toBeInTheDocument()
  })
})

describe("ScrollArea", () => {
  it("names its region and renders the content", () => {
    render(
      <ScrollArea label="Run log" className="h-20">
        <p>line one</p>
      </ScrollArea>,
    )
    expect(screen.getByRole("region", { name: "Run log" })).toHaveTextContent("line one")
  })
})

describe("Breadcrumb", () => {
  const items = [
    { label: "acme-research", href: "/w" },
    { label: "Evals", href: "/w/evals" },
    { label: "Run 4812", href: "/ignored" },
  ]

  it("is a labelled nav with the last crumb as the current page", () => {
    render(<Breadcrumb items={items} />)
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
    expect(screen.getAllByRole("listitem")).toHaveLength(3)
    expect(screen.getByRole("link", { name: "Evals" })).toHaveAttribute("href", "/w/evals")
    expect(screen.queryByRole("link", { name: "Run 4812" })).not.toBeInTheDocument()
    expect(screen.getByText("Run 4812")).toHaveAttribute("aria-current", "page")
    expect(nav.querySelectorAll("[aria-current]")).toHaveLength(1)
  })

  it("hides the separators from screen readers", () => {
    render(<Breadcrumb items={items} />)
    const separators = screen.getAllByText("/")
    expect(separators).toHaveLength(2)
    for (const separator of separators) expect(separator).toHaveAttribute("aria-hidden")
  })

  it("renders links with the given component", () => {
    const Custom = (props: React.ComponentProps<"a">) => <a data-custom="" {...props} />
    render(<Breadcrumb items={items} linkAs={Custom} />)
    expect(screen.getByRole("link", { name: "Evals" })).toHaveAttribute("data-custom")
  })
})

describe("ContextMenu", () => {
  it("opens on right-click and runs an item", async () => {
    const onCopy = vi.fn()
    render(
      <ContextMenu>
        <ContextMenuTrigger aria-label="Span">span</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem shortcut="⌘C" onClick={onCopy}>
            Copy span ID
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    const trigger = screen.getByLabelText("Span")
    expect(trigger).toHaveAttribute("tabindex", "0")
    fireEvent.contextMenu(trigger, { clientX: 20, clientY: 20 })
    const item = await screen.findByRole("menuitem", { name: /Copy span ID/ })
    fireEvent.click(item)
    expect(onCopy).toHaveBeenCalledOnce()
  })
})

describe("initials", () => {
  it("takes the first and last word, or two letters of one", () => {
    expect(initials("Mira Okafor")).toBe("MO")
    expect(initials("Ana de la Cruz")).toBe("AC")
    expect(initials("eval-bot")).toBe("EB")
    expect(initials("atlas")).toBe("AT")
    expect(initials("  ")).toBe("?")
  })
})

describe("Avatar", () => {
  it("shows mono initials named for screen readers when there's no image", () => {
    render(
      <AvatarGroup>
        <Avatar name="Mira Okafor" />
        <Avatar name="Tomas Ruiz" size="sm" />
      </AvatarGroup>,
    )
    expect(screen.getByRole("img", { name: "Mira Okafor" })).toHaveTextContent("MO")
    expect(screen.getByRole("img", { name: "Tomas Ruiz" })).toHaveTextContent("TR")
  })
})
