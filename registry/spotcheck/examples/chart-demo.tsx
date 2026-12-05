"use client"

import { Chart, type ChartSeries } from "@/registry/spotcheck/components/spotcheck/chart"

const DAYS = [
  { day: "Mon", tokens: 1_240_000, cached: 410_000, p95: 820 },
  { day: "Tue", tokens: 1_580_000, cached: 520_000, p95: 760 },
  { day: "Wed", tokens: 1_420_000, cached: 610_000, p95: 910 },
  { day: "Thu", tokens: 2_360_000, cached: 880_000, p95: 1_140 },
  { day: "Fri", tokens: 2_010_000, cached: 940_000, p95: 980 },
  { day: "Sat", tokens: 860_000, cached: 330_000, p95: 640 },
  { day: "Sun", tokens: 720_000, cached: 300_000, p95: 610 },
]

type Day = (typeof DAYS)[number]

const TOKENS: ChartSeries<Day>[] = [
  { key: "tokens", label: "Tokens", type: "bar" },
  { key: "cached", label: "Cached", type: "bar" },
]

const PASS_RATE = [
  { build: "#412", pass: 71 },
  { build: "#413", pass: 74 },
  { build: "#414", pass: 69 },
  { build: "#415", pass: 78 },
  { build: "#416", pass: 83 },
  { build: "#417", pass: 81 },
  { build: "#418", pass: 88 },
  { build: "#419", pass: 91 },
]

const percent = (value: number) => `${value}%`
const ms = (value: number) => `${value} ms`

export function ChartDemo() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Chart label="Tokens per day" data={DAYS} x="day" series={TOKENS} className="md:col-span-2" />
      <Chart
        label="Eval pass rate"
        data={PASS_RATE}
        x="build"
        series={[{ key: "pass", label: "Pass rate", type: "area" }]}
        format={percent}
        height={160}
      />
      <Chart
        label="Latency p95"
        data={DAYS}
        x="day"
        series={[{ key: "p95", label: "p95", type: "line", color: "var(--warn)" }]}
        format={ms}
        height={160}
      />
    </div>
  )
}
