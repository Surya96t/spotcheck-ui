import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/registry/spotcheck/components/spotcheck/alert"
import { Button } from "@/registry/spotcheck/components/spotcheck/button"

export function AlertDemo() {
  return (
    <div className="flex max-w-lg flex-col gap-3">
      <Alert tone="info">
        <AlertTitle>New judge model</AlertTitle>
        <AlertDescription>Scores from 4 Dec onward use grader-2. Older runs keep grader-1.</AlertDescription>
      </Alert>
      <Alert tone="warn">
        <AlertTitle>Context near the limit</AlertTitle>
        <AlertDescription>R-2042 used 186k of 200k tokens. Long tool outputs may be cut.</AlertDescription>
      </Alert>
      <Alert tone="bad">
        <AlertTitle>Eval failed</AlertTitle>
        <AlertDescription>12 of 240 cases timed out against api.example.com.</AlertDescription>
        <AlertActions>
          <Button variant="ink">Retry failed</Button>
        </AlertActions>
      </Alert>
    </div>
  )
}
