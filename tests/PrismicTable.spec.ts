import { expect, test } from "@playwright/test"

import { html } from "./utils"

test.beforeEach(async ({ page }) => {
	await page.goto("/PrismicTable")
})

test("renders a table field", async ({ page }) => {
	expect(await html(page.getByTestId("filled"))).toBe(
		"<table><thead><tr><th><p>Method</p></th><th><p>Usage</p></th></tr></thead><tbody><tr><th><p>GET</p></th><td><p><strong>Read</strong> data</p></td></tr></tbody></table>",
	)
})

test("renders nothing or the fallback when passed an empty field", async ({ page }) => {
	expect(await html(page.getByTestId("empty"))).toBe("")
	expect(await html(page.getByTestId("fallback"))).toBe("<div>fallback</div>")
})

test("renders with Svelte components", async ({ page }) => {
	const output = page.getByTestId("components")
	// The table, head, body, two rows, four cells, and four paragraphs.
	await expect(output.locator(".custom")).toHaveCount(13)
	await expect(output.locator("table, thead, tbody, tr, th, td, p")).toHaveCount(0)
	await expect(output).toHaveText("MethodUsageGETRead data")
})

test("renders with shorthands", async ({ page }) => {
	expect(await html(page.getByTestId("shorthand"))).toBe(
		'<table class="table"><thead class="head"><tr class="row"><th class="header"><p class="paragraph">Method</p></th><th class="header"><p class="paragraph">Usage</p></th></tr></thead><tbody class="body"><tr class="row"><th class="header"><p class="paragraph">GET</p></th><td class="data"><p class="paragraph"><strong>Read</strong> data</p></td></tr></tbody></table>',
	)
})
