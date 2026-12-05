// Reads each component's TypeScript props so the docs tables can't drift from the source.
import { mkdirSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import docgen from "react-docgen-typescript"

const SOURCE = "registry/spotcheck/components/spotcheck"

const parser = docgen.withCustomConfig("tsconfig.json", {
  savePropValueAsString: true,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (prop) => !(prop.declarations ?? []).every((d) => d.fileName.includes("node_modules")),
})

const MAX_DEFAULT_LENGTH = 32
// Blocks you edit directly, and parts that take only their element's own attributes.
const NO_PROPS = ["settings-screen", "card"]
const pascal = (slug) => slug.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase())

const cleanType = (type) => type.replace(/^\((.*)\)$/s, "$1")

function shortDefault(value) {
  if (value === undefined || value === null) return null
  return String(value).length > MAX_DEFAULT_LENGTH ? "Built in" : String(value)
}

export function generateProps() {
  const output = {}
  for (const file of readdirSync(SOURCE)) {
    const slug = file.replace(/\.tsx$/, "")
    if (NO_PROPS.includes(slug)) {
      output[slug] = []
      continue
    }
    const docs = parser.parse(join(SOURCE, file))
    // Compound components document the part that holds the options.
    const doc = ["", "Content", "Provider", "List"]
      .map((suffix) => docs.find((d) => d.displayName === pascal(slug) + suffix))
      .filter(Boolean)
      .find((d, _, all) => Object.keys(d.props).length > 0 || all.length === 1)
    if (!doc) throw new Error(`No props found for ${pascal(slug)} in ${file}`)
    output[slug] = Object.values(doc.props).map((prop) => ({
      name: prop.name,
      type: cleanType(prop.type.name),
      required: prop.required,
      default: shortDefault(prop.defaultValue?.value),
      description: prop.description,
    }))
  }
  mkdirSync("generated", { recursive: true })
  writeFileSync("generated/props.json", `${JSON.stringify(output, null, 2)}\n`)
}
