"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const HEIGHT = 220
const Y_TICKS = 4
const BAR_PADDING = 0.28
/** Series colours in order. Override one with --chart-1 to --chart-5, or a series' `color`. */
const SERIES_COLORS = ["var(--accent-ink)", "var(--ink)", "var(--mute)", "var(--ok)", "var(--warn)"]
const GRID = "color-mix(in srgb, var(--ink) 16%, transparent)"
const COMPACT = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 })

export type ChartRow = Record<string, string | number>

export type ChartSeries<Row extends ChartRow = ChartRow> = {
  /** The row field that holds this series' numbers. */
  key: keyof Row & string
  label: string
  /** How the series is drawn. Bars group side by side; lines and areas sit on top of them. */
  type?: "bar" | "line" | "area"
  /** Any CSS colour. Defaults to --chart-N, then the kit's tokens. */
  color?: string
}

type ChartProps<Row extends ChartRow> = {
  /** Printed above the chart and used as the start of the screen reader summary. */
  label: string
  data: Row[]
  /** The row field printed along the bottom, such as a day or a model. */
  x: keyof Row & string
  series: ChartSeries<Row>[]
  /** Height of the plot in pixels. */
  height?: number
  /** About how many value lines to draw. The chart rounds to tidy steps. */
  yTicks?: number
  /** Formats values on the axis, in the readout and for screen readers. Pass it from a client component. */
  format?: (value: number) => string
  /** Replaces the generated screen reader summary. */
  summary?: string
  className?: string
}

/** A tidy step (1, 2, 2.5 or 5 times a power of ten) that splits `span` into about `count` parts. */
export function niceStep(span: number, count: number) {
  if (!Number.isFinite(span) || span <= 0) return 1
  const raw = span / Math.max(1, count)
  const power = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / power
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * power
}

/** Evenly spaced round values covering min to max, ends included. */
export function niceTicks(min: number, max: number, count = Y_TICKS) {
  let low = Math.min(min, max)
  let high = Math.max(min, max)
  if (low === high) {
    if (low === 0) high = 1
    else if (low > 0) low = 0
    else high = 0
  }
  const step = niceStep(high - low, count)
  const digits = Math.max(0, -Math.floor(Math.log10(step)) + 1)
  const start = Math.floor(low / step) * step
  const end = Math.ceil(high / step) * step
  const ticks: number[] = []
  for (let value = start; value <= end + step / 2; value += step) ticks.push(Number(value.toFixed(digits)))
  return ticks
}

/** Maps a value in `domain` onto `range` in a straight line. */
export function linearScale([d0, d1]: readonly [number, number], [r0, r1]: readonly [number, number]) {
  const span = d1 - d0 || 1
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0)
}

/** Splits `size` into `count` equal slots, with a centred band of `1 - padding` in each. */
export function bandScale(count: number, size: number, padding = BAR_PADDING) {
  const step = size / Math.max(1, count)
  const band = step * (1 - padding)
  return {
    step,
    band,
    start: (index: number) => index * step + (step - band) / 2,
    center: (index: number) => index * step + step / 2,
  }
}

/** The colour of the series at `index`, for SVG and swatches. */
export function seriesColor(series: Pick<ChartSeries, "color">, index: number) {
  return series.color ?? `var(--chart-${index + 1}, ${SERIES_COLORS[index % SERIES_COLORS.length]})`
}

function valueOf(row: ChartRow, key: string) {
  const value = Number(row[key])
  return Number.isFinite(value) ? value : 0
}

/** One sentence per series: the range, the first and last values, and where it peaked. */
export function chartSummary<Row extends ChartRow>(
  label: string,
  data: Row[],
  x: keyof Row & string,
  series: ChartSeries<Row>[],
  format: (value: number) => string = (value) => COMPACT.format(value),
) {
  const first = data[0]
  const last = data.at(-1)
  if (!first || !last) return `${label}. No data.`
  const span = data.length > 1 ? `, ${first[x]} to ${last[x]}` : `, ${first[x]}`
  const lines = series.map((item) => {
    let peak = first
    for (const row of data) if (valueOf(row, item.key) > valueOf(peak, item.key)) peak = row
    return `${item.label} goes from ${format(valueOf(first, item.key))} to ${format(valueOf(last, item.key))}, peaking at ${format(valueOf(peak, item.key))} on ${peak[x]}.`
  })
  return [`${label}${span}.`, ...lines].join(" ")
}

