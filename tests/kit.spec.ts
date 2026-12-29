import { expect, test } from "@playwright/test"

const repository = process.env.PRISMIC_REPOSITORY!
const previewURL = process.env.PREVIEW_URL!
const toolbar = 'script[src*="/prismic.js"]'

test("loads the toolbar", async ({ page }) => {
	await page.goto("/filled")
	const url = "https://static.cdn.prismic.io/prismic.js"
	await expect(page.locator(toolbar)).toHaveAttribute("src", `${url}?repo=${repository}&v=5`)

	await page.goto("/PrismicPreview")
	await expect(page.locator(toolbar)).toHaveAttribute("src", `${url}?repo=qwerty.wroom.io&v=5`)
})

test("previews an unpublished document", async ({ page }) => {
	expect((await page.goto("/draft"))!.status()).toBe(404)

	await page.goto(previewURL)
	await expect(page).toHaveURL("/preview/draft")
	await expect(page.getByRole("heading")).toHaveText("draft")
})

test("keeps the preview prefix when following links until the preview ends", async ({ page }) => {
	await page.goto(previewURL)
	await page.getByRole("link", { name: "Filled" }).click()
	await expect(page).toHaveURL("/preview/filled")

	await page.evaluate(() => window.dispatchEvent(new CustomEvent("prismicPreviewEnd")))
	await expect(page).toHaveURL("/filled")
})

test("queries the ref in a toolbar cookie", async ({ page, context, baseURL }) => {
	const token = new URL(previewURL).searchParams.get("token")!
	const cookie = { name: "io.prismic.preview", url: baseURL! }

	const active = { _tracker: "abc", [`${repository}.prismic.io`]: { preview: token } }
	await context.addCookies([{ ...cookie, value: encodeURIComponent(JSON.stringify(active)) }])
	expect((await page.request.get("/draft")).status()).toBe(200)

	const inactive = { _tracker: "abc" }
	await context.addCookies([{ ...cookie, value: encodeURIComponent(JSON.stringify(inactive)) }])
	expect((await page.request.get("/draft")).status()).toBe(404)
	expect((await page.request.get("/filled")).status()).toBe(200)
})

test("stores the preview session and redirects to the shared path", async ({ request }) => {
	const params = { token: "ref", session: "abc~xyz", path: "/preview/filled?q=1#top" }
	const res = await request.get("/api/preview", { params, maxRedirects: 0 })
	expect(res.headers().location).toBe("/preview/filled?q=1#top")

	const { cookies } = await request.storageState()
	expect(cookies).toContainEqual(
		expect.objectContaining({ name: "io.prismic.preview", value: "ref", httpOnly: false }),
	)
	expect(cookies).toContainEqual(
		expect.objectContaining({ name: "io.prismic.previewSession", httpOnly: false }),
	)
})

for (const path of ["//evil.com", "/\\evil.com", "/.//evil.com", "https://evil.com", "blog"]) {
	test(`does not redirect to an unsafe path (${path})`, async ({ request }) => {
		const res = await request.get("/api/preview", { params: { path }, maxRedirects: 0 })
		expect(res.headers().location).toBe("/preview/")
	})
}
