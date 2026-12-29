<script lang="ts">
	const { slice }: { slice: { id?: string; type?: string; slice_type?: string } } = $props()
</script>

{#if slice.slice_type !== "empty"}<span>{slice.id ?? slice.type}</span><span>content</span>{/if}
