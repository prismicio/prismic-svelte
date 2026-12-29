<script lang="ts">
	import { asImagePixelDensitySrcSet, asImageWidthSrcSet, isFilled } from "@prismicio/client"
	import type { asImageSrc, ImageFieldImage } from "@prismicio/client"
	import type { HTMLImgAttributes } from "svelte/elements"

	type ImgixURLParams = NonNullable<Parameters<typeof asImageSrc>[1]>

	type Props = Omit<HTMLImgAttributes, "src" | "srcset" | "alt"> & {
		/** The Prismic image field or thumbnail to render. */
		field: ImageFieldImage | null | undefined

		/**
		 * An object of Imgix URL API parameters to transform the image.
		 *
		 * See: https://docs.imgix.com/apis/rendering
		 */
		imgixParams?: ImgixURLParams

		/**
		 * Declare an image as decorative by providing `alt=""`.
		 *
		 * See: https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/alt#decorative_images
		 */
		alt?: ""

		/**
		 * Declare an image as decorative only if the Image field does not have alternative text by
		 * providing `fallbackAlt=""`.
		 *
		 * See: https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/alt#decorative_images
		 */
		fallbackAlt?: ""
	} & (
			| {
					/**
					 * Widths used to build a `srcset` value for the Image field.
					 *
					 * If a `widths` prop is not given or `"defaults"` is passed, the following widths will be
					 * used: 640, 750, 828, 1080, 1200, 1920, 2048, 3840.
					 *
					 * If the Image field contains responsive views, each responsive view can be used as a
					 * width in the resulting `srcset` by passing `"thumbnails"` as the `widths` prop.
					 */
					widths?: NonNullable<Parameters<typeof asImageWidthSrcSet>[1]>["widths"] | "defaults"
					pixelDensities?: never
			  }
			| {
					/**
					 * Pixel densities used to build a `srcset` value for the Image field.
					 *
					 * If a `pixelDensities` prop is passed `"defaults"`, the following pixel densities will
					 * be used: 1, 2, 3.
					 */
					pixelDensities:
						| NonNullable<Parameters<typeof asImagePixelDensitySrcSet>[1]>["pixelDensities"]
						| "defaults"
					widths?: never
			  }
		)

	const {
		field,
		imgixParams = {},
		alt,
		fallbackAlt,
		width,
		height,
		widths,
		pixelDensities,
		...restProps
	}: Props = $props()

	const { resolvedWidth, resolvedHeight } = $derived.by(() => {
		if (!isFilled.imageThumbnail(field))
			return { resolvedWidth: undefined, resolvedHeight: undefined }

		const ar = field.dimensions.width / field.dimensions.height

		const castedWidth = castInt(width)
		const castedHeight = castInt(height)

		let resolvedWidth = castedWidth ?? field.dimensions.width
		let resolvedHeight = castedHeight ?? field.dimensions.height
		if (castedWidth != null && castedHeight == null) {
			resolvedHeight = castedWidth / ar
		} else if (castedWidth == null && castedHeight != null) {
			resolvedWidth = castedHeight * ar
		}

		return { resolvedWidth, resolvedHeight }
	})

	const { src, srcset } = $derived.by(() => {
		if (!isFilled.imageThumbnail(field)) return { src: undefined, srcset: undefined }

		if (pixelDensities) {
			return asImagePixelDensitySrcSet(field, {
				...imgixParams,
				pixelDensities: pixelDensities === "defaults" ? undefined : pixelDensities,
			} as ImgixURLParams)
		}

		return asImageWidthSrcSet(field, {
			...imgixParams,
			widths: widths === "defaults" ? undefined : widths,
		})
	})

	function castInt(input: string | number | null | undefined): number | null | undefined {
		if (typeof input !== "string") return input
		const parsed = Number.parseInt(input)
		return Number.isNaN(parsed) ? undefined : parsed
	}
</script>

<!--
  @component
  Component to render a Prismic image field as an `img` element with `width`, `height`, `alt`, `src`, and `srcset` attributes.

  @example Rendering an image field:
	```svelte
		<PrismicImage
			field={document.data.example_image}
			imgixParams={{ sat: -100 }}
		/>
	```
-->

{#if isFilled.imageThumbnail(field)}
	<img
		{src}
		{srcset}
		alt={alt ?? (field.alt || fallbackAlt)}
		width={resolvedWidth}
		height={resolvedHeight}
		{...restProps}
	/>
{/if}
