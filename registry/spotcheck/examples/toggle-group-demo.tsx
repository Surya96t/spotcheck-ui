import { ToggleGroup, ToggleGroupItem } from "@/registry/spotcheck/components/spotcheck/toggle-group"

export function ToggleGroupDemo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="spotcheck-label">Show runs that</span>
        <ToggleGroup label="Show runs that" multiple defaultValue={["passed", "flaky"]}>
          <ToggleGroupItem value="passed">Passed</ToggleGroupItem>
          <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
          <ToggleGroupItem value="flaky">Flaky</ToggleGroupItem>
          <ToggleGroupItem value="skipped">Skipped</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="spotcheck-label">Group by</span>
        <ToggleGroup label="Group by" defaultValue={["model"]}>
          <ToggleGroupItem size="sm" value="model">Model</ToggleGroupItem>
          <ToggleGroupItem size="sm" value="prompt">Prompt</ToggleGroupItem>
          <ToggleGroupItem size="sm" value="dataset">Dataset</ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
