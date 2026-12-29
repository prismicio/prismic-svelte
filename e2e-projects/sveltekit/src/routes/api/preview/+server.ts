import { redirectToPreviewURL } from "@prismicio/svelte/kit"

import { createClient } from "#lib/prismicio.ts"

export async function GET({ fetch, request, cookies }) {
	return await redirectToPreviewURL({ client: createClient({ fetch }), request, cookies })
}
