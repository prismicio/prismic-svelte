import { createClient } from "#lib/prismicio.ts"

export async function load({ fetch }) {
	const client = createClient({ fetch })
	const [filled, empty] = await Promise.all([
		client.getByUID("page", "filled"),
		client.getByUID("page", "empty"),
	])
	return { filled, empty }
}
