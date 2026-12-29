import { expect, test } from "@playwright/test"

import { imageURL } from "./content"
import { html } from "./utils"

test.beforeEach(async ({ page }) => {
	await page.goto("/PrismicRichText")
})

test("renders each block and span type", async ({ page }) => {
	const output = page.getByTestId("filled")
	await expect(output.locator("p.block-img > img")).toHaveAttribute("src", imageURL)

	const text = (await html(output)).replace(/<img[^>]+>/, "<img>")
	expect(text).toBe(
		[
			"<h1>Heading 1</h1>",
			"<h2>Heading 2</h2>",
			"<h3>Heading 3</h3>",
			"<h4>Heading 4</h4>",
			"<h5>Heading 5</h5>",
			"<h6>Heading 6</h6>",
			'<p><strong>strong</strong> <em>em</em> <span class="label">label</span> <a href="https://example.com" rel="noreferrer">link</a> <a href="/empty">document</a></p>',
			"<p>two<br>lines</p>",
			"<pre>code</pre>",
			"<ul><li>one</li><li>two</li></ul>",
			"<ol><li>first</li><li>second</li></ol>",
			'<p class="block-img"><img></p>',
			'<div data-oembed="https://example.com" data-oembed-type="link" data-oembed-provider="Example"><i>embed</i></div>',
		].join(""),
	)
})

test("renders nothing when passed an empty field", async ({ page }) => {
	expect(await html(page.getByTestId("empty"))).toBe("")
})

test("renders with Svelte components", async ({ page }) => {
	expect(await html(page.getByTestId("component"))).toBe(
		'<span class="custom">Title</span><p><span class="custom">Some</span> text</p>',
	)
})

test("renders with shorthands", async ({ page }) => {
	expect(await html(page.getByTestId("shorthand"))).toBe(
		'<h2 class="heading">Title</h2><p class="paragraph"><strong>Some</strong> text</p>',
	)
})

test("updates when the field changes", async ({ page }) => {
	const output = page.getByTestId("reactive")
	await expect(output).toHaveText("TitleSome text")
	await page.getByRole("button", { name: "Change field" }).click()
	await expect(output).toHaveText("Title")
})