export function Chart<Row extends ChartRow>({
  label,
  data,
  x,
  series,
  height = HEIGHT,
  yTicks = Y_TICKS,
  format = (value) => COMPACT.format(value),
  summary,
  className,
}: ChartProps<Row>) {
  const [hovered, setHovered] = React.useState<number | null>(null)
  const [focused, setFocused] = React.useState<number | null>(null)
  const [cursor, setCursor] = React.useState(0)
  const columns = React.useRef<(HTMLButtonElement | null)[]>([])
  const active = hovered ?? focused

  const values = data.flatMap((row) => series.map((item) => valueOf(row, item.key)))
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values), yTicks)
  const y = linearScale([ticks[0] ?? 0, ticks.at(-1) ?? 1], [100, 0])
  const xs = bandScale(data.length, 100)
  const bars = series.filter((item) => (item.type ?? "bar") === "bar")
  const barWidth = xs.band / Math.max(1, bars.length)
  const zero = y(0)
  const colors = new Map(series.map((item, index) => [item.key, seriesColor(item, index)]))

  const pointsOf = (key: string) => data.map((row, index) => [xs.center(index), y(valueOf(row, key))] as const)
  const pathOf = (points: readonly (readonly [number, number])[]) =>
    points.map(([px, py], index) => `${index ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`).join(" ")

  const describe = (row: Row) =>
    `${row[x]}: ${series.map((item) => `${item.label} ${format(valueOf(row, item.key))}`).join(", ")}`

  const moveTo = (index: number) => {
    const next = Math.min(data.length - 1, Math.max(0, index))
    setCursor(next)
    columns.current[next]?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: data.length - 1,
    }
    const next = moves[event.key]
    if (next === undefined) return
    event.preventDefault()
    moveTo(next)
  }

  const activeRow = active === null ? undefined : data[active]
  const flip = active !== null && xs.center(active) > 55

  return (
    <figure className={cn("flex min-w-0 flex-col gap-3 font-(family-name:--f-body)", className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <span className="spotcheck-label">{label}</span>
        <span aria-hidden className="flex flex-wrap gap-x-3 gap-y-1">
          {series.map((item) => (
            <span key={item.key} className="text-ink inline-flex items-center gap-1.5 font-(family-name:--f-mono) text-[10.5px] tracking-[.12em] uppercase">
              <i
                className={cn("block flex-none", item.type === "line" ? "h-0.5 w-3" : "size-2.5")}
                style={{ background: colors.get(item.key) }}
              />
              {item.label}
            </span>
          ))}
        </span>
      </figcaption>

      <div className="grid grid-cols-[auto_minmax(0,1fr)]">
        <div aria-hidden className="text-mute relative pr-2 font-(family-name:--f-mono) text-[10.5px] tabular-nums" style={{ height }}>
          {/* Sizes the column to the widest label. */}
          <div className="invisible h-0 overflow-hidden">
            {ticks.map((tick) => (
              <div key={tick}>{format(tick)}</div>
            ))}
          </div>
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-2 -translate-y-1/2 whitespace-nowrap" style={{ top: `${y(tick)}%` }}>
              {format(tick)}
            </span>
          ))}
        </div>

        <div
          className="border-ink relative border-b-(length:--rule) border-l-(length:--rule)"
          style={{ height }}
          onPointerLeave={() => setHovered(null)}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={summary ?? chartSummary(label, data, x, series, format)}
            className="absolute inset-0 block size-full overflow-visible"
          >
            {active !== null && (
              <rect data-part="column" x={active * xs.step} y={0} width={xs.step} height={100} style={{ fill: "var(--wash)" }} />
            )}
            {ticks.slice(1).map((tick) => (
              <line
                key={tick}
                x1={0}
                x2={100}
                y1={y(tick)}
                y2={y(tick)}
                stroke={tick === 0 ? "var(--ink)" : GRID}
                strokeWidth={tick === 0 ? 2 : 1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {bars.map((item, barIndex) =>
              data.map((row, index) => {
                const value = valueOf(row, item.key)
                const top = Math.min(y(value), zero)
                return (
                  <rect
                    key={`${item.key}-${index}`}
                    data-part="bar"
                    x={xs.start(index) + barIndex * barWidth}
                    y={top}
                    width={barWidth}
                    height={Math.abs(zero - y(value))}
                    style={{ fill: colors.get(item.key) }}
                    opacity={active === null || active === index ? 1 : 0.55}
                  />
                )
              }),
            )}
            {series
              .filter((item) => item.type === "area")
              .map((item) => {
                const points = pointsOf(item.key)
                const first = points[0]
                const last = points.at(-1)
                if (!first || !last) return null
                return (
                  <path
                    key={`${item.key}-area`}
                    data-part="area"
                    d={`${pathOf(points)} L${last[0].toFixed(2)} ${zero.toFixed(2)} L${first[0].toFixed(2)} ${zero.toFixed(2)} Z`}
                    style={{ fill: colors.get(item.key) }}
                    fillOpacity={0.16}
                  />
                )
              })}
            {series
              .filter((item) => item.type === "line" || item.type === "area")
              .map((item) => (
                <path
                  key={`${item.key}-line`}
                  data-part="line"
                  d={pathOf(pointsOf(item.key))}
                  fill="none"
                  style={{ stroke: colors.get(item.key) }}
                  strokeWidth={2}
                  strokeLinejoin="miter"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
          </svg>

          {activeRow &&
            active !== null &&
            series
              .filter((item) => item.type === "line" || item.type === "area")
              .map((item) => (
                <i
                  key={item.key}
                  aria-hidden
                  className="border-paper pointer-events-none absolute block size-2.5 -translate-x-1/2 -translate-y-1/2 border-2"
                  style={{
                    left: `${xs.center(active)}%`,
                    top: `${y(valueOf(activeRow, item.key))}%`,
                    background: colors.get(item.key),
                  }}
                />
              ))}

          <div role="group" aria-label={`${label}, one point per ${x}`} className="absolute inset-0 flex">
            {data.map((row, index) => (
              <button
                key={index}
                ref={(node) => {
                  columns.current[index] = node
                }}
                type="button"
                tabIndex={index === cursor ? 0 : -1}
                aria-label={describe(row)}
                className="h-full min-w-0 flex-1 cursor-crosshair bg-transparent outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--accent-ink)"
                onPointerEnter={() => setHovered(index)}
                onFocus={() => {
                  setCursor(index)
                  setFocused(index)
                }}
                onBlur={() => setFocused(null)}
                onKeyDown={(event) => onKeyDown(event, index)}
              />
            ))}
          </div>

          {activeRow && active !== null && (
            <div
              aria-hidden
              data-part="readout"
              className={cn(
                "border-ink bg-paper pointer-events-none absolute top-2 z-10 flex min-w-32 flex-col gap-1 border-(length:--rule) px-2.5 py-2 font-(family-name:--f-mono) text-[11px] shadow-[4px_4px_0_var(--ink)]",
                flip ? "-translate-x-full -ml-3" : "ml-3",
              )}
              style={{ left: `${xs.center(active)}%` }}
            >
              <span className="spotcheck-label">{String(activeRow[x])}</span>
              {series.map((item) => (
                <span key={item.key} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <i className="block size-2 flex-none" style={{ background: colors.get(item.key) }} />
                    {item.label}
                  </span>
                  <span className="text-ink font-semibold tabular-nums">{format(valueOf(activeRow, item.key))}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <span />
        <div aria-hidden className="text-mute relative h-6 font-(family-name:--f-mono) text-[10.5px] tabular-nums">
          {data.map((row, index) => (
            <span
              key={index}
              className={cn(
                "absolute top-1.5 -translate-x-1/2 whitespace-nowrap",
                active === index && "text-ink",
                data.length > 7 && index % 2 === 1 && "max-sm:hidden",
              )}
              style={{ left: `${xs.center(index)}%` }}
            >
              {String(row[x])}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{x}</th>
            {series.map((item) => (
              <th key={item.key} scope="col">
                {item.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              <th scope="row">{String(row[x])}</th>
              {series.map((item) => (
                <td key={item.key}>{format(valueOf(row, item.key))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
