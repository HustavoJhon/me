import type { APIRoute } from "astro";
import { PAGES, absoluteUrl } from "@/lib/site";
import { getPosts, postUrl } from "@/lib/blog/collection";
import { isoDate } from "@/lib/blog/posts";

export const GET: APIRoute = async () => {
	const pages = PAGES.map((path) => `\t<url><loc>${absoluteUrl(path)}</loc></url>`);
	const posts = (await getPosts()).map(
		(post) => `\t<url><loc>${absoluteUrl(postUrl(post))}</loc><lastmod>${isoDate(post.data.updatedDate ?? post.data.pubDate)}</lastmod></url>`,
	);
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...posts].join("\n")}\n</urlset>\n`;
	return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
