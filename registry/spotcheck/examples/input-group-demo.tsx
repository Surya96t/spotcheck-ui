import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/registry/spotcheck/components/spotcheck/input-group"
import { Kbd } from "@/registry/spotcheck/components/spotcheck/kbd"

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5 14 14" strokeLinecap="square" />
    </svg>
  )
}

export function InputGroupDemo() {
  return (
    <div className="flex max-w-105 flex-col gap-4">
      <InputGroup>
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="Webhook URL" defaultValue="hooks.acme.dev/evals" />
      </InputGroup>
      <InputGroup>
        <InputGroupAddon className="bg-paper border-r-0 pr-0">
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search traces" placeholder="Search traces" />
        <InputGroupAddon align="end" className="bg-paper border-l-0">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Monthly budget" type="number" defaultValue={250} />
        <InputGroupAddon align="end">
          <InputGroupText>USD / mo</InputGroupText>
        </InputGroupAddon>
        <InputGroupButton variant="accent">Save</InputGroupButton>
      </InputGroup>
    </div>
  )
}
