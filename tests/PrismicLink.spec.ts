import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
	await page.goto("/PrismicLink")
})

test("renders an external link with its text", async ({ page }) => {
	const link = page.getByTestId("external")
	await expect(link).toHaveAttribute("href", "https://example.com")
	await expect(link).toHaveAttribute("target", "_blank")
	await expect(link).toHaveAttribute("rel", "noreferrer")
	await expect(link).toHaveText("text")
})

test("renders an internal link", async ({ page }) => {
	const link = page.getByTestId("internal")
	await expect(link).toHaveAttribute("href", "/internal")
	await expect(link).not.toHaveAttribute("rel")
})

test("renders a document link", async ({ page }) => {
	await expect(page.getByTestId("document")).toHaveAttribute("href", "/empty")
	await expect(page.getByTestId("document-prop")).toHaveAttribute("href", "/empty")
})

test("renders a media link", async ({ page }) => {
	const link = page.getByTestId("media")
	await expect(link).toHaveAttribute("href", /^https:\/\/images\.prismic\.io\//)
	await expect(link).toHaveAttribute("rel", "noreferrer")
})

test("renders an empty link", async ({ page }) => {
	const link = page.getByTestId("empty")
	await expect(link).toHaveAttribute("href", "")
	await expect(link).toHaveText("empty")
})

test("renders the given href", async ({ page }) => {
	await expect(page.getByTestId("href")).toHaveAttribute("href", "/href")
})

test("renders children over the link's text", async ({ page }) => {
	await expect(page.getByTestId("children")).toHaveText("override")
})

test("uses the given rel", async ({ page }) => {
	await expect(page.getByTestId("rel")).toHaveAttribute("rel", "foo")
	await expect(page.getByTestId("rel-function")).toHaveAttribute("rel", "rel https://example.com")
})
