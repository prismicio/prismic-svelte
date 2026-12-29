<script lang="ts">
	import { PrismicPreview } from "@prismicio/svelte/kit"
	import { onMount } from "svelte"

	const { data } = $props()

	// Playwright waits for an enabled link, so it does not click before hydration.
	let hydrated = $state(false)
	onMount(() => {
		hydrated = true
	})
</script>

<PrismicPreview repositoryName={data.repositoryName!} />
<h1>{data.page.uid}</h1>
<a href="/filled" aria-disabled={!hydrated}>Filled</a>
