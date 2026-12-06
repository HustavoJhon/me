import { getCollection, type CollectionEntry } from "astro:content";
import { sortPosts, visiblePosts } from "./posts.ts";
import { readingMinutes } from "./reading-time.ts";

export type Post = CollectionEntry<"blog">;

/** Posts to publish, newest first. Drafts only appear in `astro dev`. */
export async function getPosts(): Promise<Post[]> {
	return sortPosts(visiblePosts(await getCollection("blog"), { includeDrafts: import.meta.env.DEV }));
}

export const postUrl = (post: Post) => `/blog/${post.id}/`;

export const postReadingMinutes = (post: Post) => readingMinutes(post.body ?? "");
