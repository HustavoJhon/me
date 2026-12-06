/** The parts of a blog entry these helpers need; matches `CollectionEntry<"blog">`. */
export interface PostLike {
	id: string;
	data: { title: string; pubDate: Date; updatedDate?: Date; draft: boolean };
}

/** Drafts are visible only when `includeDrafts` is set (the dev server). */
export function visiblePosts<T extends PostLike>(posts: readonly T[], { includeDrafts }: { includeDrafts: boolean }): T[] {
	return posts.filter((post) => includeDrafts || !post.data.draft);
}

/** Newest first; same-day posts by title so the order is stable between builds. */
export function sortPosts<T extends PostLike>(posts: readonly T[]): T[] {
	return [...posts].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.data.title.localeCompare(b.data.title, "es"));
}

const longDate = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * Front matter dates ("2026-12-05") are parsed as UTC midnight; format them in UTC so they
 * never show the previous day west of Greenwich.
 */
export const formatPostDate = (date: Date) => longDate.format(date);

/** `YYYY-MM-DD` for `<time datetime>`. */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
