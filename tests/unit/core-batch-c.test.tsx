import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  bandScale,
  Chart,
  chartSummary,
  linearScale,
  niceStep,
  niceTicks,
  seriesColor,
} from "@/registry/spotcheck/components/spotcheck/chart"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/spotcheck/components/spotcheck/input-group"
import { Label } from "@/registry/spotcheck/components/spotcheck/label"
import { OtpField, otpBlocks } from "@/registry/spotcheck/components/spotcheck/otp-field"
import { markPercent, Slider, sliderReadout } from "@/registry/spotcheck/components/spotcheck/slider"
import { Toggle } from "@/registry/spotcheck/components/spotcheck/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/registry/spotcheck/components/spotcheck/toggle-group"

describe("Toggle", () => {
  it("flips aria-pressed and reports the change", () => {
    const onPressedChange = vi.fn()
    render(<Toggle onPressedChange={onPressedChange}>Show reasoning</Toggle>)
    const toggle = screen.getByRole("button", { name: "Show reasoning" })
    expect(toggle).toHaveAttribute("aria-pressed", "false")
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-pressed", "true")
    expect(onPressedChange.mock.calls[0]?.[0]).toBe(true)
  })
})

describe("ToggleGroup", () => {
  const group = (multiple: boolean) =>
    render(
      <ToggleGroup label="Status" multiple={multiple} defaultValue={["passed"]}>
        <ToggleGroupItem value="passed">Passed</ToggleGroupItem>
        <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
      </ToggleGroup>,
    )

  it("is a named group", () => {
    group(false)
    expect(screen.getByRole("group", { name: "Status" })).toBeInTheDocument()
  })

  it("keeps several pressed with multiple", () => {
    group(true)
    fireEvent.click(screen.getByRole("button", { name: "Failed" }))
    expect(screen.getByRole("button", { name: "Passed" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByRole("button", { name: "Failed" })).toHaveAttribute("aria-pressed", "true")
  })

  it("keeps one pressed without it", () => {
    group(false)
    fireEvent.click(screen.getByRole("button", { name: "Failed" }))
    expect(screen.getByRole("button", { name: "Passed" })).toHaveAttribute("aria-pressed", "false")
    expect(screen.getByRole("button", { name: "Failed" })).toHaveAttribute("aria-pressed", "true")
  })
})

describe("otpBlocks", () => {
  it("splits cells into blocks", () => {
    expect(otpBlocks(6, 3)).toEqual([
      [0, 1, 2],
      [3, 4, 5],
    ])
    expect(otpBlocks(5, 2)).toEqual([[0, 1], [2, 3], [4]])
    expect(otpBlocks(4, 0)).toEqual([[0, 1, 2, 3]])
  })
})

describe("OtpField", () => {
  it("renders one labelled group of numeric cells", () => {
    render(<OtpField label="Verification code" />)
    const group = screen.getByRole("group", { name: "Verification code" })
    const cells = within(group).getAllByRole("textbox")
    expect(cells).toHaveLength(6)
    expect(cells[0]).toHaveAttribute("autocomplete", "one-time-code")
    expect(cells[0]).toHaveAttribute("inputmode", "numeric")
    expect(cells[1]).toHaveAccessibleName("Digit 2 of 6")
  })

  it("fills every cell from a paste", () => {
    const onValueChange = vi.fn()
    render(<OtpField label="Code" onValueChange={onValueChange} />)
    const first = screen.getAllByRole("textbox")[0]!
    fireEvent.paste(first, { clipboardData: { getData: () => "204816" } })
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("204816")
    expect(screen.getAllByRole("textbox").map((cell) => (cell as HTMLInputElement).value)).toEqual([
      "2",
      "0",
      "4",
      "8",
      "1",
      "6",
    ])
  })

  it("shows the error and marks the cells invalid", () => {
    render(<OtpField label="Code" error="That code didn't match." />)
    expect(screen.getByText("That code didn't match.")).toBeInTheDocument()
    expect(screen.getAllByRole("textbox")[0]).toHaveAttribute("aria-invalid", "true")
  })
})

describe("Label", () => {
  it("labels its control and prints the required mark", () => {
    render(
      <>
        <Label htmlFor="name" required hint="max 32">
          Eval name
        </Label>
        <input id="name" />
      </>,
    )
    expect(screen.getByRole("textbox")).toHaveAccessibleName(/Eval name/)
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden")
    expect(screen.getByText("max 32")).toBeInTheDocument()
  })
})

describe("InputGroup", () => {
  it("focuses the input when an addon is pressed", () => {
    const onClick = vi.fn()
    render(
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Webhook URL" />
        <InputGroupButton onClick={onClick}>Save</InputGroupButton>
      </InputGroup>,
    )
    fireEvent.mouseDown(screen.getByText("https://"))
    expect(screen.getByRole("textbox", { name: "Webhook URL" })).toHaveFocus()
    fireEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})

describe("slider helpers", () => {
  it("places marks along the track and clamps", () => {
    expect(markPercent(500, 0, 2000)).toBe(25)
    expect(markPercent(-5, 0, 10)).toBe(0)
    expect(markPercent(3, 3, 3)).toBe(0)
  })

  it("prints one value or a range", () => {
    expect(sliderReadout([0.9], (v) => v.toFixed(2))).toBe("0.90")
    expect(sliderReadout([400, 1200], (v) => `${v} ms`)).toBe("400 ms – 1200 ms")
  })
})

describe("Slider", () => {
  it("renders one slider for a value", () => {
    render(<Slider label="Top-p" min={0} max={1} step={0.05} defaultValue={0.9} />)
    const slider = screen.getByRole("slider")
    expect(slider).toHaveAttribute("aria-valuenow", "0.9")
    expect(slider).toHaveAttribute("aria-valuetext", "0.90")
  })

  it("renders two named thumbs for a range", () => {
    render(
      <Slider
        label="Window"
        max={2000}
        step={50}
        defaultValue={[400, 1200]}
        thumbLabels={["from", "to"]}
        format={(v) => `${v} ms`}
      />,
    )
    const [low, high] = screen.getAllByRole("slider")
    expect(low).toHaveAccessibleName("Window from")
    expect(high).toHaveAccessibleName("Window to")
    expect(high).toHaveAttribute("aria-valuetext", "1200 ms")
    expect(screen.getByText("400 ms – 1200 ms")).toBeInTheDocument()
  })

  it("steps with the arrow keys", () => {
    const onValueChange = vi.fn()
    render(<Slider label="Top-k" defaultValue={40} onValueChange={onValueChange} />)
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" })
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe(41)
  })
})

describe("chart scales", () => {
  it("picks tidy steps", () => {
    expect(niceStep(100, 4)).toBe(25)
    expect(niceStep(2_360_000, 4)).toBe(1_000_000)
    expect(niceStep(0.9, 4)).toBe(0.25)
    expect(niceStep(0, 4)).toBe(1)
  })

  it("covers the data with round ticks", () => {
    expect(niceTicks(0, 91)).toEqual([0, 25, 50, 75, 100])
    expect(niceTicks(-30, 70, 5)).toEqual([-40, -20, 0, 20, 40, 60, 80])
    expect(niceTicks(0, 0.9)).toEqual([0, 0.25, 0.5, 0.75, 1])
    expect(niceTicks(5, 5)).toEqual([0, 2, 4, 6])
    expect(niceTicks(0, 0)).toEqual([0, 0.25, 0.5, 0.75, 1])
  })

  it("maps values linearly, including inverted ranges", () => {
    const y = linearScale([0, 200], [100, 0])
    expect(y(0)).toBe(100)
    expect(y(50)).toBe(75)
    expect(y(200)).toBe(0)
  })

  it("splits a width into centred bands", () => {
    const x = bandScale(4, 100, 0.5)
    expect(x.step).toBe(25)
    expect(x.band).toBe(12.5)
    expect(x.start(1)).toBe(31.25)
    expect(x.center(3)).toBe(87.5)
  })

  it("uses the series colour, then the CSS variable", () => {
    expect(seriesColor({ color: "var(--bad)" }, 0)).toBe("var(--bad)")
    expect(seriesColor({}, 1)).toBe("var(--chart-2, var(--ink))")
  })
})

const DAYS = [
  { day: "Mon", tokens: 1200, p95: 820 },
  { day: "Tue", tokens: 2400, p95: 760 },
  { day: "Wed", tokens: 1800, p95: 910 },
]

const SERIES = [
  { key: "tokens" as const, label: "Tokens", type: "bar" as const },
  { key: "p95" as const, label: "p95", type: "line" as const },
]

describe("chartSummary", () => {
  it("describes each series' range and peak", () => {
    expect(chartSummary("Usage", DAYS, "day", SERIES, String)).toBe(
      "Usage, Mon to Wed. Tokens goes from 1200 to 1800, peaking at 2400 on Tue. p95 goes from 820 to 910, peaking at 910 on Wed.",
    )
  })

  it("says when there's no data", () => {
    expect(chartSummary("Usage", [], "day", SERIES)).toBe("Usage. No data.")
  })
})

describe("Chart", () => {
  it("draws one bar per row and a line per line series", () => {
    const { container } = render(<Chart label="Usage" data={DAYS} x="day" series={SERIES} format={String} />)
    expect(screen.getByRole("img")).toHaveAccessibleName(/^Usage, Mon to Wed\./)
    expect(container.querySelectorAll('[data-part="bar"]')).toHaveLength(3)
    expect(container.querySelectorAll('[data-part="line"]')).toHaveLength(1)
  })

  it("keeps every value in a hidden table", () => {
    render(<Chart label="Usage" data={DAYS} x="day" series={SERIES} format={String} />)
    const table = screen.getByRole("table", { name: "Usage" })
    expect(within(table).getAllByRole("row")).toHaveLength(4)
    expect(within(table).getByRole("rowheader", { name: "Tue" })).toBeInTheDocument()
  })

  it("moves between points with the keyboard and shows a readout", () => {
    const { container } = render(<Chart label="Usage" data={DAYS} x="day" series={SERIES} format={String} />)
    const first = screen.getByRole("button", { name: "Mon: Tokens 1200, p95 820" })
    expect(first).toHaveAttribute("tabindex", "0")
    act(() => first.focus())
    expect(container.querySelector('[data-part="readout"]')).toHaveTextContent("Mon")
    fireEvent.keyDown(first, { key: "ArrowRight" })
    const second = screen.getByRole("button", { name: "Tue: Tokens 2400, p95 760" })
    expect(second).toHaveFocus()
    expect(second).toHaveAttribute("tabindex", "0")
    expect(first).toHaveAttribute("tabindex", "-1")
    fireEvent.keyDown(second, { key: "End" })
    expect(screen.getByRole("button", { name: /^Wed/ })).toHaveFocus()
  })

  it("shows the readout on hover", () => {
    const { container } = render(<Chart label="Usage" data={DAYS} x="day" series={SERIES} format={String} />)
    fireEvent.pointerEnter(screen.getByRole("button", { name: /^Wed/ }))
    expect(container.querySelector('[data-part="readout"]')).toHaveTextContent("Wed")
  })
})
