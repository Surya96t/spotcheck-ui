import { Separator } from "@/registry/spotcheck/components/spotcheck/separator"

export function SeparatorDemo() {
  return (
    <div className="flex max-w-sm flex-col gap-4 font-(family-name:--f-body) text-sm">
      <p>R-2042 · running · 118 of 240 cases</p>
      <Separator label="Earlier runs" />
      <p>R-2041 · 0.912 · orion-large</p>
      <Separator dashed />
      <div className="flex h-5 items-center gap-3 font-(family-name:--f-mono) text-[11px] uppercase">
        <span>Traces</span>
        <Separator orientation="vertical" />
        <span>Scores</span>
        <Separator orientation="vertical" />
        <span>Cost</span>
      </div>
    </div>
  )
}
