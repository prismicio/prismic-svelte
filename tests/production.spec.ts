import { expect, test } from "@playwright/test"

import { html } from "./utils"

test("does not render a message when a slice component is missing", async ({ page }) => {
	await page.goto("/SliceZone")
	const todo = page.getByTestId("todo")
	await expect(todo.locator("pre")).toHaveCount(1)
	expect(await html(todo)).not.toContain("Could not find a component")
})
