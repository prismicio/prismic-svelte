<script lang="ts">
	import { PrismicLink } from "@prismicio/svelte"

	const { data } = $props()
	const { link, link_internal, link_document, link_media } = $derived(data.filled.data)
</script>

<PrismicLink field={link} data-testid="external" />
<PrismicLink field={link_internal} data-testid="internal">internal</PrismicLink>
<PrismicLink field={link_document} data-testid="document">document</PrismicLink>
<PrismicLink field={link_media} data-testid="media">media</PrismicLink>
<PrismicLink field={data.empty.data.link} data-testid="empty">empty</PrismicLink>

<PrismicLink document={data.empty} data-testid="document-prop">document</PrismicLink>
<PrismicLink href="/href" data-testid="href">href</PrismicLink>

<PrismicLink field={link} data-testid="children">override</PrismicLink>
<PrismicLink field={link} rel="foo" data-testid="rel" />
<PrismicLink field={link} rel={({ href }) => `rel ${href}`} data-testid="rel-function" />
