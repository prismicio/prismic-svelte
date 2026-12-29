export const imageURL =
	"https://images.prismic.io/prismicio-next-test/Z1evSZbqstJ98PkD_image.jpg?auto=format,compress"

const crop = { background: "transparent", zoom: 1, crop: { x: 0, y: 0 } }
const origin = { id: "Z1evSZbqstJ98PkD", url: imageURL, width: 800, height: 600 }
const image = { provider: "imgix", url: imageURL, width: 800, height: 600, edit: crop, origin }

export const slices = [
	{
		id: "text",
		type: "SharedSlice",
		name: "Text",
		variations: [
			{
				id: "default",
				name: "Default",
				docURL: "...",
				version: "initial",
				description: "Text",
				imageUrl: "",
				primary: { content: { type: "Text", config: { label: "Content" } } },
				items: {},
			},
		],
	},
	{
		id: "image",
		type: "SharedSlice",
		name: "Image",
		variations: [
			{
				id: "default",
				name: "Default",
				docURL: "...",
				version: "initial",
				description: "Image",
				imageUrl: "",
				primary: {},
				items: {},
			},
		],
	},
]

export const model = {
	id: "page",
	label: "Page",
	format: "page",
	repeatable: true,
	status: true,
	json: {
		Main: {
			uid: { type: "UID" },
			key_text: { type: "Text" },
			text: { type: "StructuredText", config: { multi: "heading1,paragraph,strong" } },
			rich_text: {
				type: "StructuredText",
				config: {
					multi:
						"heading1,heading2,heading3,heading4,heading5,heading6,paragraph,preformatted,strong,em,hyperlink,image,embed,list-item,o-list-item",
					labels: ["label"],
				},
			},
			image: {
				type: "Image",
				config: { thumbnails: [{ name: "square", width: 300, height: 300 }] },
			},
			image_without_alt: { type: "Image" },
			link: { type: "Link", config: { allowText: true, allowTargetBlank: true } },
			link_internal: { type: "Link" },
			link_document: { type: "Link" },
			link_media: { type: "Link" },
			table: { type: "Table" },
			slices: {
				type: "Slices",
				fieldset: "Slice Zone",
				config: { choices: { text: { type: "SharedSlice" }, image: { type: "SharedSlice" } } },
			},
		},
	},
}

/** Returns a page's content in the format that Prismic's editor saves. */
export function getContent(linkedDocumentID: string): Record<string, unknown> {
	return {
		key_text: "key text",
		text: [
			block("heading1", "Title"),
			block("paragraph", "Some text", [{ type: "strong", start: 0, end: 4 }]),
		],
		rich_text: [
			block("heading1", "Heading 1"),
			block("heading2", "Heading 2"),
			block("heading3", "Heading 3"),
			block("heading4", "Heading 4"),
			block("heading5", "Heading 5"),
			block("heading6", "Heading 6"),
			block("paragraph", "strong em label link document", [
				{ type: "strong", start: 0, end: 6 },
				{ type: "em", start: 7, end: 9 },
				{ type: "label", start: 10, end: 15, data: "label" },
				{ type: "hyperlink", start: 16, end: 20, data: { url: "https://example.com" } },
				{ type: "hyperlink", start: 21, end: 29, data: { id: linkedDocumentID } },
			]),
			block("paragraph", "two\nlines"),
			block("preformatted", "code"),
			block("list-item", "one"),
			block("list-item", "two"),
			block("o-list-item", "first"),
			block("o-list-item", "second"),
			{ type: "image", data: { ...image, alt: "alt text", thumbnails: {} } },
			{
				type: "embed",
				data: {
					embed_url: "https://example.com",
					type: "link",
					version: "1.0",
					title: "title",
					provider_name: "Example",
					thumbnail_url: null,
					html: "<i>embed</i>",
				},
			},
		],
		image: {
			...image,
			alt: "alt text",
			thumbnails: {
				square: {
					...image,
					url: `${imageURL}&rect=100,0,600,600&w=300&h=300`,
					width: 300,
					height: 300,
				},
			},
		},
		image_without_alt: { ...image, thumbnails: {} },
		link: { url: "https://example.com", target: "_blank", text: "text" },
		link_internal: { url: "/internal" },
		link_document: { id: linkedDocumentID },
		link_media: {
			id: origin.id,
			name: "image.jpg",
			url: imageURL,
			kind: "image",
			size: "1",
			width: "800",
			height: "600",
			date: "1733798531133",
		},
		table: {
			content: [
				row(cell("tableHeader", "Method"), cell("tableHeader", "Usage")),
				row(
					cell("tableHeader", "GET"),
					cell("tableCell", "Read data", [{ type: "strong", start: 0, end: 4 }]),
				),
			],
		},
		slices: [
			{
				key: "text$877e9385-8cbd-4af2-bd65-f31d3a2588cf",
				value: { variation: "default", primary: { content: "content" }, items: [] },
			},
			{
				key: "image$a7f3e5f0-5726-41fc-9603-90c52e76e5d1",
				value: { variation: "default", primary: {}, items: [] },
			},
		],
		key_text_TYPE: "Text",
		text_TYPE: "StructuredText",
		rich_text_TYPE: "StructuredText",
		image_TYPE: "Image",
		image_without_alt_TYPE: "Image",
		link_TYPE: "Link",
		link_internal_TYPE: "Link",
		link_document_TYPE: "Link",
		link_media_TYPE: "Link",
		table_TYPE: "Table",
		slices_TYPE: "Slices",
		"slices.text_TYPE": "SharedSlice",
		"slices.text.variations.default.primary.content_TYPE": "Text",
		"slices.image_TYPE": "SharedSlice",
	}
}

function block(type: string, text: string, spans: object[] = []) {
	return { type, content: { text, spans }, direction: "ltr" }
}

function row(...content: object[]) {
	return { type: "tableRow", content }
}

function cell(type: string, text: string, spans: object[] = []) {
	return { type, content: [{ type: "paragraph", content: { text, spans } }] }
}
