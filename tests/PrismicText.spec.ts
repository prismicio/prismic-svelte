import { expect, test } from "@playwright/test"

test("renders plain text", async ({ page }) => {
	await page.goto("/PrismicText")
	await expect(page.getByTestId("filled")).toHaveText("Title Some text")
	await expect(page.getByTestId("separator")).toHaveText("Title / Some text")
})

test("renders nothing or the fallback when passed an empty field", async ({ page }) => {
	await page.goto("/PrismicText")
	await expect(page.getByTestId("empty")).toBeEmpty()
	await expect(page.getByTestId("fallback")).toHaveText("fallback")
	await expect(page.getByTestId("fallback-null")).toHaveText("fallback")
})

test("throws when passed a string", async ({ page }) => {
	await page.goto("/PrismicText")
	const error = page.waitForEvent("console", (message) =>
		message.text().includes("prismictext-works-only-with-rich-text-and-title-fields"),
	)
	await page.getByRole("button", { name: "Render key text" }).click()
	expect((await error).type()).toBe("error")
})

test("warns when passed a className", async ({ page }) => {
	const warning = page.waitForEvent("console", (message) =>
		message.text().includes("classname-is-not-a-valid-prop"),
	)
	await page.goto("/PrismicText")
	expect((await warning).type()).toBe("warning")
})
