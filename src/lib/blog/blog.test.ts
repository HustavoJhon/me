import { test } from "node:test";
import assert from "node:assert/strict";
import { countWords, formatReadingTime, readingMinutes, WORDS_PER_MINUTE } from "./reading-time.ts";
import { formatPostDate, isoDate, sortPosts, visiblePosts, type PostLike } from "./posts.ts";

const post = (id: string, pubDate: string, draft = false, title = id): PostLike => ({
	id,
	data: { title, pubDate: new Date(pubDate), draft },
});

test("countWords ignores URLs, tags and MDX imports but keeps link text", () => {
	const md = [
		'import Chart from "../components/Chart.astro";',
		"# Título del artículo",
		"Lee [la guía oficial](https://docs.astro.build/es/) o visita https://example.com.",
		"<Chart data={[1, 2]} />",
		"![Captura de pantalla](./captura.png)",
		"```rust",
		'fn main() { println!("hola"); }',
		"```",
	].join("\n");
	// Título del artículo (3) + Lee la guía oficial o visita (6) + Captura de pantalla (3)
	// + rust fn main println hola (5)
	assert.equal(countWords(md), 17);
});

test("countWords handles accents and contractions as single words", () => {
	assert.equal(countWords("Programación en español, ¿qué tal? It's fine."), 7);
	assert.equal(countWords(""), 0);
});

test("readingMinutes rounds up and never returns zero", () => {
	assert.equal(readingMinutes(""), 1);
	assert.equal(readingMinutes("palabra ".repeat(WORDS_PER_MINUTE)), 1);
	assert.equal(readingMinutes("palabra ".repeat(WORDS_PER_MINUTE + 1)), 2);
	assert.equal(formatReadingTime(4), "4 min de lectura");
});

test("visiblePosts hides drafts unless asked to include them", () => {
	const posts = [post("publicado", "2026-01-01"), post("borrador", "2026-02-01", true)];
	assert.deepEqual(
		visiblePosts(posts, { includeDrafts: false }).map((p) => p.id),
		["publicado"],
	);
	assert.equal(visiblePosts(posts, { includeDrafts: true }).length, 2);
});

test("sortPosts puts the newest first and breaks ties by title", () => {
	const posts = [post("a", "2026-01-01"), post("c", "2026-03-01", false, "Zeta"), post("b", "2026-03-01", false, "Alfa")];
	assert.deepEqual(
		sortPosts(posts).map((p) => p.id),
		["b", "c", "a"],
	);
	assert.equal(posts[0].id, "a", "input left untouched");
});

test("post dates are formatted in UTC, without shifting the day", () => {
	const date = new Date("2026-12-01");
	assert.equal(formatPostDate(date), "1 de diciembre de 2026");
	assert.equal(isoDate(date), "2026-12-01");
});
