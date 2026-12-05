import { expect, test, type Page } from "@playwright/test"

async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}`)
  await page.waitForLoadState("networkidle")
  return page.getByTestId("demo")
}

test("alert gives warnings and failures the alert role", async ({ page }) => {
  const demo = await open(page, "alert")
  await expect(demo.getByRole("alert")).toHaveCount(2)
  await expect(demo.getByRole("status").first()).toBeVisible()
})

test("alert dialog ignores the backdrop and returns focus on Escape", async ({ page }) => {
  const demo = await open(page, "alert-dialog")
  const trigger = demo.getByRole("button", { name: "Delete eval set" })
  await trigger.click()
  const dialog = page.getByRole("alertdialog")
  await expect(dialog).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test("spinner is a status screen readers hear", async ({ page }) => {
  const demo = await open(page, "spinner")
  await expect(demo.getByRole("status").first()).toBeAttached()
})

test("empty state offers the next step", async ({ page }) => {
  const demo = await open(page, "empty")
  await expect(demo.getByText("No runs yet")).toBeVisible()
  await expect(demo.getByRole("button", { name: "Start a run" })).toBeVisible()
})

test("card holds a focusable action", async ({ page }) => {
  const demo = await open(page, "card")
  await expect(demo.getByRole("button", { name: "Open trace" })).toBeVisible()
})

test("separator can carry a label", async ({ page }) => {
  const demo = await open(page, "separator")
  await expect(demo.getByRole("separator", { name: "Earlier runs" })).toBeAttached()
})

test("accordion opens one section and moves with the arrow keys", async ({ page }) => {
  const demo = await open(page, "accordion")
  const triggers = demo.getByRole("button")
  await expect(triggers.nth(0)).toHaveAttribute("aria-expanded", "true")
  await triggers.nth(1).click()
  await expect(triggers.nth(1)).toHaveAttribute("aria-expanded", "true")
  await expect(triggers.nth(0)).toHaveAttribute("aria-expanded", "false")
  await triggers.nth(0).focus()
  await page.keyboard.press("ArrowDown")
  await expect(triggers.nth(1)).toBeFocused()
})

test("collapsible shows the raw request", async ({ page }) => {
  const demo = await open(page, "collapsible")
  const trigger = demo.getByRole("button", { name: "Raw request" })
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.click()
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(demo.getByText("atlas-2-mini").first()).toBeVisible()
})

test("scroll area scrolls from the keyboard", async ({ page }) => {
  const demo = await open(page, "scroll-area")
  const region = demo.getByRole("region", { name: "Run 4812 log" })
  await region.focus()
  await page.keyboard.press("End")
  await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
})

test("breadcrumb marks the current page", async ({ page }) => {
  const demo = await open(page, "breadcrumb")
  const nav = demo.getByRole("navigation", { name: "Breadcrumb" })
  await expect(nav.getByRole("link")).toHaveCount(3)
  await expect(nav.locator("[aria-current=page]")).toHaveText("Run 4812")
})

test("context menu runs an action on right-click", async ({ page, isMobile }) => {
  test.skip(isMobile, "Uses the mouse")
  const demo = await open(page, "context-menu")
  await demo.getByLabel(/right-click for actions/).click({ button: "right" })
  await page.getByRole("menuitem", { name: "Open in trace" }).click()
  await expect(page.getByTestId("context-menu-result")).toContainText("Open in trace")
})

test("avatar falls back to initials", async ({ page }) => {
  const demo = await open(page, "avatar")
  await expect(demo.getByRole("img", { name: "Mira Okafor" }).first()).toHaveText("MO")
})

test("toggle stays pressed", async ({ page }) => {
  const demo = await open(page, "toggle")
  const toggle = demo.getByRole("button", { name: "Pin to top" })
  const before = await toggle.getAttribute("aria-pressed")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", before === "true" ? "false" : "true")
})

test("toggle group moves focus with the arrow keys", async ({ page }) => {
  const demo = await open(page, "toggle-group")
  const group = demo.getByRole("group", { name: "Show runs that" })
  const buttons = group.getByRole("button")
  await buttons.nth(0).focus()
  await page.keyboard.press("ArrowRight")
  await expect(buttons.nth(1)).toBeFocused()
})

test("otp field accepts a typed code", async ({ page }) => {
  const demo = await open(page, "otp-field")
  await demo.getByRole("textbox").first().click()
  await page.keyboard.type("204816")
  await expect(demo.getByText("Key rotation approved.")).toBeVisible()
})

test("label focuses its control", async ({ page }) => {
  const demo = await open(page, "label")
  await demo.getByText("Eval name", { exact: true }).click()
  await expect(demo.getByRole("textbox").first()).toBeFocused()
})

test("input group addon focuses the input", async ({ page }) => {
  const demo = await open(page, "input-group")
  await demo.getByText("https://", { exact: true }).click()
  await expect(demo.getByRole("textbox", { name: "Webhook URL" })).toBeFocused()
})

test("slider steps with the arrow keys", async ({ page }) => {
  const demo = await open(page, "slider")
  const slider = demo.getByRole("slider", { name: "Top-p" })
  await slider.focus()
  await page.keyboard.press("ArrowLeft")
  await expect(slider).toHaveAttribute("aria-valuenow", "0.85")
  await expect(demo.getByRole("slider")).toHaveCount(3)
})

test("chart points are reachable from the keyboard", async ({ page }) => {
  const demo = await open(page, "chart")
  await expect(demo.getByRole("img", { name: /^Tokens per day/ })).toBeAttached()
  const first = demo.getByRole("button", { name: /^Mon: Tokens/ })
  await first.focus()
  await page.keyboard.press("ArrowRight")
  await expect(demo.getByRole("button", { name: /^Tue: Tokens/ })).toBeFocused()
})

test("the Core link in the group bar jumps to a set", async ({ page }) => {
  await page.goto("/components")
  await page.waitForLoadState("networkidle")
  await page.getByRole("navigation", { name: "Groups" }).getByRole("button", { name: /Core/ }).click()
  await page.getByRole("menuitem", { name: /Overlays/ }).click()
  await expect(page).toHaveURL(/#core-overlays$/)
  await expect(page.getByRole("heading", { level: 3, name: "Overlays" })).toBeInViewport()
})
