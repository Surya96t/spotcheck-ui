import { Button } from "@/registry/spotcheck/components/spotcheck/button"
import { Empty } from "@/registry/spotcheck/components/spotcheck/empty"

export function EmptyDemo() {
  return (
    <Empty
      className="max-w-lg"
      icon="∅"
      title="No runs yet"
      description="Point an eval set at a model to see scores, cost and latency here."
    >
      <Button variant="accent">Start a run</Button>
      <Button variant="ghost">Import results</Button>
    </Empty>
  )
}
