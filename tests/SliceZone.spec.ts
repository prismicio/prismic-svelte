import { expect, test } from "@playwright/test"

import { html } from "./utils"

const textID = "text$877e9385-8cbd-4af2-bd65-f31d3a2588cf"
const imageID = "image$a7f3e5f0-5726-41fc-9603-90c52e76e5d1"

test("renders a component for each slice", async ({ page }) => {
	await page.goto("/SliceZone")
	const slices = page.getByTestId("filled").locator("pre")
	await expect(slices).toHaveCount(2)

	const text = JSON.parse(await slices.first().innerText())
	expect(text).toMatchObject({ slice: { id: textID }, index: 0, context: "context" })
	expect(text.slice.primary).toEqual({ content: "content" })
	expect(text.slices).toHaveLength(2)

	const image = JSON.parse(await slices.last().innerText())
	expect(image).toMatchObject({ slice: { id: imageID }, index: 1, context: "context" })
})

test("renders nothing when passed an empty slice zone", async ({ page }) => {
	await page.goto("/SliceZone")
	expect(await html(page.getByTestId("empty"))).toBe("")
})

test("renders mapped slices with their mapped props", async ({ page }) => {
	await page.goto("/SliceZone")
	const slice = page.getByTestId("mapped").locator("pre")
	expect(JSON.parse(await slice.innerText())).toEqual({
		id: textID,
		slice_type: "text",
		foo: "bar",
	})
})

test("renders a message and warns when a component is missing", async ({ page }) => {
	const message = /Could not find a component for Slice type .image./
	const warning = page.waitForEvent("console", (event) => message.test(event.text()))
	await page.goto("/SliceZone")
	await expect(page.getByTestId("todo").locator("section")).toHaveText(message)
	expect((await warning).type()).toBe("warning")
})

test("renders the default component when a component is missing", async ({ page }) => {
	await page.goto("/SliceZone")
	await expect(page.getByTestId("default").locator("pre")).toHaveCount(2)
})

const fragment =
	"<!--prismic-slice-start:fragment--><span>fragment</span><span>content</span><!--prismic-slice-end:fragment-->"
const empty = "<!--prismic-slice-start:empty--><!--prismic-slice-end:empty-->"
const graphql = "<span>graphql</span><span>content</span>"
// An ID cannot close its comment and inject HTML.
const unsafe =
	"<!--prismic-slice-start:--&gt;<img src=x&gt;--><!--prismic-slice-end:--&gt;<img src=x&gt;-->"

test("marks slice boundaries as slices change", async ({ page }) => {
	await page.goto("/SliceZone")
	const markers = page.getByTestId("markers")
	expect(await html(markers)).toBe(fragment + empty + graphql + unsafe)

	await page.getByRole("button", { name: "Reverse" }).click()
	await expect.poll(() => html(markers)).toBe(unsafe + graphql + empty + fragment)

	const removeFirst = page.getByRole("button", { name: "Remove first" })
	for (const expected of [graphql + empty + fragment, empty + fragment, fragment, ""]) {
		await removeFirst.click()
		await expect.poll(() => html(markers)).toBe(expected)
	}
})

test("hydrates server-rendered slices", async ({ page }) => {
	const response = await page.goto("/SliceZone")
	expect(await response!.text()).toContain(`<!--prismic-slice-start:${textID}-->`)

	await expect(page.getByRole("button", { name: "Reverse" })).toBeEnabled()
	const messages = await page.consoleMessages()
	expect(messages.filter((message) => message.text().includes("hydration"))).toEqual([])
})
