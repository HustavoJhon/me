import type { APIRoute } from "astro";
import { getPosts, postUrl } from "@/lib/blog/collection";
import { buildRss } from "@/lib/blog/rss";
import { BLOG, absoluteUrl } from "@/lib/site";

export const GET: APIRoute = async () => {
	const posts = await getPosts();
	const body = buildRss({
		title: BLOG.title,
		description: BLOG.description,
		siteUrl: absoluteUrl("/blog/"),
		feedUrl: absoluteUrl("/rss.xml"),
		language: "es",
		items: posts.map((post) => ({
			title: post.data.title,
			url: absoluteUrl(postUrl(post)),
			description: post.data.description,
			pubDate: post.data.pubDate,
			categories: post.data.tags,
		})),
	});
	return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
