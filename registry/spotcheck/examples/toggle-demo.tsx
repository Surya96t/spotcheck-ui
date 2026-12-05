import { Toggle } from "@/registry/spotcheck/components/spotcheck/toggle"

export function ToggleDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle defaultPressed>Show reasoning</Toggle>
      <Toggle>Pin to top</Toggle>
      <Toggle size="sm" aria-label="Bold">
        B
      </Toggle>
      <Toggle disabled>Archived</Toggle>
    </div>
  )
}
