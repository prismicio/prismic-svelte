import type { APIRequestContext } from "@playwright/test"
import { request } from "@playwright/test"

import { getContent, model, slices } from "./content"

const repository = process.env.PRISMIC_REPOSITORY!
const email = process.env.E2E_PRISMIC_EMAIL
const password = process.env.E2E_PRISMIC_PASSWORD

/** Creates a Prismic repository for the tests, and returns a function that deletes it. */
export default async function setup(): Promise<() => Promise<void>> {
	if (!email || !password) {
		throw new Error("Set E2E_PRISMIC_EMAIL and E2E_PRISMIC_PASSWORD. See .env.test.example.")
	}

	const context = await request.newContext()
	try {
		await createRepository(context)
		process.env.PREVIEW_URL = await createContent(context)
	} catch (error) {
		await deleteRepository(context).catch(console.error)
		throw error
	}
	return () => deleteRepository(context)
}

async function createRepository(context: APIRequestContext) {
	await send(context, "authentication/signin", { data: { email, password } })
	await postDashboard(context, "authentication/newrepository", {
		subdomain: "",
		data: {
			domain: repository,
			framework: "sveltekit",
			plan: "personal",
			isAnnual: "false",
			role: "developer",
		},
	})
	await postDashboard(context, "app/settings/multilanguages/en-us/createMasterLang")
	await postDashboard(context, "previews/new", {
		data: { name: "test", websiteURL: "http://localhost:4321", resolverPath: "/api/preview" },
	})
}

/** Creates the documents, and returns the preview URL of the unpublished one. */
async function createContent(context: APIRequestContext): Promise<string> {
	const login = await send(context, "login", { subdomain: "auth", data: { email, password } })
	const headers = { authorization: `Bearer ${await login.text()}`, repository }
	const core = { subdomain: repository, headers }

	for (const data of slices) {
		await send(context, "slices/insert", { subdomain: "customtypes", headers, data })
	}
	await send(context, "customtypes/insert", { subdomain: "customtypes", headers, data: model })

	const empty = await createDocument("empty")
	const filled = await createDocument("filled", getContent(empty.id))
	for (const { id } of [empty, filled]) {
		const data = { status: "published" }
		await send(context, `core/documents/${id}/draft`, { ...core, method: "PATCH", data })
	}
	await waitForDocuments(context, 2)

	const draft = await createDocument("draft")
	const configs = await send(context, "core/repository/preview_configs", { ...core, method: "GET" })
	const params = new URLSearchParams({
		previewId: (await configs.json()).results[0].id,
		documentId: draft.id,
		versionId: draft.versions[0].version_id,
	})
	const path = `core/previews/session/draft?${params}`
	const session = await send(context, path, { ...core, method: "GET" })
	const { preview_url, session_id } = await session.json()
	// The toolbar ends a preview that has no session.
	const url = new URL(preview_url)
	url.searchParams.set("session", session_id)
	return url.toString()

	async function createDocument(uid: string, data = {}) {
		const res = await send(context, "core/documents", {
			...core,
			data: {
				title: uid,
				custom_type_id: model.id,
				tags: [],
				integration_field_ids: [],
				data: { uid, uid_TYPE: "UID", ...data },
			},
		})
		return await res.json()
	}
}

/** Waits until the API returns the published documents. */
async function waitForDocuments(context: APIRequestContext, count: number) {
	const cdn = { subdomain: `${repository}.cdn`, method: "GET" }
	for (let attempt = 0; attempt < 30; attempt++) {
		const { refs } = await (await send(context, "api/v2", cdn)).json()
		const path = `api/v2/documents/search?ref=${encodeURIComponent(refs[0].ref)}`
		const { total_results_size } = await (await send(context, path, cdn)).json()
		if (total_results_size === count) return
		await new Promise((resolve) => setTimeout(resolve, 1000))
	}
	throw new Error("The published documents did not appear in the API.")
}

async function deleteRepository(context: APIRequestContext) {
	const data = { confirm: repository, password }
	try {
		await postDashboard(context, "app/settings/delete", { data })
	} catch {
		// The deletion can return a 500 but succeed. A second attempt then returns a 404.
		await postDashboard(context, "app/settings/delete", { data }).catch((error) => {
			if (!/returned 404/.test(error.message)) throw error
		})
	}
}

type Options = {
	subdomain?: string
	method?: string
	headers?: Record<string, string>
	data?: unknown
}

/** Posts to the API behind Prismic's dashboard, which uses a cookie session. */
async function postDashboard(context: APIRequestContext, path: string, options?: Options) {
	const { cookies } = await context.storageState()
	const xsrf = cookies.find((cookie) => cookie.name === "X_XSRF")?.value ?? ""
	const params = new URLSearchParams({ _: xsrf })
	return await send(context, `${path}?${params}`, { subdomain: repository, ...options })
}

async function send(context: APIRequestContext, path: string, options: Options = {}) {
	const { subdomain, method = "POST", headers, data } = options
	const url = new URL(path, `https://${subdomain ? `${subdomain}.` : ""}prismic.io`)
	const name = `${method} ${url.origin}${url.pathname}`
	const res = await context.fetch(url.toString(), { method, headers, data }).catch(() => {
		// The original error lists the request headers, which contain tokens.
		throw new Error(`${name} failed.`)
	})
	if (!res.ok()) throw new Error(`${name} returned ${res.status()}.`)
	return res
}
