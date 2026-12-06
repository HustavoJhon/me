import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRss, escapeXml, rfc822 } from "./rss.ts";

const feed = {
	title: "Blog de Ana",
	description: "Notas sobre Rust & Linux",
	siteUrl: "https://example.com/blog/",
	feedUrl: "https://example.com/rss.xml",
	language: "es",
};

test("escapeXml escapes the five XML special characters", () => {
	assert.equal(escapeXml(`<a href="x">Tom & Jerry's</a>`), "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;");
});

test("rfc822 formats dates in GMT", () => {
	assert.equal(rfc822(new Date("2026-12-05")), "Sat, 05 Dec 2026 00:00:00 GMT");
});

test("an empty feed is valid and has no lastBuildDate", () => {
	const xml = buildRss({ ...feed, items: [] });
	assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/);
	assert.match(xml, /<title>Blog de Ana<\/title>/);
	assert.match(xml, /<description>Notas sobre Rust &amp; Linux<\/description>/);
	assert.match(xml, /<atom:link href="https:\/\/example.com\/rss.xml" rel="self"/);
	assert.doesNotMatch(xml, /<item>|lastBuildDate/);
});

test("items are escaped and carry guid, date and categories", () => {
	const xml = buildRss({
		...feed,
		items: [
			{ title: "Uno <primero>", url: "https://example.com/blog/uno/", description: "A & B", pubDate: new Date("2026-01-02"), categories: ["rust"] },
			{ title: "Dos", url: "https://example.com/blog/dos/", description: "C", pubDate: new Date("2026-03-04") },
		],
	});
	assert.match(xml, /<title>Uno &lt;primero&gt;<\/title>/);
	assert.match(xml, /<guid isPermaLink="true">https:\/\/example.com\/blog\/uno\/<\/guid>/);
	assert.match(xml, /<description>A &amp; B<\/description>/);
	assert.match(xml, /<category>rust<\/category>/);
	assert.equal(xml.match(/<item>/g)?.length, 2);
	assert.match(xml, /<lastBuildDate>Wed, 04 Mar 2026 00:00:00 GMT<\/lastBuildDate>/);
});
