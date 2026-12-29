<script lang="ts">
	import { onMount } from "svelte"
	import type { HTMLButtonAttributes } from "svelte/elements"

	const { children, ...props }: HTMLButtonAttributes = $props()

	// Playwright waits for an enabled button, so it does not click before hydration.
	let hydrated = $state(false)
	onMount(() => {
		hydrated = true
	})
</script>

<button {...props} disabled={!hydrated}>{@render children?.()}</button>
