import { mapSliceZone } from "@prismicio/client"

export async function load({ parent }) {
	const { filled } = await parent()
	return { mapped: await mapSliceZone(filled.data.slices, { text: () => ({ foo: "bar" }) }) }
}
