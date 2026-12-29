import { randomUUID } from "node:crypto"

import { defineConfig, devices } from "@playwright/test"

try {
	process.loadEnvFile(".env.test.local")
} catch {}

// Playwright also loads this file in its workers, which inherit the first value.
process.env.PRISMIC_REPOSITORY ??= `e2e-tests-prismicio-svelte-${randomUUID().replaceAll("-", "").slice(0, 16)}`

// https://playwright.dev/docs/test-configuration
export default defineConfig({
	testDir: "./tests",
	globalSetup: "./tests/setup.ts",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: process.env.CI ? [["list"], ["html"]] : "html",
	use: { ...devices["Desktop Chrome"], trace: "on-first-retry" },
	projects: [
		{
			name: "dev",
			testIgnore: "production.spec.ts",
			use: { baseURL: "http://localhost:4321" },
		},
		{
			// Development-only warnings and fallbacks are stripped from production builds.
			name: "production",
			testMatch: "production.spec.ts",
			use: { baseURL: "http://localhost:4322" },
		},
	],
	webServer: [
		{ command: "npm run --workspace sveltekit dev", port: 4321 },
		{
			command: "npm run --workspace sveltekit build && npm run --workspace sveltekit preview",
			port: 4322,
		},
	],
})
