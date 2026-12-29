<script lang="ts">
	import { SliceZone } from "@prismicio/svelte"

	import Button from "#lib/Button.svelte"
	import MarkerSlice from "#lib/MarkerSlice.svelte"
	import Slice from "#lib/Slice.svelte"

	const { data } = $props()
	const { slices } = $derived(data.filled.data)

	let markerSlices = $state.raw([
		{ id: "fragment", slice_type: "fragment" },
		{ id: "empty", slice_type: "empty" },
		{ type: "graphql" },
		{ id: "--><img src=x>", slice_type: "empty" },
	])
</script>

<div data-testid="filled">
	<SliceZone {slices} components={{ text: Slice, image: Slice }} context="context" />
</div>
<div data-testid="empty"><SliceZone slices={data.empty.data.slices} /></div>
<div data-testid="mapped"><SliceZone slices={data.mapped} components={{ text: Slice }} /></div>
<div data-testid="todo"><SliceZone {slices} components={{ text: Slice }} /></div>
<div data-testid="default"><SliceZone {slices} defaultComponent={Slice} /></div>

<div data-testid="markers"><SliceZone slices={markerSlices} defaultComponent={MarkerSlice} /></div>
<Button onclick={() => (markerSlices = markerSlices.toReversed())}>Reverse</Button>
<Button onclick={() => (markerSlices = markerSlices.slice(1))}>Remove first</Button>
