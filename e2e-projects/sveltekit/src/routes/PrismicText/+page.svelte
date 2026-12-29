<script lang="ts">
	import { PrismicText } from "@prismicio/svelte"

	import Button from "#lib/Button.svelte"

	const { data } = $props()
	const { text, key_text } = $derived(data.filled.data)

	let renderKeyText = $state(false)
</script>

<div data-testid="filled"><PrismicText field={text} /></div>
<div data-testid="separator"><PrismicText field={text} separator=" / " /></div>
<div data-testid="empty"><PrismicText field={data.empty.data.text} /></div>
<div data-testid="fallback"><PrismicText field={data.empty.data.text} fallback="fallback" /></div>
<div data-testid="fallback-null">
	<PrismicText field={null as never} fallback="fallback" />
</div>
<PrismicText field={text} {...{ className: "foo" }} />

{#if renderKeyText}<PrismicText field={key_text} />{/if}
<Button onclick={() => (renderKeyText = true)}>Render key text</Button>
