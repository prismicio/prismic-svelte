<script lang="ts">
	import { PrismicRichText } from "@prismicio/svelte"

	import Button from "#lib/Button.svelte"
	import Custom from "#lib/Custom.svelte"

	const { data } = $props()
	const { rich_text, text } = $derived(data.filled.data)

	let changed = $state(false)
</script>

<div data-testid="filled"><PrismicRichText field={rich_text} /></div>
<div data-testid="empty"><PrismicRichText field={data.empty.data.rich_text} /></div>
<div data-testid="component">
	<PrismicRichText field={text} components={{ heading1: Custom, strong: Custom }} />
</div>
<div data-testid="shorthand">
	<PrismicRichText
		field={text}
		components={{ heading1: { as: "h2", class: "heading" }, paragraph: { class: "paragraph" } }}
	/>
</div>

<div data-testid="reactive">
	<PrismicRichText field={changed ? text.slice(0, 1) : text} />
</div>
<Button onclick={() => (changed = true)}>Change field</Button>
