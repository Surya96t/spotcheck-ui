"use client"

import { Slider } from "@/registry/spotcheck/components/spotcheck/slider"

const ms = (value: number) => `${value} ms`

export function SliderDemo() {
  return (
    <div className="flex max-w-105 flex-col gap-6">
      <Slider label="Top-p" min={0} max={1} step={0.05} defaultValue={0.9} marks={[0, 0.5, 1]} />
      <Slider
        label="Latency p95 window"
        min={0}
        max={2000}
        step={50}
        defaultValue={[400, 1200]}
        marks={[0, 500, 1000, 1500, 2000]}
        thumbLabels={["from", "to"]}
        format={ms}
      />
    </div>
  )
}
