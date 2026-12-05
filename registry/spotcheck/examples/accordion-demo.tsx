import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/spotcheck/components/spotcheck/accordion"

const ITEMS = [
  [
    "Why did run 4812 retry?",
    "The first call to search-docs timed out after 30 s. The agent retried once with a smaller query and finished in 2.4 s.",
  ],
  [
    "Which model graded the evals?",
    "A pinned judge, grader-small-0611, scored all 240 cases. Its prompt and seed are in the run receipt.",
  ],
  [
    "Where do traces go after 30 days?",
    "They move to cold storage in the acme-research workspace. Spans stay searchable; payloads are fetched on demand.",
  ],
] as const

export function AccordionDemo() {
  return (
    <Accordion defaultValue={[ITEMS[0][0]]} className="w-full max-w-xl">
      {ITEMS.map(([question, answer]) => (
        <AccordionItem key={question} value={question}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionPanel className="text-mute max-w-[56ch]">{answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
