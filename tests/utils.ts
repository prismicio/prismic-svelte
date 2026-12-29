import type { Locator } from "@playwright/test"

/** Returns an element's inner HTML without Svelte's comments, but with Slice markers. */
export async function html(locator: Locator): Promise<string> {
	return (await locator.innerHTML()).replaceAll(/<!--(?!prismic-slice-)[\s\S]*?-->/g, "")
}
