/** RSS 2.0 feed, written by hand like the sitemap: no dependency, fully escaped. */

export interface FeedItem {
	title: string;
	url: string;
	description: string;
	pubDate: Date;
	categories?: readonly string[];
}

export interface Feed {
	title: string;
	description: string;
	/** Page the feed describes (the blog index). */
	siteUrl: string;
	/** Absolute URL of the feed itself. */
	feedUrl: string;
	language: string;
	items: readonly FeedItem[];
}

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);

/** RFC 822 date, as RSS requires ("Sat, 05 Dec 2026 00:00:00 GMT"). */
export const rfc822 = (date: Date) => date.toUTCString();

export function buildRss({ title, description, siteUrl, feedUrl, language, items }: Feed): string {
	const tag = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`;
	// lastBuildDate follows the newest post, so unchanged content gives an identical feed.
	const newest = items.reduce<Date | undefined>((latest, item) => (!latest || item.pubDate > latest ? item.pubDate : latest), undefined);

	const entries = items.map((item) =>
		[
			"\t\t<item>",
			`\t\t\t${tag("title", item.title)}`,
			`\t\t\t${tag("link", item.url)}`,
			`\t\t\t<guid isPermaLink="true">${escapeXml(item.url)}</guid>`,
			`\t\t\t${tag("description", item.description)}`,
			`\t\t\t${tag("pubDate", rfc822(item.pubDate))}`,
			...(item.categories ?? []).map((category) => `\t\t\t${tag("category", category)}`),
			"\t\t</item>",
		].join("\n"),
	);

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		"\t<channel>",
		`\t\t${tag("title", title)}`,
		`\t\t${tag("link", siteUrl)}`,
		`\t\t${tag("description", description)}`,
		`\t\t${tag("language", language)}`,
		`\t\t<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
		...(newest ? [`\t\t${tag("lastBuildDate", rfc822(newest))}`] : []),
		...entries,
		"\t</channel>",
		"</rss>",
		"",
	].join("\n");
}
