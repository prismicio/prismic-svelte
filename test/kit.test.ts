// @vitest-environment happy-dom
import * as prismic from "@prismicio/client"
import type { Cookies } from "@sveltejs/kit"
import { render } from "@testing-library/svelte"
import { expect, it } from "vitest"

import { PrismicPreview, enableAutoPreviews, redirectToPreviewURL } from "../src/kit"

it("loads the toolbar with v=5", () => {
	render(PrismicPreview, { repositoryName: "qwerty" })

	expect(document.head.querySelector("script")?.src).toBe(
		"https://static.cdn.prismic.io/prismic.js?repo=qwerty&v=5",
	)
})

it("loads the toolbar for the repository's host", () => {
	render(PrismicPreview, { repositoryName: "qwerty", host: "wroom.io" })

	expect(document.head.querySelector("script")?.src).toBe(
		"https://static.cdn.prismic.io/prismic.js?repo=qwerty.wroom.io&v=5",
	)
})

const autoPreviewRef = async (cookie: string) => {
	const client = prismic.createClient("qwerty")
	client.queryContentFromRef("master")

	enableAutoPreviews({ client, cookies: { get: () => cookie } as unknown as Cookies })

	return new URL(await client.buildQueryURL()).searchParams.get("ref")
}

it.each([
	"https://qwerty.wroom.io/previews/abc:123",
	"abc~xyz:p-draft",
	JSON.stringify({
		_tracker: "abc",
		"qwerty.wroom.io": { preview: "https://qwerty.wroom.io/previews/abc:123" },
	}),
	JSON.stringify({ _tracker: "abc", "qwerty.wroom.io": { preview: "abc~xyz:p-draft" } }),
])("queries a preview ref (%s)", async (cookie) => {
	expect(await autoPreviewRef(cookie)).toBe(cookie)
})

it("ignores a cookie without a preview", async () => {
	expect(await autoPreviewRef(JSON.stringify({ _tracker: "abc" }))).toBe("master")
})

const preview = async (search: string) => {
	const client = prismic.createClient("qwerty")
	client.resolvePreviewURL = async () => "/resolved"
	const cookies: Record<string, unknown[]> = {}

	const response = await redirectToPreviewURL({
		client,
		request: new Request(`https://example.com/api/preview?${search}`),
		cookies: {
			set: (name: string, ...args: unknown[]) => (cookies[name] = args),
		} as unknown as Cookies,
	})

	return { location: response.headers.get("Location"), cookies }
}

it("stores the session and redirects to the shared path", async () => {
	const res = await preview("token=ref&session=abc~xyz&path=/preview/blog?q=1%23top")

	const options = { path: "/", httpOnly: false }
	expect(res.location).toBe("/preview/blog?q=1#top")
	expect(res.cookies).toEqual({
		[prismic.cookie.preview]: ["ref", options],
		[prismic.cookie.previewSession]: ["abc~xyz", options],
	})
})

it.each(["//evil.com", "/\\evil.com", "/.//evil.com", "https://evil.com", "blog"])(
	"falls back for an unsafe path (%j)",
	async (path) => {
		const res = await preview(`token=ref&session=abc&path=${encodeURIComponent(path)}`)

		expect(res.location).toBe("/preview/resolved")
	},
)
