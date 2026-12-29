import { expect, test } from "@playwright/test"

import { imageURL } from "./content"

const base = imageURL.replace(",", "%2C")

test.beforeEach(async ({ page }) => {
	await page.goto("/PrismicImage")
})

test("renders an image field", async ({ page }) => {
	const image = page.getByTestId("filled")
	await expect(image).toHaveAttribute("src", imageURL)
	await expect(image).toHaveAttribute("srcset", srcset([640, 828, 1200, 2048, 3840]))
	await expect(image).toHaveAttribute("alt", "alt text")
	await expect(image).toHaveAttribute("width", "800")
	await expect(image).toHaveAttribute("height", "600")
})

test("renders nothing when passed an empty field", async ({ page }) => {
	await expect(page.getByTestId("empty")).toHaveCount(0)
})

test("uses the given widths", async ({ page }) => {
	await expect(page.getByTestId("widths")).toHaveAttribute("srcset", srcset([100, 200]))
	await expect(page.getByTestId("thumbnails")).toHaveAttribute("srcset", / 800w, .+ 300w$/)
})

test("uses the given pixel densities", async ({ page }) => {
	const image = page.getByTestId("pixel-densities")
	await expect(image).toHaveAttribute("srcset", `${base}&dpr=1 1x, ${base}&dpr=2 2x`)
	await expect(page.getByTestId("default-pixel-densities")).toHaveAttribute("srcset", / 3x$/)
})

test("adds imgix parameters", async ({ page }) => {
	await expect(page.getByTestId("imgix")).toHaveAttribute("src", `${base}&sat=-100`)
})

test("supports decorative images", async ({ page }) => {
	await expect(page.getByTestId("without-alt")).not.toHaveAttribute("alt")
	await expect(page.getByTestId("fallback-alt")).toHaveAttribute("alt", "")
	await expect(page.getByTestId("decorative")).toHaveAttribute("alt", "")
})

test("keeps the aspect ratio when only one dimension is given", async ({ page }) => {
	await expect(page.getByTestId("height")).toHaveAttribute("width", "400")

	const image = page.getByTestId("width")
	await expect(image).toHaveAttribute("height", "300")
	await page.getByRole("button", { name: "Change width" }).click()
	await expect(image).toHaveAttribute("width", "200")
	await expect(image).toHaveAttribute("height", "150")
})

function srcset(widths: number[]) {
	return widths.map((width) => `${base}&width=${width} ${width}w`).join(", ")
}
