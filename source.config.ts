import { pageSchema } from "fumadocs-core/source/schema"
import { defineConfig, defineDocs } from "fumadocs-mdx/config"
import { createCssVariablesTheme } from "shiki"
import { z } from "zod"

/** The kinds of part the release calendar plans by. The private repo's scripts/check.mjs uses the same kinds, plus "update". */
const KINDS = ["ai", "llm", "data", "general", "text", "motion", "3d", "background", "block", "template"] as const

export const components = defineDocs({
  dir: "content/components",
  docs: {
    schema: pageSchema.extend({
      description: z.string(),
      group: z.enum(["core", "motion", "springs", "timelines", "webgl", "depth", "ai", "screens"]),
      // Core is large, so its parts are sorted into smaller sets by what they do.
      subgroup: z.enum(["actions", "forms", "overlays", "feedback", "navigation", "layout", "data"]).optional(),
      order: z.number(),
      engine: z.string(),
      wide: z.boolean().default(false),
      keyboard: z.array(z.object({ keys: z.string(), action: z.string() })).default([]),
      reducedMotion: z.string(),
      // Release data: what kind of part it is, free or Pro, and the day it went public.
      kind: z.enum(KINDS),
      tier: z.enum(["free", "pro"]).default("free"),
      released: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  },
})

export const guides = defineDocs({
  dir: "content/docs",
  docs: { schema: pageSchema.extend({ description: z.string(), order: z.number() }) },
})

export const fieldNotes = defineDocs({
  dir: "content/field-notes",
  docs: { schema: pageSchema.extend({ description: z.string(), date: z.string(), order: z.number() }) },
})

// Colours come from CSS variables, so code blocks follow the skin and theme.
const codeTheme = createCssVariablesTheme({ name: "spotcheck", variablePrefix: "--code-", fontStyle: true })

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      themes: { light: codeTheme, dark: codeTheme },
      defaultColor: "light",
      langs: ["tsx", "ts", "bash", "css", "json"],
    },
  },
})
