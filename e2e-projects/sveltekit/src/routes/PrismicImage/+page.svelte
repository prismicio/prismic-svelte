<script lang="ts">
	import { PrismicImage } from "@prismicio/svelte"

	import Button from "#lib/Button.svelte"

	const { data } = $props()
	const { image, image_without_alt } = $derived(data.filled.data)

	let width = $state(400)
</script>

<PrismicImage field={image} data-testid="filled" />
<PrismicImage field={data.empty.data.image} data-testid="empty" />

<PrismicImage field={image} widths={[100, 200]} data-testid="widths" />
<PrismicImage field={image} widths="thumbnails" data-testid="thumbnails" />
<PrismicImage field={image} pixelDensities={[1, 2]} data-testid="pixel-densities" />
<PrismicImage field={image} pixelDensities="defaults" data-testid="default-pixel-densities" />
<PrismicImage field={image} imgixParams={{ sat: -100 }} data-testid="imgix" />

<PrismicImage field={image_without_alt} data-testid="without-alt" />
<PrismicImage field={image_without_alt} fallbackAlt="" data-testid="fallback-alt" />
<PrismicImage field={image} alt="" data-testid="decorative" />

<PrismicImage field={image} {width} data-testid="width" />
<PrismicImage field={image} height="300" data-testid="height" />
<Button onclick={() => (width = 200)}>Change width</Button>
