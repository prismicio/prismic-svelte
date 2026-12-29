<script lang="ts">
	import { PrismicTable } from "@prismicio/svelte"

	import Custom from "#lib/Custom.svelte"
	import Fallback from "#lib/Fallback.svelte"

	const { data } = $props()
	const { table } = $derived(data.filled.data)
</script>

<div data-testid="filled"><PrismicTable field={table} /></div>
<div data-testid="empty"><PrismicTable field={data.empty.data.table} /></div>
<div data-testid="fallback">
	<PrismicTable field={data.empty.data.table} fallback={Fallback} />
</div>
<div data-testid="components">
	<PrismicTable
		field={table}
		components={{
			table: Custom,
			thead: Custom,
			tbody: Custom,
			tr: Custom,
			th: Custom,
			td: Custom,
			paragraph: Custom,
		}}
	/>
</div>
<div data-testid="shorthand">
	<PrismicTable
		field={table}
		components={{
			table: { class: "table" },
			thead: { class: "head" },
			tbody: { class: "body" },
			tr: { class: "row" },
			th: { class: "header" },
			td: { class: "data" },
			paragraph: { class: "paragraph" },
		}}
	/>
</div>
