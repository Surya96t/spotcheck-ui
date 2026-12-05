import { Button } from "@/registry/spotcheck/components/spotcheck/button"
import { Spinner } from "@/registry/spotcheck/components/spotcheck/spinner"

export function SpinnerDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Spinner label="Grading 240 cases" />
      <Spinner size="lg" label="Loading traces" hideLabel />
      <Button variant="ink" disabled>
        <Spinner size="sm" label="Running eval" />
      </Button>
    </div>
  )
}
