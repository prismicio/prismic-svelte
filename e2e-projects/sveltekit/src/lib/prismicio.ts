import * as prismic from "@prismicio/client"
import { enableAutoPreviews } from "@prismicio/svelte/kit"
import type { CreateClientConfig } from "@prismicio/svelte/kit"

export function createClient({ cookies, ...config }: CreateClientConfig): prismic.Client {
	const client = prismic.createClient(process.env.PRISMIC_REPOSITORY!, {
		routes: [{ type: "page", path: "/:uid" }],
		...config,
	})
	enableAutoPreviews({ client, cookies })
	return client
}
