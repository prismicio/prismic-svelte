import { error } from "@sveltejs/kit"

import { createClient } from "#lib/prismicio.ts"

export async function load({ params, fetch, cookies }) {
	const client = createClient({ fetch, cookies })
	try {
		const page = await client.getByUID("page", params.uid)
		return { page, repositoryName: client.repositoryName }
	} catch {
		error(404, "Not found")
	}
}
