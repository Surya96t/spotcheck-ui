import { Button } from "@/registry/spotcheck/components/spotcheck/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/spotcheck/components/spotcheck/card"
import { KvRow } from "@/registry/spotcheck/components/spotcheck/kv-row"

export function CardDemo() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>R-2041</CardTitle>
        <CardDescription>support-v3 against orion-large, 240 cases.</CardDescription>
      </CardHeader>
      <CardContent>
        <KvRow label="Score" value="0.912" />
        <KvRow label="Cost" value="$4.18" />
        <KvRow label="p50 latency" value="910 ms" />
      </CardContent>
      <CardFooter>
        <span className="mr-auto">4 Dec, 14:02</span>
        <Button>Open trace</Button>
      </CardFooter>
    </Card>
  )
}
