import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Blog posts: one Markdown or MDX file per post in src/content/blog/; the file name is the URL slug. */
const blog = defineCollection({
	loader: glob({ base: "./src/content/blog", pattern: "**/[^_]*.{md,mdx}" }),
	schema: ({ image }) =>
		z
			.object({
				title: z.string().trim().min(1).max(120),
				/** Summary for the post list, search results and link previews. */
				description: z.string().trim().min(1).max(200),
				pubDate: z.coerce.date(),
				updatedDate: z.coerce.date().optional(),
				tags: z.array(z.string().trim().min(1)).default([]),
				/** Drafts are listed in `astro dev` only, never in a production build. */
				draft: z.boolean().default(false),
				cover: z.object({ src: image(), alt: z.string().trim().min(1) }).optional(),
			})
			.refine(({ pubDate, updatedDate }) => !updatedDate || updatedDate >= pubDate, {
				message: "updatedDate must not be earlier than pubDate",
				path: ["updatedDate"],
			}),
});

export const collections = { blog };
