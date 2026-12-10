import { TestPingChip } from "@/registry/spotcheck/components/spotcheck/test-ping-chip"

export function TestPingChipDemo() {
  return (
    <div className="flex flex-col items-start gap-3">
      <TestPingChip tone="live" label="Eval run 418 · grading" />
      <TestPingChip tone="idle" label="Nightly batch · queued 02:00" />
      <TestPingChip tone="failed" label="Deploy 7c1e · health check" />
    </div>
  )
}
